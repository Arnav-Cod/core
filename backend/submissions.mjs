import { HttpError, today } from './http.mjs';

const invalid = message => new HttpError(400, message);
function field(input, name, limit, required = false) {
  const value = typeof input[name] === 'string' ? input[name].trim() : '';
  if (required && !value) throw invalid('Please complete the required fields');
  if (value.length > limit) throw invalid('The ' + name + ' field is too long');
  return value;
}

function consent(input) {
  if (input.consent !== 'on' && input.consent !== true) throw invalid('Please agree to share these details');
}

function number(input, name, max, whole = false) {
  if (input[name] == null || input[name] === '') return 0;
  const n = Number(input[name]);
  if (!Number.isFinite(n) || n < 0 || n > max || (whole && !Number.isInteger(n))) throw invalid('Enter a valid ' + name);
  return n;
}

export async function submit(db, { type, record: input }) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw invalid('Missing form details');
  const email = field(input, 'email', 254, true).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw invalid('Enter a valid email address');
  const row = { id: 'SSF-' + crypto.randomUUID(), name: field(input,'name',120,true), email, date: today() };
  let collection, condition = '1', args = [], conflict = 'This submission could not be accepted';
  let eventId;
  if (type === 'member' || type === 'application') {
    const applicantType = type === 'member' ? 'Member' : input.type;
    if (!['Member','Volunteer'].includes(applicantType)) throw invalid('Unknown application type');
    collection = 'applications';
    Object.assign(row, { type: applicantType, status: 'Pending', phone: field(input,'phone',40), department: field(input,'department',120), skills: field(input,'skills',500) });
    condition = `NOT EXISTS (SELECT 1 FROM records WHERE collection='applications'
      AND lower(json_extract(body,'$.email'))=? AND body->>'type'=? AND body->>'status'='Pending')`;
    args = [email, applicantType];
    conflict = 'An application for this email is already awaiting review';
  } else if (type === 'enquiry') {
    collection = 'messages';
    Object.assign(row, { subject: field(input,'subject',180), body: field(input,'body',3000,true), status: 'New' });
  } else if (type === 'event') {
    collection = 'registrations';
    eventId = field(input, input.eventId ? 'eventId' : 'event', 180, true);
    const event = await db.prepare("SELECT body->>'name' AS name FROM records WHERE collection='events' AND id=?").bind(eventId).first();
    if (!event) throw invalid('Unknown event');
    Object.assign(row, { eventId, event: eventId, eventName: event.name, status: 'Interested', phone: field(input,'phone',40) });
    condition = `EXISTS (SELECT 1 FROM records WHERE collection='events' AND id=? AND body->>'status' IN ('Upcoming','Active')
      AND body->>'date'>=? AND CAST(coalesce(body->>'registered',0) AS INTEGER) < CAST(body->>'capacity' AS INTEGER))
      AND NOT EXISTS (SELECT 1 FROM records WHERE collection='registrations' AND lower(json_extract(body,'$.email'))=?
      AND coalesce(body->>'eventId',body->>'event')=?)`;
    args = [eventId, row.date, email, eventId];
    conflict = 'This event is closed, full, or already has your registration';
  } else if (type === 'volunteer') {
    consent(input);
    collection = 'volunteerMatches';
    const opportunityId = field(input,'opportunityId',180,true);
    Object.assign(row, { opportunityId, phone: field(input,'phone',40), skills: field(input,'skills',500),
      motivation: field(input,'motivation',2000,true), consent: true, status: 'Applied', verifiedHours: 0,
      personId: '', orientationDate: '', notes: '' });
    condition = `EXISTS (SELECT 1 FROM records op JOIN records project ON project.collection='projects' AND project.id=op.body->>'projectId'
      WHERE op.collection='opportunities' AND op.id=? AND op.body->>'status'='Open' AND project.body->>'status' != 'On hold')
      AND NOT EXISTS (SELECT 1 FROM records WHERE collection='volunteerMatches' AND lower(json_extract(body,'$.email'))=?
      AND body->>'opportunityId'=? AND body->>'status' NOT IN ('Declined','Completed'))`;
    args = [opportunityId, email, opportunityId];
    conflict = 'This opportunity has closed or already has your application';
  } else if (type === 'partnership') {
    consent(input);
    collection = 'partnershipEnquiries';
    const projectId = field(input,'projectId',180);
    Object.assign(row, { company: field(input,'company',160,true), phone: field(input,'phone',40), projectId,
      type: field(input,'type',100), budget: number(input,'budget',50000000), teamSize: number(input,'teamSize',10000,true),
      message: field(input,'message',2000,true), consent: true, status: 'New', owner: '', followUp: '', reportDue: '', notes: '' });
    if (projectId) {
      condition = "EXISTS (SELECT 1 FROM records WHERE collection='projects' AND id=? AND body->>'status' != 'On hold')";
      args = [projectId];
      conflict = 'This project is no longer available';
    }
  } else {
    throw invalid('Unknown submission type');
  }

  // The eligibility check, insert and event count share one D1 transaction.
  const inserted = 'EXISTS (SELECT 1 FROM records WHERE collection=? AND id=?)';
  const statements = [
    db.prepare(`INSERT INTO records(collection,id,position,body)
      SELECT ?,?,(SELECT coalesce(min(position),0)-1 FROM records WHERE collection=?),? WHERE ${condition}`)
      .bind(collection, row.id, collection, JSON.stringify(row), ...args)
  ];
  if (eventId) {
    statements.push(db.prepare(`UPDATE records SET body=json_set(body,'$.registered',coalesce(body->>'registered',0)+1)
      WHERE collection='events' AND id=? AND ${inserted}`).bind(eventId, collection, row.id));
  }
  statements.push(db.prepare(`UPDATE workspace SET revision=revision+1,updated_at=?
    WHERE id=1 AND ${inserted} RETURNING revision`).bind(new Date().toISOString(), collection, row.id));
  const results = await db.batch(statements);
  const state = results.at(-1).results[0];
  if (!state) throw new HttpError(409, conflict);
  return { id: row.id, revision: state.revision };
}
