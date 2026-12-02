import seed from './initial-data.mjs';
import { foundationProjects, foundationCampaigns } from './initiatives.mjs';
import { HttpError, today } from './http.mjs';
import { paidDonationsSql } from './payments.mjs';

const collections = new Set([
  'members', 'donors', 'donations', 'volunteers', 'projects', 'staff', 'expenses', 'events',
  'applications', 'attendance', 'notices', 'messages', 'tasks', 'news', 'logs', 'registrations',
  'attachments', 'membershipPayments', 'documentHistory', 'impactMilestones', 'impactUpdates',
  'opportunities', 'volunteerMatches', 'partnershipEnquiries', 'campaigns'
]);
const required = ['members','donors','donations','volunteers','projects','staff','expenses','events','applications','messages','news','logs'];
const metadata = 'SELECT revision, updated_at AS updatedAt FROM workspace WHERE id = 1';
const storedRows = 'SELECT collection, id, position, body FROM records ORDER BY collection, position';
const onlineTotals = `SELECT project_id AS projectId, sum(amount_paise)/100.0 AS amount FROM payment_orders
  WHERE mode='live' AND payment_id IS NOT NULL GROUP BY project_id`;
const putRow = `INSERT INTO records (collection,id,position,body) VALUES (?,?,?,?)
  ON CONFLICT(collection,id) DO UPDATE SET position=excluded.position, body=excluded.body`;
const putField = `INSERT INTO workspace_fields (name,value) VALUES (?,?)
  ON CONFLICT(name) DO UPDATE SET value=excluded.value`;
const stale = () => new HttpError(409, 'This workspace changed on the server. Reload it before saving more changes.');
const encoder = new TextEncoder();
const catalogue = { projects: foundationProjects, campaigns: foundationCampaigns };
const sampleRecords = new Map([...seed.projects, ...seed.events].filter(row => row.sample).map(row => [row.id, row]));

function markSample(row) {
  const original = sampleRecords.get(row.id);
  if (original) row.sample = original.name === row.name && original.description === row.description && original.date === row.date;
  return row;
}

// Earlier workspaces and backups contain the original demo profile.
function foundationSettings(settings) {
  if (settings.profileVersion) return settings;
  const legacy = {
    name: 'Seva Setu Foundation',
    tagline: 'A bridge to a better tomorrow.',
    mission: 'To bring people and resources together so communities can access education, wellbeing and opportunities to thrive.',
    vision: 'A compassionate and inclusive society where every person has the opportunity to build a better future.',
    email: '', phone: '', address: '', website: '', youtube: '', facebook: '', instagram: ''
  };
  const result = { ...settings, profileVersion: 1 };
  for (const [key, placeholder] of Object.entries(legacy)) {
    if (!settings[key] || settings[key] === placeholder) result[key] = seed.settings[key];
  }
  return result;
}

function encode(value) {
  const body = JSON.stringify(value);
  if (encoder.encode(body).length > 1800000) throw new HttpError(413, 'A single record is too large');
  return body;
}

// Old document histories used the person's ID for every document they received.
const idFor = (name, item, index) => name === 'documentHistory' ? String(index) : item.id;

function changes(db, data, rows = [], fields = []) {
  if (!data || !data.settings || typeof data.settings !== 'object' || Array.isArray(data.settings) ||
      required.some(name => !Array.isArray(data[name]))) throw new HttpError(400, 'Invalid workspace backup');
  if (!data.initiativeCatalogueVersion) {
    data = { ...data, initiativeCatalogueVersion: 1 };
    for (const [name, defaults] of Object.entries(catalogue)) {
      const records = data[name] ?? [];
      if (!Array.isArray(records)) throw new HttpError(400, 'Invalid collection: ' + name);
      const ids = new Set(records.map(row => row?.id));
      data[name] = [...defaults.filter(row => !ids.has(row.id)), ...records];
    }
  }
  const oldFields = new Map(fields.map(field => [field.name, field.value]));
  const old = new Map();
  for (const row of rows) {
    if (!old.has(row.collection)) old.set(row.collection, new Map());
    old.get(row.collection).set(row.id, row);
  }
  const writes = [];
  for (const [name, value] of Object.entries(data)) {
    if (!collections.has(name)) {
      const encoded = encode(value);
      if (oldFields.get(name) !== encoded) writes.push(db.prepare(putField).bind(name, encoded));
      oldFields.delete(name);
      continue;
    }
    if (!Array.isArray(value)) throw new HttpError(400, 'Invalid collection: ' + name);
    // Online contributions belong to the payment ledger, including when an old backup is restored.
    const items = name === 'donations' ? value.filter(row => typeof row?.id !== 'string' || !row.id.startsWith('RZP-')) : value;
    const previous = old.get(name) || new Map();
    const anchor = items.findIndex((item, i) => item && previous.has(idFor(name, item, i)));
    const offset = anchor < 0 ? 0 : previous.get(idFor(name, items[anchor], anchor)).position - anchor;
    const ids = new Set();
    for (const [index, item] of items.entries()) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new HttpError(400, 'Invalid record in ' + name);
      const id = idFor(name, item, index);
      if (typeof id !== 'string' || !id || id.length > 180 || ids.has(id)) throw new HttpError(400, 'Missing or duplicate ID in ' + name);
      ids.add(id);
      let stored = item;
      if (name === 'projects' && Object.hasOwn(item, 'onlineRaised')) {
        const { onlineRaised, ...project } = item;
        const baseRaised = Number(project.raised) - Number(onlineRaised);
        if (!Number.isFinite(baseRaised) || baseRaised < -0.005) throw new HttpError(400, 'Project funds cannot be lower than captured online donations');
        stored = { ...project, raised: Math.max(0, Math.round(baseRaised * 100) / 100) };
      }
      const body = encode(stored);
      const position = offset + index;
      const before = previous.get(id);
      if (before?.body !== body || before.position !== position) writes.push(db.prepare(putRow).bind(name, id, position, body));
      previous.delete(id);
    }
  }
  for (const [name, previous] of old) {
    for (const id of previous.keys()) writes.push(db.prepare('DELETE FROM records WHERE collection=? AND id=?').bind(name, id));
  }
  for (const name of oldFields.keys()) writes.push(db.prepare('DELETE FROM workspace_fields WHERE name=?').bind(name));
  return writes;
}

export async function initialize(db) {
  const existing = await db.prepare(`SELECT EXISTS(SELECT 1 FROM workspace_fields WHERE name='initiativeCatalogueVersion') AS upgraded
    FROM workspace WHERE id=1`).first();
  if (existing?.upgraded) return;
  if (existing) {
    // The marker and inserts commit together. Never overwrite a team's edited record.
    const writes = Object.entries(catalogue).flatMap(([name, records]) => records.map((row, index) =>
      db.prepare('INSERT OR IGNORE INTO records (collection,id,position,body) VALUES (?,?,?,?)')
        .bind(name, row.id, index - records.length, encode(row))));
    await db.batch([...writes,
      db.prepare(`UPDATE workspace SET revision=revision+1,updated_at=? WHERE id=1
        AND NOT EXISTS (SELECT 1 FROM workspace_fields WHERE name='initiativeCatalogueVersion')`).bind(new Date().toISOString()),
      db.prepare("INSERT OR IGNORE INTO workspace_fields VALUES ('initiativeCatalogueVersion','1')")
    ]);
    return;
  }
  try {
    await db.batch([
      db.prepare('INSERT INTO workspace (id,revision,updated_at) VALUES (1,1,?)').bind(new Date().toISOString()),
      ...changes(db, seed)
    ]);
  } catch (error) {
    // If two first requests arrive together, the losing insert rolls its entire seed back.
    if (!String(error).includes('UNIQUE') || !await db.prepare(metadata).first()) throw error;
  }
}

function applyOnlineTotals(projects, totals) {
  const amounts = new Map(totals.map(row => [row.projectId, row.amount]));
  for (const project of projects) {
    project.onlineRaised = amounts.get(project.id) || 0;
    project.raised = Math.round(((Number(project.raised) || 0) + project.onlineRaised) * 100) / 100;
  }
}

export async function readWorkspace(db) {
  const [meta, rows, fields, payments, online] = await db.batch([
    db.prepare(metadata), db.prepare(storedRows), db.prepare('SELECT name,value FROM workspace_fields'),
    db.prepare(paidDonationsSql), db.prepare(onlineTotals)
  ]);
  const data = Object.fromEntries([...collections].map(key => [key, []]));
  for (const field of fields.results) data[field.name] = JSON.parse(field.value);
  data.settings = foundationSettings(data.settings);
  for (const row of rows.results) data[row.collection].push(markSample(JSON.parse(row.body)));
  const donations = payments.results.map(row => JSON.parse(row.body));
  data.donations = [...donations, ...data.donations];
  applyOnlineTotals(data.projects, online.results);
  return { data, ...meta.results[0] };
}

export async function writeWorkspace(db, { data, revision }) {
  if (!Number.isSafeInteger(revision) || revision < 1) throw new HttpError(400, 'Invalid workspace revision');
  const [meta, rows, fields] = await db.batch([
    db.prepare(metadata), db.prepare(storedRows), db.prepare('SELECT name,value FROM workspace_fields')
  ]);
  if (meta.results[0]?.revision !== revision) throw stale();
  const updatedAt = new Date().toISOString();
  // A stale revision violates the positive-revision constraint and rolls the whole batch back.
  const update = db.prepare('UPDATE workspace SET revision=CASE WHEN revision=? THEN revision+1 ELSE 0 END, updated_at=? WHERE id=1').bind(revision, updatedAt);
  const writes = changes(db, data, rows.results, fields.results);
  try {
    await db.batch([update, ...writes]);
  } catch (error) {
    if (String(error).includes('stale_workspace_revision')) throw stale();
    throw error;
  }
  if (!data.initiativeCatalogueVersion) return readWorkspace(db);
  return { revision: revision + 1, updatedAt };
}

const publicFields = {
  settings: 'name tagline mission vision email phone whatsapp address website mapUrl youtube facebook instagram analyticsId',
  projects: 'id name category budget spent raised beneficiaries progress status location description image startDate endDate initiative activity sample',
  events: 'id name date time location capacity registered target raised description status projectId sample',
  campaigns: 'id name type description image projectId suggestedAmount status',
  news: 'id title body date image status',
  members: 'name department role status',
  staff: 'name department role status',
  donations: 'name project amount date status',
  expenses: 'project category amount status',
  impactMilestones: 'id projectId title date status visibility',
  impactUpdates: 'id projectId title body date metric value photo photoCaption status approved demo',
  opportunities: 'id title projectId cause location schedule availability hours skills description capacity status',
  volunteerMatches: 'opportunityId status'
};
const select = (value, fields) => Object.fromEntries(fields.split(' ').filter(key =>
  ['string','number','boolean'].includes(typeof value[key])
).map(key => [key, value[key]]));

export async function readPublic(db) {
  const date = today();
  const [content, settings, online] = await db.batch([
    db.prepare(`SELECT collection,body FROM records WHERE
      (collection='projects' AND body->>'status' != 'On hold') OR
      (collection='events' AND body->>'status' != 'Cancelled') OR
      (collection='campaigns' AND body->>'status'='Active') OR
      (collection='news' AND body->>'status'='Published') OR
      (collection='members' AND json_type(body,'$.publicProfile')='true' AND body->>'status' IN ('Active','Expiring')
        AND coalesce(nullif(body->>'validity',''),?) >= ?) OR
      (collection='staff' AND json_type(body,'$.publicProfile')='true' AND body->>'status'='Active') OR
      (collection='donations' AND json_type(body,'$.consentPublic')='true' AND body->>'status'='Completed') OR
      (collection='expenses' AND body->>'status'='Paid') OR
      (collection='impactMilestones' AND body->>'visibility'='Published') OR
      (collection='impactUpdates' AND body->>'status'='Published' AND json_type(body,'$.approved')='true' AND body->>'date'<=?) OR
      (collection='opportunities' AND body->>'status'='Open') OR
      (collection='volunteerMatches' AND body->>'status'='Assigned')
      ORDER BY collection, position`).bind(date, date, date),
    db.prepare("SELECT value FROM workspace_fields WHERE name='settings'"),
    db.prepare(onlineTotals)
  ]);
  const data = Object.fromEntries(Object.keys(publicFields).map(key => [key, []]));
  const config = foundationSettings(JSON.parse(settings.results[0].value));
  data.settings = select(config, publicFields.settings);
  if (Array.isArray(config.publicMenu)) data.settings.publicMenu = config.publicMenu.map(item => select(item, 'id label visible'));
  data.growthVersion = 1;
  for (const row of content.results) data[row.collection].push(select(markSample(JSON.parse(row.body)), publicFields[row.collection]));
  const projects = new Set(data.projects.map(project => project.id));
  data.campaigns = data.campaigns.filter(item => !item.projectId || projects.has(item.projectId));
  for (const key of ['opportunities', 'impactUpdates', 'impactMilestones']) data[key] = data[key].filter(item => projects.has(item.projectId));
  applyOnlineTotals(data.projects, online.results);
  return data;
}
