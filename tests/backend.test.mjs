import assert from 'node:assert/strict';
import test from 'node:test';
import { handleApi } from '../backend/api.mjs';
import { initialize } from '../backend/workspace.mjs';
import { openDatabase } from './d1.mjs';

const password = 'local test staff password';
function setup(t) {
  const { DB, sqlite } = openDatabase();
  t.after(() => sqlite.close());
  const env = { DB, ADMIN_PASSWORD: password };
  const call = (path, method = 'GET', value, headers = {}) => handleApi(new Request('https://foundation.example/api/' + path, {
    method, headers: { 'Content-Type': 'application/json', ...headers },
    body: value === undefined ? undefined : JSON.stringify(value)
  }), env);
  async function login() {
    const result = await call('session', 'POST', { password });
    assert.equal(result.status, 200);
    return { Cookie: result.headers.get('set-cookie').split(';')[0] };
  }
  return { env, sqlite, call, login };
}

test('staff records persist and public access requires explicit visibility', async t => {
  const { env, call, login } = setup(t);
  const auth = await login();
  const workspace = await (await call('workspace','GET',undefined,auth)).json();
  const employee = workspace.data.staff[0];
  const privatePublic = await (await call('public')).json();
  assert.deepEqual(privatePublic.staff, []);
  const verification = await (await call('public/verify/' + employee.id)).json();
  assert.equal(verification.verified, true);
  assert.equal(verification.name, undefined);
  employee.publicProfile = true;
  employee.salary += 500;
  workspace.data.documentHistory = [1,2].map(() => ({ id: employee.id, type: 'appointment' }));
  const first = await call('workspace','PUT',workspace,auth);
  assert.equal(first.status, 200);
  assert.equal((await call('workspace','PUT',workspace,auth)).status, 409);
  assert.equal((await call('workspace','GET')).status, 401);
  const publicView = await (await call('public')).json();
  assert.deepEqual(publicView.staff, [{ name:employee.name, role:employee.role, department:employee.department, status:'Active' }]);
  assert.equal(publicView.documents, undefined);
  assert.ok(!JSON.stringify(publicView).includes(employee.email));
  await initialize(env.DB);
  const again = await (await call('workspace','GET',undefined,auth)).json();
  assert.equal(again.data.staff[0].salary, employee.salary);
  assert.deepEqual(again.data.documentHistory, workspace.data.documentHistory);
  assert.equal((await call('workspace','PUT',again,{...auth, Origin:'https://another.example'})).status, 403);
  assert.equal((await call('session','DELETE',undefined,auth)).status, 200);
  assert.equal((await call('workspace','GET',undefined,auth)).status, 401);
});

test('older profiles receive foundation details while retaining staff edits', async t => {
  const { call, login } = setup(t);
  const auth = await login();
  const workspace = await (await call('workspace', 'GET', undefined, auth)).json();
  const official = workspace.data.settings;
  workspace.data.settings = { name: 'Seva Setu Foundation', phone: '', email: 'office@example.org' };
  assert.equal((await call('workspace', 'PUT', workspace, auth)).status, 200);
  const restored = await (await call('workspace', 'GET', undefined, auth)).json();
  const publicView = await (await call('public')).json();
  for (const settings of [restored.data.settings, publicView.settings]) {
    assert.equal(settings.name, official.name);
    assert.equal(settings.mission, official.mission);
    assert.equal(settings.phone, official.phone);
    assert.equal(settings.website, official.website);
    assert.equal(settings.email, 'office@example.org');
  }
  restored.data.settings.phone = '';
  assert.equal((await call('workspace', 'PUT', restored, auth)).status, 200);
  assert.equal((await (await call('public')).json()).settings.phone, '');
});

test('site owner login requires both gateway identity and matching configured email', async t => {
  const { env, call } = setup(t);
  delete env.ADMIN_PASSWORD;
  const owner = { 'oai-authenticated-user-email': 'Owner@example.org', 'oai-authenticated-user-id': 'owner-id' };
  assert.equal((await call('session','POST',{siteSignIn:true},owner)).status,403);
  env.SITES_ADMIN_EMAIL = 'owner@example.org';
  assert.equal((await call('session','POST',{siteSignIn:true},{...owner,'oai-authenticated-user-id':''})).status,403);
  assert.equal((await call('session','POST',{siteSignIn:true},{...owner,'oai-authenticated-user-email':'someone@example.org'})).status,403);
  assert.equal((await (await call('session','GET',undefined,owner)).json()).siteOwner,true);
  const result = await call('session','POST',{siteSignIn:true},owner);
  assert.equal(result.status,200);
  assert.match(result.headers.get('set-cookie'), /Secure; HttpOnly; SameSite=Strict/);
  const Cookie = result.headers.get('set-cookie').split(';')[0];
  assert.equal((await call('workspace','GET',undefined,{ ...owner, Cookie })).status,200);
  assert.equal((await call('workspace','GET',undefined,{ Cookie })).status,401);
  assert.equal((await call('workspace','GET',undefined,{ ...owner, 'oai-authenticated-user-id':'different-id', Cookie })).status,401);
});

test('existing workspaces and older backups receive the initiative catalogue once', async t => {
  const { call, env, login, sqlite } = setup(t);
  const auth = await login();
  const read = async () => (await call('workspace', 'GET', undefined, auth)).json();
  const before = await read();
  sqlite.exec(`DELETE FROM workspace_fields WHERE name='initiativeCatalogueVersion';
    DELETE FROM records WHERE collection='campaigns' OR (id LIKE 'SSF-INIT-%' AND id!='SSF-INIT-education');
    UPDATE records SET body=json_set(body,'$.name','Local education programme') WHERE id='SSF-INIT-education'`);
  await Promise.all([initialize(env.DB), initialize(env.DB)]);
  const upgraded = await read();
  assert.equal(upgraded.revision, before.revision + 1);
  assert.equal(upgraded.data.projects.filter(p => p.initiative).length, 9);
  assert.equal(upgraded.data.projects.find(p => p.id === 'SSF-INIT-education').name, 'Local education programme');
  assert.equal(upgraded.data.campaigns.length, 5);
  assert.deepEqual(upgraded.data.events, before.data.events);
  const kit = upgraded.data.campaigns.find(c => c.suggestedAmount === 550);
  assert.equal(kit.projectId, 'SSF-INIT-education');

  delete upgraded.data.initiativeCatalogueVersion;
  delete upgraded.data.campaigns;
  upgraded.data.projects = upgraded.data.projects.filter(p => !p.initiative);
  const restored = await (await call('workspace', 'PUT', upgraded, auth)).json();
  assert.equal(restored.data.initiativeCatalogueVersion, 1);
  assert.equal(restored.data.campaigns.length, 5);
  restored.data.projects.find(p => p.id === kit.projectId).status = 'On hold';
  assert.equal((await call('workspace', 'PUT', restored, auth)).status, 200);
  const visible = await (await call('public')).json();
  assert.ok(!visible.campaigns.some(c => c.id === kit.id));
  assert.ok(visible.campaigns.some(c => c.projectId === ''));
});

test('event capacity, duplicates and stale staff saves are checked inside the transaction', async t => {
  const { call, login } = setup(t);
  const auth = await login();
  const read = async () => (await call('workspace','GET',undefined,auth)).json();
  const initial = await read();
  initial.data.events[0].date = '2099-01-01';
  initial.data.events[0].capacity = 1;
  initial.data.events[0].registered = 0;
  assert.equal((await call('workspace','PUT',initial,auth)).status,200);
  const snapshot = await read();
  const submit = (type, record) => call('public-submissions', 'POST', { type, record: { name:'Example',email:'person@example.org',...record } });
  const event = () => submit('event', {eventId:snapshot.data.events[0].id});
  const eventResults = await Promise.all([event(),event()]);
  assert.deepEqual(eventResults.map(r => r.status).sort(), [201,409]);
  assert.equal((await call('workspace','PUT',snapshot,auth)).status,409);
  const application = {type:'Volunteer',skills:'Teaching',department:'Education',phone:'1234'};
  assert.equal((await submit('application',application)).status,201);
  assert.equal((await submit('application',application)).status,409);
  assert.equal((await submit('donation',{amount:5})).status,400);
  assert.equal((await submit('volunteer',{opportunityId:snapshot.data.opportunities[0].id,consent:true,motivation:'Help learners'})).status,201);
  const after = await read();
  assert.equal(after.data.events[0].registered,1);
  assert.equal(after.data.registrations.length,1);
  assert.equal(after.data.applications[0].skills,'Teaching');
});

test('concurrent edits from the same revision commit once', async t => {
  const { call, login } = setup(t);
  const auth = await login();
  const snapshot = await (await call('workspace','GET',undefined,auth)).json();
  const copy = structuredClone(snapshot);
  copy.data.settings.name = 'Another title';
  const results = await Promise.all([call('workspace','PUT',snapshot,auth),call('workspace','PUT',copy,auth)]);
  assert.deepEqual(results.map(r => r.status).sort(),[200,409]);
});

test('verified donations survive imports without doubling project totals', async t => {
  const { call, login, sqlite } = setup(t);
  const auth = await login();
  const read = async () => (await call('workspace','GET',undefined,auth)).json();
  const backup = await read();
  const project = backup.data.projects[0];
  const paise = 12345;
  sqlite.prepare("INSERT INTO payment_orders(order_id,amount_paise,name,email,project_id,project_name,mode) VALUES (?,?,?,?,?,?,'live')")
    .run('order_123',paise,'Private donor','secret@example.org',project.id,project.name);
  sqlite.exec("UPDATE payment_orders SET payment_id='pay_123',captured_at=CURRENT_TIMESTAMP WHERE order_id='order_123'");
  const captured = await read();
  assert.equal(captured.revision,backup.revision+1);
  assert.equal(captured.data.projects[0].raised,project.raised+123.45);
  assert.equal(captured.data.donations[0].amount,123.45);
  assert.equal((await call('workspace','PUT',captured,auth)).status,200);
  backup.revision = (await read()).revision;
  assert.equal((await call('workspace','PUT',backup,auth)).status,200);
  const restored = await read();
  assert.equal(restored.data.projects[0].raised,project.raised+123.45);
  assert.equal(restored.data.donations.filter(d => d.id === 'RZP-order_123').length,1);
  const publicView = await (await call('public')).json();
  assert.equal(publicView.projects[0].raised,project.raised+123.45);
  assert.ok(!JSON.stringify(publicView).includes('Private donor'));
});

test('SQL-backed sign-in throttling survives separate Worker invocations', async t => {
  const { call } = setup(t);
  for (let i=0; i<8; i++) assert.equal((await call('session','POST',{password:'wrong'})).status,401);
  assert.equal((await call('session','POST',{password})).status,429);
});
