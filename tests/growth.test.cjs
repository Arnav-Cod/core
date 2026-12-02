const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
let data, form, message='', html='', saveSucceeds=true, submitted;
const context={window:{},crypto,Intl,Date,URL,console,FormData:class{constructor(f){return Object.entries(f.values);}},document:{getElementById(){return form;}}};
vm.createContext(context);
data=structuredClone(require('../backend/initial-data.mjs').default);
const api={get db(){return data;},set db(v){data=v;},esc:v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),money:v=>'INR '+Number(v||0),date:v=>v||'—',modal:(title,body)=>{html=title+body;form={isConnected:true};},toast:v=>message=v,save:()=>saveSucceeds,closeModal(){},render(){}};
api.submitPublic = async (type,record) => {
  submitted = {type,record};
  return saveSucceeds ? {id:'SERVER-REF'} : null;
};
context.window.Seva=api;
vm.runInContext(fs.readFileSync('web/growth.js','utf8'),context);
const growth=context.window.SevaGrowth;
const action=(name,id='')=>growth.handleAction('sg-'+name,{dataset:{id}});
const submit=values=>{form.values=values;return form.onsubmit({preventDefault(){}});};
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());

async function run() {
assert.equal(data.opportunities.length,4,'starter opportunities are available before an admin signs in');
assert.equal(data.impactMilestones.length,8);
assert.equal(growth.filterOpportunities(data.opportunities,{location:'Remote'}).length,1);
assert.equal(growth.filterOpportunities(data.opportunities,{skills:'Teaching Hindi',availability:'Weekends'}).length,1);
assert.equal(growth.filterOpportunities(data.opportunities,{location:'Remote',cause:'Healthcare'}).length,0);
assert.ok(growth.renderPublic('impact/SSF-P-001').includes('INR 168000'),'spending reconciles opening amounts');
assert.ok(!growth.renderPublic('impact/missing').includes('undefined'));
const application={name:'Test volunteer',email:'test@example.org',phone:'',skills:'Teaching',motivation:'Test',consent:'on'};
action('apply','SSF-OP-001');await submit(application);
assert.equal(submitted.type,'volunteer');
assert.equal(submitted.record.opportunityId,'SSF-OP-001');
assert.match(html,/SERVER-REF/);
assert.equal(data.volunteerMatches.length,0,'private applications stay out of the public page');
// Simulate the coordinator loading the accepted application from the workspace.
const appId='SERVER-REF';
data.volunteerMatches.push({...submitted.record,id:appId,status:'Applied',date:today});
action('review-application',appId);await submit({status:'Assigned',orientationDate:today,notes:''});
assert.equal(data.volunteerMatches[0].status,'Applied','cannot skip orientation');
action('review-application',appId);await submit({status:'Orientation',orientationDate:today,notes:''});
action('review-application',appId);await submit({status:'Assigned',orientationDate:'2099-01-01',notes:''});
assert.equal(data.volunteerMatches[0].status,'Orientation','future orientation blocks assignment');
action('review-application',appId);await submit({status:'Assigned',orientationDate:today,notes:''});
assert.equal(data.volunteerMatches[0].status,'Assigned');
assert.ok(data.volunteers.some(v=>v.id===data.volunteerMatches[0].personId));
action('service',appId);await submit({date:today,hours:'2',verified:'on'});
assert.equal(data.volunteerMatches[0].verifiedHours,2);
assert.equal(data.volunteers.find(v=>v.email===application.email).hours,2);
action('service',appId);await submit({date:today,hours:'2',verified:'on'});
assert.equal(data.volunteerMatches[0].verifiedHours,2,'same-day hours cannot be counted twice');
action('review-application',appId);await submit({status:'Completed',orientationDate:today,notes:'Done'});
assert.equal(data.volunteerMatches[0].status,'Completed');
// Existing volunteer profiles are reused; no duplicate profile is created.
const existing=data.volunteers[0],opId='SSF-OP-003',volunteersBefore=data.volunteers.length;
action('apply',opId);await submit({...application,email:existing.email});
const reuseId='second-application';
data.volunteerMatches.unshift({...submitted.record,id:reuseId,status:'Applied',date:today});
action('review-application',reuseId);await submit({status:'Orientation',orientationDate:today,notes:''});
action('review-application',reuseId);await submit({status:'Assigned',orientationDate:today,notes:''});
assert.equal(data.volunteers.length,volunteersBefore);
assert.equal(data.volunteerMatches[0].personId,existing.id);
// Full capacity stops new applications.
data.opportunities.find(o=>o.id===opId).capacity=1;
action('apply',opId);assert.match(message,/no longer available/);
// Closed roles stay out of the public matching page.
data.opportunities.find(o=>o.id===opId).status='Closed';
assert.ok(!growth.renderPublic('opportunities').includes('Mentor digital skills from anywhere'));
// An update cannot publish without an explicit review, including photo consent.
const update={projectId:'SSF-P-001',title:'QA <script>',body:'Progress & care',date:today,status:'Published',metric:'Kits',value:'140',photo:'',photoCaption:''};
const updateCount=data.impactUpdates.length;
action('update');await submit(update);assert.equal(data.impactUpdates.length,updateCount);
action('update');await submit({...update,approved:'on'});assert.equal(data.impactUpdates.length,updateCount+1);
let page=growth.renderPublic('impact/SSF-P-001');assert.ok(page.includes('QA &lt;script&gt;'));assert.ok(!page.includes('QA <script>'));
action('update');await submit({...update,title:'Private draft',status:'Draft'});assert.ok(!growth.renderPublic('impact/SSF-P-001').includes('Private draft'));
action('update');await submit({...update,title:'Future report',date:'2099-01-01',approved:'on'});assert.ok(!growth.renderPublic('impact/SSF-P-001').includes('Future report'));
action('update');await submit({...update,approved:'on',photo:'javascript:alert(1)',photoCaption:'Test'});assert.match(message,/HTTPS/);
// Partnership interest never changes received donations or project funding.
const donationCount=data.donations.length,raised=data.projects[0].raised;
action('partner-enquiry','SSF-P-001');await submit({company:'Example company',name:'Test contact',email:'company@example.org',phone:'',projectId:'SSF-P-001',type:'Programme funding',budget:'50000',teamSize:'5',message:'Test partnership',consent:'on'});
assert.equal(submitted.type,'partnership');
assert.equal(data.partnershipEnquiries.length,0);
data.partnershipEnquiries.push({...submitted.record,id:'partner-ref',date:today,status:'New'});
action('review-partner',data.partnershipEnquiries[0].id);await submit({status:'Agreed',owner:'Priya Nair',followUp:today,reportDue:'2026-12-01',notes:'Test'});
assert.equal(data.donations.length,donationCount);assert.equal(data.projects[0].raised,raised);
// A failed submission preserves the form and shows no confirmation.
const before=JSON.stringify(data);saveSucceeds=false;
action('partner-enquiry');await submit({company:'Unsaved company',name:'Test',email:'fail@example.org',message:'Test',consent:'on',budget:'0',teamSize:'0'});
assert.equal(JSON.stringify(data),before);
assert.doesNotMatch(html,/Enquiry received/);
saveSucceeds=true;
// All views can render existing records after migration and persisted data round trip.
data=JSON.parse(JSON.stringify(data));
for(const route of ['impact','impact/SSF-P-001','opportunities','partnerships'])assert.ok(growth.renderPublic(route).length>1000);
for(const route of ['impactManager','opportunityManager','partnershipManager'])assert.ok(growth.renderAdmin(route).length>1000);
// Generate real proposal PDFs and verify the downloader receives a valid document.
const {jsPDF}=require('../web/assets/jspdf.umd.min.js');
let pdfCount=0;
context.window.jspdf={jsPDF:function(){const pdf=new jsPDF();pdf.save=filename=>{assert.match(filename,/Partnership-Proposal\.pdf$/);const bytes=Buffer.from(pdf.output('arraybuffer'));assert.ok(bytes.subarray(0,4).equals(Buffer.from('%PDF')));assert.ok(pdf.getNumberOfPages()>=1);pdfCount++;};return pdf;}};
for(const p of data.projects) action('proposal',p.id);
assert.equal(pdfCount,data.projects.length);
console.log('Passed: seeded content, matching, applications, lifecycle, capacity, service accounting, publication controls, PDF generation, persistence rollback and rendering.');

}
run().catch(error=>{ console.error(error); process.exitCode=1; });
