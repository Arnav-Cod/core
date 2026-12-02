(() => {
'use strict';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=(name,brand=false)=>`<i class="${brand||['youtube','facebook','facebook-f','instagram','twitter','whatsapp'].includes(name)?'fab':'fas'} fa-${name}" aria-hidden="true"></i>`;
const action=(label,act,cls='',icon='',id='')=>`<a href="#" class="${cls}" data-public-action="${act}" ${label?'':'aria-label="Download sample document"'} ${id?`data-public-id="${esc(id)}"`:''}>${icon&&['activity-view-all','content-btn','update-read-more','view-all-updates'].includes(cls)?`${esc(label)} ${fa(icon)}`:`${icon?fa(icon)+' ':''}${esc(label)}`}</a>`;
const validUrl=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:''}catch{return ''}};
const image=value=>{const v=String(value||'');return /^(?:\.\/)?assets\/[\w./-]+$/.test(v)&&!v.includes('..')?v:validUrl(v)||'./assets/photo-1559027615-cd4628902d4a.jpg'};
const date=value=>{const d=new Date(String(value||'')+'T12:00:00');return Number.isNaN(d.getTime())?'To be announced':d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})};
const money=value=>'₹'+Number(value||0).toLocaleString('en-IN');
const short=(v,n)=>String(v||'').length>n?String(v).slice(0,n)+'…':String(v||'');
let state={projects:[],events:[],news:[],members:[],donations:[],staff:[],settings:{}},hero=null;
const logo='<img src="assets/foundation/logo.jpg" width="70" height="70" alt="">';
const artwork = 'assets/foundation/';
const materials = [
  ['brochure-en', 'Foundation brochure', 'English', 'en'],
  ['brochure-hi', 'संस्था का परिचय', 'हिन्दी', 'hi'],
  ['services', 'Areas of service', 'Programme overview', 'en'],
  ['stationery-kit', 'Stationery for a child', '₹550 per kit', 'en'],
  ['donation-guide', 'Donation guide', 'Ways to contribute', 'en']
];
const registrations = [
  ['CSR Registration Number', 'CSR00114089'],
  ['Registration Number', '205/2026'],
  ['NGO Darpan ID', 'UK/2026/1068495'],
  ['Registered E-Anudaan', 'UR/00055564'],
  ['ISO Certification', 'ISO 9001:2015 – QU-99703/0526'],
  ['12A/12AB URN', 'ABOTS4160LE20261'],
  ['80G URN', 'ABOTS4160LF20261']
];
const slides = [
  {
    poster: 'education',
    en: ['Together We Can Build a Better Society.', 'From Dhanauri in Haridwar, we work with communities on education, health, livelihoods and the environment.'],
    hi: ['मिलकर बनाएं एक बेहतर समाज।', 'हरिद्वार के धनौरी से हम शिक्षा, स्वास्थ्य, आजीविका और पर्यावरण के लिए समुदायों के साथ काम करते हैं।'],
    link: '#pub-initiatives', label: 'Ongoing initiatives'
  },
  {
    poster: 'food-support',
    en: ['Food for families and communities', 'Our volunteers distribute food packs and cooked meals, including emergency food supplies during disasters.'],
    hi: ['परिवारों और समुदायों के लिए भोजन', 'हमारे स्वयंसेवक राशन और पका हुआ भोजन वितरित करते हैं। आपदाओं में हम आपातकालीन खाद्य सहायता भी पहुंचाते हैं।'],
    link: artwork+'food-support.jpg', label: 'View food support poster'
  },
  {
    poster: 'skills',
    en: ['Skills for a working life', 'Vocational training and digital skills open paths to employment and self-employment. Companies can support this work through a CSR partnership.'],
    hi: ['रोज़गार के लिए कौशल', 'व्यावसायिक और डिजिटल प्रशिक्षण रोज़गार और स्वरोज़गार के अवसर खोलता है। कंपनियाँ सीएसआर साझेदारी के माध्यम से सहयोग कर सकती हैं।'],
    link: '#partnerships', label: 'Explore CSR partnerships'
  }
];
function initiativesSection() {
  return `<section id="pub-initiatives" class="foundation-section"><div class="container">
    <h2 class="foundation-heading">Ongoing initiatives</h2>
    <div class="initiative-grid">${state.projects.filter(p=>p.initiative&&p.status==='Active').map(p=>`
      <article class="initiative-card">
        <a class="initiative-art" href="${esc(image(p.image))}" aria-label="Open full-size poster for ${esc(p.name)}">
          <img src="${esc(image(p.image))}" alt="" width="1280" height="854" loading="lazy"><span>View poster</span>
        </a>
        <div><h3><a href="#impact/${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3><p>${esc(p.description)}</p></div>
      </article>`).join('')}</div>
    <h3 class="material-heading">Brochures &amp; appeals</h3>
    <div class="material-list">${materials.map(([file,title,detail,lang])=>`
      <a href="${artwork}${file}.jpg" lang="${lang}">
        <img src="${artwork}${file}.jpg" width="68" height="58" loading="lazy" alt="">
        <span><strong>${title}</strong><small>${detail}</small></span>
      </a>`).join('')}</div>
    </div></section>`;
}
function aboutSection(s) {
  return `<section id="pub-about" class="foundation-section foundation-about"><div class="container">
    <div class="foundation-columns"><div>
      <h2 class="foundation-heading">About us</h2>
      <p>${esc(s.name)} is a registered charitable organization committed to creating sustainable social change through education, healthcare, environmental conservation, women empowerment, skill development, rural development, disaster relief, food assistance, and community welfare initiatives.</p>
      <p>The Foundation works with individuals, institutions, government bodies, and corporate partners to improve the quality of life of underprivileged communities while promoting transparency, accountability, and inclusive development.</p>
      <h3>Our vision</h3><p>${esc(s.vision)}</p>
      <h3>CSR partnership</h3>
      <p>We welcome corporate partners to plan and carry out measurable CSR projects across India under Schedule VII of the Companies Act, 2013.</p>
      <a class="foundation-text-link" href="#partnerships">Discuss a CSR partnership</a>
    </div><div class="foundation-mission">
      <h3>Our mission</h3>
      <ul>${String(s.mission||'').split('\n').filter(Boolean).map(item=>`<li>${esc(item)}</li>`).join('')}</ul>
    </div></div>
    <div id="pub-registration"><h3>Organization details</h3>
      <dl class="foundation-registrations">${[['NGO Name',s.name],...registrations].map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    </div></div></section>`;
}
function socialIcons(settings,cls){return [['facebook','facebook-f'],['twitter','twitter'],['instagram','instagram'],['youtube','youtube']].map(([key,glyph])=>validUrl(settings[key])?`<a href="${esc(validUrl(settings[key]))}" class="${cls}" target="_blank" rel="noopener noreferrer" aria-label="${key}">${fa(glyph,true)}</a>`:`<span class="${cls} reference-social-placeholder" aria-label="${key} not configured" title="${key} account not configured">${fa(glyph,true)}</span>`).join('')}
function memberCard(member){return `<div class="member-card"><div class="reference-avatar">${fa('user-tie')}</div><h4>${esc(member.name)}</h4><p></p><p>${esc(member.role||member.department||'Foundation member')}</p></div>`}
function publicTable(headers,rows){return `<div class="reference-table-wrap" style="overflow:auto"><table class="reference-detail-table"><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function registerButton(event) {
 return window.Seva.canRegister(event) ? action('Register interest','event','quick-btn','user-plus',event.id) : '<p>Registration closed</p>';
}
function programmesContent() {
  const programmes = state.projects.filter(project => project.status === 'Active');
  return `<h3 class="material-heading">Ongoing programmes</h3>
    <div class="programme-directory">${programmes.map(p => `<a href="#impact/${encodeURIComponent(p.id)}">
      <strong>${esc(p.name)}</strong><span>${esc(p.activity || p.description)}</span></a>`).join('')}</div>
    <h3 class="material-heading">Upcoming events</h3>
    <div class="reference-detail-grid">${eventCards()}</div>`;
}
function eventCards() {
  const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const events = state.events.filter(e => ['Upcoming','Active'].includes(e.status) && e.date >= today)
    .sort((a,b) => a.date.localeCompare(b.date));
  if (!events.length) return `<div><p>New event dates will be listed here when confirmed.</p>
    ${action('Ask about upcoming activities','enquiry','quick-btn')}</div>`;
  return events.map(e => `<article class="reference-detail-card"><div><small>${date(e.date)} ${esc(e.time)}</small>
    <h3>${esc(e.name)}</h3><p>${esc(e.description)}</p><p>${esc(e.location)}</p>
    ${e.projectId ? relatedProject(e.projectId) : ''}${registerButton(e)}</div></article>`).join('');
}
function relatedProject(id) {
  const project = state.projects.find(p => p.id === id);
  return project ? `<p><a class="foundation-text-link" href="#impact/${encodeURIComponent(id)}">${esc(project.name)}</a></p>` : '';
}
function campaignCards() {
  const appeals = state.campaigns.map(c => {
    const support = c.type === 'Fundraising'
      ? action('Support this appeal','campaign-support','quick-btn','heart',c.id)
      : action('Enquire about this drive','campaign-enquiry','quick-btn','',c.id);
    return `<article class="initiative-card">
      ${c.image ? `<a class="initiative-art" href="${esc(image(c.image))}" aria-label="Open poster for ${esc(c.name)}">
        <img src="${esc(image(c.image))}" alt="" loading="lazy"><span>View poster</span></a>` : ''}
      <div><small>${esc(c.type)}</small><h3>${esc(c.name)}</h3><p>${esc(c.description)}</p>
      ${relatedProject(c.projectId)}${support}</div></article>`;
  });
  for (const event of state.events.filter(e => Number(e.target)>0 && ['Active','Upcoming'].includes(e.status))) {
    appeals.push(`<article class="initiative-card"><div><small>Event fundraiser</small><h3>${esc(event.name)}</h3>
      <p>${esc(event.description)}</p><p>Fundraising target ${money(event.target)}</p>
      ${action('Support this campaign','support-project','quick-btn','heart',event.projectId)}</div></article>`);
  }
  return appeals.length ? `<div class="initiative-grid campaign-grid">${appeals.join('')}</div>` : '<p>New campaigns will be listed here.</p>';
}
function renderUpdate(n,i){return `<article class="update-card"><div class="update-card-image"><img src="${esc(image(n.image||state.projects[i%Math.max(state.projects.length,1)]?.image))}" alt="${esc(n.title)}" loading="lazy"><div class="update-category ${i%2?'blog-category':'news-category'}">${fa(i%2?'book-open':'newspaper')} ${i%2?'Blog':'News'}</div><div class="update-overlay"></div></div><div class="update-card-content"><div class="update-meta"><span>${fa('calendar-alt')} ${date(n.date)}</span></div><h3 class="update-card-title">${esc(n.title)}</h3><p class="update-card-description">${esc(short(n.body,145))}</p>${action('Read Latest '+(i%2?'Blog':'News'),'story','update-read-more','arrow-right',n.id)}</div></article>`;}
window.renderPublicSite=function(){
 const data=window.foundationData||{},s=window.foundationSettings||{};
 state={projects:(data.projects||[]).filter(p=>p.status!=='On hold'&&!p.sample),campaigns:(data.campaigns||[]).filter(c=>c.status==='Active'),events:(data.events||[]).filter(e=>e.status!=='Cancelled'&&!e.sample),news:(data.news||[]).filter(n=>n.status==='Published'),members:(data.members||[]).filter(m=>['Active','Expiring'].includes(m.status)),donations:(data.donations||[]).filter(d=>d.status==='Completed'),staff:(data.staff||[]).filter(e=>e.status==='Active'),settings:s,expenses:(data.expenses||[]).filter(e=>e.status==='Paid')};
 const name=esc(s.name||'SEVASETU FOUNDATION'),phone=String(s.phone||'').replace(/\D/g,''),whatsapp=String(s.whatsapp||'').replace(/\D/g,''),phoneLink=phone.length===10?'91'+phone:phone,whatsLink=whatsapp.length===10?'91'+whatsapp:whatsapp;
 const news=state.news,projects=state.projects,members=state.members.slice(0,5),donors=state.donations.slice(0,5),management=state.staff.slice(0,4);
 const getMenu=id=>!Array.isArray(s.publicMenu)||!s.publicMenu.some(m=>m.id===id)||s.publicMenu.find(m=>m.id===id).visible!==false;
 const resourceLinks=`<a href="#pub-initiatives">Ongoing initiatives</a><a href="#pub-registration">Organization details</a><a href="#impact">See Your Impact</a><a href="#opportunities">Volunteer Opportunities</a><a href="#partnerships">Corporate Partnerships</a><a href="#pub-about">About</a>${action('News','news','', 'newspaper')}${action('YouTube','videos','','youtube')}${action('Instagram','social','','camera','instagram')}${action('Facebook','social','','users','facebook')}${action('Blog','news','','blog')}${action('Download ID Card','document','','id-card','id-card')}`;
 const memberLinks=`${action('All Members','members')}${action('Management Body','management')}${action('Verify Certificate','verify','','certificate')}`;
 const contactLinks=`<a href="#pub-contact">Contact</a><a href="#pub-documents">Documents</a>${action('Auto Pay Status','autopay')}`;
 const nav=`<a href="#pub-home">Home</a><div class="nav-dropdown"><a href="#" data-public-action="dropdown" aria-expanded="false">Resource ${fa('chevron-down')}</a><div class="dropdown-menu">${resourceLinks}</div></div>${getMenu('projects')?action('Projects','projects'):''}${action('Campaign','campaigns')}${getMenu('events')?action('Programs & Events','events'):''}${action('Expenses','expenses')}${action('Job & Internships','jobs')}${action('Beneficiaries','beneficiaries')}<div class="nav-dropdown"><a href="#" data-public-action="dropdown" aria-expanded="false">Members ${fa('chevron-down')}</a><div class="dropdown-menu">${memberLinks}</div></div>${action('Gallery','gallery')}<div class="nav-dropdown"><a href="#" data-public-action="dropdown" aria-expanded="false">Contact & Docs ${fa('chevron-down')}</a><div class="dropdown-menu">${contactLinks}</div></div>`;
 const mobile=[['home','Home','home'],['resource','Resources','user-friends'],['projects','Our Projects','project-diagram'],['campaigns','Campaign','bullhorn'],['events','Program & Events','calendar-alt'],['expenses','Expenses','chart-pie'],['jobs','Job & Internships','graduation-cap'],['beneficiaries','Beneficiaries','users'],['members','Members','user-friends'],['gallery','Gallery','images'],['contact','Contact & Documents','address-book']].map(([id,label,ico])=>['resource','members','contact'].includes(id)?`<button class="mobile-menu-item has-dropdown" data-public-action="mobile-dropdown" aria-expanded="false">${fa(ico)} ${label}${fa('chevron-down')}</button><div class="mobile-submenu">${id==='resource'?resourceLinks:id==='members'?memberLinks:contactLinks}</div>`:id==='home'?`<a class="mobile-menu-item" href="#pub-home">${fa(ico)} ${label}</a>`:action(label,id,'mobile-menu-item',ico)).join('');
 const ticker=(news.length?news:[{title:'Welcome to SEVASETU FOUNDATION.',date:''},{title:'Become a member, volunteer your skills, or support a community project.',date:''}]).map(n=>`<a href="#" class="news-ticker-item" data-public-action="news"><span class="ticker-bullet"></span>${esc(n.title)}${n.date?`<span class="ticker-date">${date(n.date)}</span>`:''}</a>`).join('');
 const docs=[['id-card','Member Identity Card','QR ID Card','id-card'],['membership','Membership Certificate','Certificate','award'],['tax-request','80G Certificate Request','Request summary','file-contract']];
 return `<div class="public-site reference-site">
 <div class="news-ticker-section"><div class="news-ticker-wrapper"><div class="news-ticker-label">${fa('bullhorn')}<span>Latest News</span></div><div class="news-ticker-container"><div class="news-ticker-track" id="newsTickerTrack">${ticker}${ticker}</div></div><label class="reference-language-label"><b aria-hidden="true">G</b><select class="reference-language" aria-label="Select language" id="reference-language"><option value="en">Select Language</option><option value="en">English</option><option value="hi">हिन्दी</option></select></label></div></div>
 <div class="mobile-menu-overlay" data-public-action="close-menu"></div><div class="mobile-menu-panel" id="mobileMenuPanel"><div class="mobile-menu-header"><h3>Menu</h3><button data-public-action="close-menu" aria-label="Close navigation">×</button></div><div class="mobile-menu-body">${mobile}${action('Login','login','mobile-menu-item','sign-in-alt')}${action('Sign Up','signup','mobile-menu-item','user-plus')}${action('Donate Now','donation','mobile-menu-item','heart')}</div></div>
 <div class="top-bar"><div class="container"><div class="top-bar-left"><span>${fa('phone-alt')} ${phone?`<a href="tel:+${phoneLink}">${esc(s.phone)}</a>`:'<span class="reference-contact-empty">Phone details to be added</span>'}</span><span>${fa('envelope')} ${s.email?`<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`:'<span class="reference-contact-empty">Email details to be added</span>'}</span></div><div class="top-bar-right">${socialIcons(s,'social-icon')}${action('Login','login','','user')}</div></div></div>
 <section class="hero-topheaderbar"><div class="container header-content"><a class="logo" href="#pub-home"><div class="logo-icon">${logo}</div><div class="logo-text"><h1>${name}</h1><p>${esc(s.tagline||'')}</p></div></a><div class="auth-buttons">${action('Login','login','login-btn','sign-in-alt')}${action('Sign Up','signup','signup-btn','user-plus')}${action('Donate Now','donation','donate-btn','heart')}</div></div></section>
 <header><div class="header-content"><button class="mobile-menu-btn" data-public-action="menu" aria-label="Open navigation" aria-expanded="false">${fa('bars')}</button><span class="mobile-site-name">${name}</span><a class="logo-icon-modern-mobile" href="#pub-home" aria-label="${name} home">${logo}</a><nav class="nav-menu" aria-label="Public website">${nav}</nav></div></header>
 <main>
 <section id="pub-home" class="hero-slider"><div class="swiper heroSwiper"><div class="swiper-wrapper">
 ${slides.map((slide,i)=>`<div class="swiper-slide foundation-slide"><div class="foundation-hero-inner">
   <div class="foundation-hero-copy"><h2 data-hero-title="${i}">${slide.en[0]}</h2>
   <p data-hero-copy="${i}">${slide.en[1]}</p>
   <div class="foundation-actions"><a class="foundation-primary" href="${slide.link}">${slide.label}</a>${action('Donate Now','donation','foundation-secondary')}</div></div>
   <div class="foundation-hero-photo" style="background-image:url('${artwork}${slide.poster}.jpg')" aria-hidden="true"></div>
 </div></div>`).join('')}
 </div><button class="swiper-button-next" aria-label="Next slide"></button><button class="swiper-button-prev" aria-label="Previous slide"></button><div class="swiper-pagination"></div></div></section>
 ${initiativesSection()}
 ${aboutSection(s)}
 <section class="quick-links"><div class="container"><h2 class="section-title">Quick Links</h2><p class="section-subtitle">Access our essential services and resources quickly</p><div class="quick-grid">${[['id-card','Generate ID Card','Create your foundation ID card for volunteers and members','id-card'],['appointment','Appointment Letter','Prepare appointment letters for foundation volunteers and staff','file-contract'],['membership','Generate Certificate','Create certificates to recognize our community’s contributions','award'],['donation','Donate For Smile','Support community projects and help create brighter futures','hand-holding-heart']].map(([id,title,desc,ico])=>`<div class="quick-card">${fa(ico)}<h3>${title}</h3><p>${desc}</p>${action(id==='donation'?'Donate Now':'Generate Now',id==='donation'?'donation':'document','quick-btn','',id)}</div>`).join('')}</div></div></section>
 ${window.SevaGrowth?.homeSection()||''}

 <section class="py-10 bg-gray-50" id="pub-management"><div class="container mx-auto px-4"><h5 class="section-title">Management Body</h5><p class="section-subtitle">Our Dedicated Team Members</p><div class="management-slider"><div class="management-track">${[...management,...management].map(memberCard).join('')||'<p class="reference-empty">Foundation team profiles will appear here.</p>'}</div></div><div class="btn-wrapper">${action('All Management Body','management','btn btn-primary')}</div></div></section>
 <section id="pub-programs" class="foundation-section"><div class="container"><h2 class="foundation-heading">Programs &amp; Events</h2>${programmesContent()}</div></section>
 <section id="pub-campaigns" class="foundation-section foundation-about"><div class="container"><h2 class="foundation-heading">Campaigns</h2>${campaignCards()}</div></section>
 <section class="recent-activity-section" id="pub-members"><div class="container"><div class="recent-activity-header"><span class="recent-activity-label">${fa('chart-line')} Recent Activity</span><h2 class="section-title">Our Recent <span>Members & Donors</span></h2><p class="section-subtitle">Meet the people bringing time, care, and support to our foundation’s work.</p></div><div class="recent-activity-grid">${activityCard('members',members)}${activityCard('donors',donors)}</div></div></section>
 <section class="content-section" id="pub-videos"><div class="container"><h2 class="section-title">Latest Videos</h2><p class="section-subtitle">Watch our latest videos and activities</p><div class="content-grid">${[0,1].map((_,i)=>`<div class="content-card"><div class="youtube-wrapper reference-video-placeholder">${fa('youtube',true)}<span>${s.youtube?'Watch our community channel':'Foundation videos will appear here'}</span></div><div class="content-body"><div class="content-date">${fa('youtube',true)} YouTube</div><h3>${i?'Meet the people behind the purpose':'Stories of service and community'}</h3><p>${s.youtube?'Explore the foundation’s video updates.':'Add your YouTube channel in Website CMS to share approved videos.'}</p>${action(s.youtube?'Visit YouTube':'View channel setup','videos','content-btn','play')}</div></div>`).join('')}</div></div></section>
 <section class="latest-updates-section" id="pub-stories"><div class="latest-updates-container"><div class="latest-updates-header"><span class="latest-updates-label">${fa('bolt')} Latest Updates</span><h2 class="latest-updates-title">News, Videos & <span>Stories</span></h2><p class="latest-updates-subtitle">Discover community updates, shared experiences, and stories of service from our foundation.</p></div><div class="latest-updates-grid">${news.length?news.map((n,i)=>renderUpdate(n,i)+(i===0?`<article class="update-card"><div class="update-card-video reference-video-placeholder">${fa('youtube',true)}<span>${s.youtube?'Community video updates':'Foundation videos will appear here'}</span><div class="update-category video-category">${fa('youtube',true)} YouTube</div></div><div class="update-card-content"><div class="update-meta"><span>${fa('calendar-alt')} Foundation channel</span></div><h3 class="update-card-title">Stories of service and community</h3><p class="update-card-description">${s.youtube?'Watch the latest updates on the foundation’s video channel.':'The foundation’s YouTube channel is being kept blank for now.'}</p>${action(s.youtube?'Watch Video':'Channel details','videos','update-read-more','play')}</div></article>`:'')).join(''):'<p class="reference-empty">Foundation stories will appear here after publication.</p>'}</div><div class="latest-updates-footer">${action('View All Updates','news','view-all-updates','arrow-right')}</div></div></section>
 <section id="pub-documents" class="gallery"><div class="container"><h2 class="section-title">Our NGO Documents</h2><p class="section-subtitle">Explore foundation document previews and resources</p><div class="doc-grid" id="documentsGrid">${docs.map(([id,title,type,ico])=>`<div class="doc-card"><div class="doc-image-container" data-public-action="document" data-public-id="${id}" role="button" tabindex="0"><div class="pdf-icon-container">${fa(ico)}<span>Sample document preview</span></div><div class="doc-badge">${fa('file-alt')} Sample</div></div><div class="doc-body"><h3 class="doc-title">${title}</h3><div class="doc-meta"><span class="doc-type">${type}</span><span class="doc-date">${fa('info-circle')} Preview only</span></div></div><div class="doc-footer">${action('View Document','document','btn-view','eye',id)}${action('','document','btn-download','download',id)}</div></div>`).join('')}</div><div class="btn-wrapper">${action('View Full Documents','documents','btn btn-primary')}</div></div></section>
 <section id="pub-donate" class="donate-smile"><div class="container"><div class="donate-content"><div class="donate-text"><h2>Donate For Smile</h2><p>Your support can open doors to learning, wellbeing, and opportunity.</p></div>${action('Donate Now','donation','donate-btn-large','hand-holding-heart')}</div></div></section>
 <section id="pub-gallery" class="gallery"><div class="container"><h2 class="section-title">Our Gallery</h2><p class="section-subtitle">Moments of connection, community, and shared purpose</p><div class="gallery-grid">${projects.map(p=>`<div class="gallery-item"><a href="#" data-public-action="photo" data-public-id="${esc(p.id)}"><img src="${esc(image(p.image))}" alt="${esc(p.name)}" loading="lazy"></a><div class="gallery-overlay"><h4>${esc(p.name)}</h4></div></div>`).join('')}</div></div><div class="text-center" style="text-align:center;margin-top:23px">${action('View Full Gallery','gallery','btn btn-primary')}</div></section>
 <section id="pub-contact" class="contact"><div class="container"><h2 class="section-title">Contact Details</h2><div class="contact-grid"><div class="contact-info"><div class="contact-card">${fa('globe')}<h3>Website</h3><p>${validUrl(s.website)?`<a href="${esc(validUrl(s.website))}">${esc(new URL(s.website).hostname)}</a>`:'To be added'}</p></div><div class="contact-card">${fa('envelope')}<h3>Email</h3><p>${s.email?`<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`:'To be added'}</p></div><div class="contact-card">${fa('phone')}<h3>Phone</h3><p>${phone?`<a href="tel:+${phoneLink}">${esc(s.phone)}</a>`:'To be added'}</p></div><div class="contact-card">${fa('map-marker-alt')}<h3>Address</h3><p>${esc(s.address||'To be added')}</p></div></div><div class="map">${fa('map-marked-alt')}<span>${s.mapUrl?'View on Google Maps':esc(s.address||'Contact the foundation')}</span>${s.mapUrl?`<a class="quick-btn" href="${esc(validUrl(s.mapUrl))}" target="_blank" rel="noopener noreferrer">Open Google Maps</a>`:action('Send an enquiry','enquiry','quick-btn','envelope')}</div></div></div></section>
 </main>
 <footer><div class="container"><div class="footer-content"><div class="footer-col"><h3>${name}</h3><p>${esc(s.tagline)}</p><div class="social-links">${socialIcons(s,'')}</div></div><div class="footer-col"><h3>Quick Links</h3><ul class="footer-links">${[['Home','home'],['About Us','about'],['Ongoing initiatives','initiatives'],['Organization details','registration'],['Our Programs','programs'],['Organization Members','members'],['Gallery','gallery'],['Contact Us','contact'],['Auto Pay Status','autopay']].map(([l,a])=>`<li>${['home','about','initiatives','registration','programs','contact'].includes(a)?`<a href="#pub-${a}">${l}</a>`:action(l,a)}</li>`).join('')}</ul></div><div class="footer-col"><h3>Get Involved</h3><ul class="footer-links">${[['Donate Now','donation'],['Volunteer','volunteer'],['Partner With Us','partnerships'],['Crowd Funding','campaigns'],['Organize Events','events'],['Support a Project','projects'],['Download Receipt','document','receipt']].map(([l,a,id])=>`<li>${action(l,a,'','',id)}</li>`).join('')}</ul></div><div class="footer-col"><h3>More Resources</h3><ul class="footer-links">${[['ID Card Generate Now','document','id-card'],['Appointment Letter Generate Now','document','appointment'],['Certificate Generate Now','document','membership'],['Project Expenses','expenses'],['Internships','jobs'],['Beneficiaries','beneficiaries'],['Foundation Dashboard','dashboard']].map(([l,a,id])=>`<li>${action(l,a,'','',id)}</li>`).join('')}</ul></div></div><div class="footer-policy-links"><div class="policy-buttons">${action('Terms & Conditions','policy','policy-btn','file-contract','terms')}<span class="policy-divider">|</span>${action('Privacy Policy','policy','policy-btn','shield-alt','privacy')}${action('Refund Policy','policy','policy-btn','shield-alt','refund')}</div></div><div class="footer-bottom"><p>© ${new Date().getFullYear()} <a href="#pub-home" style="color:yellow;text-decoration:none">${name}</a> All rights reserved.</p><p class="reference-preview-label">Project budgets, sample records and impact figures in the workspace are illustrative.</p></div></div></footer>
 <nav class="mobile-bottom-nav" aria-label="Mobile quick navigation"><ul class="nav-items"><li class="nav-item"><a href="#pub-home" class="nav-link">${fa('home')}<span>Home</span></a></li><li class="nav-item"><a href="#" class="nav-link" data-public-action="campaigns">${fa('bullhorn')}<span>Campaigns</span></a></li><li class="nav-item"><button class="nav-link" data-public-action="menu">${fa('bars')}<span>More</span></button></li><li class="nav-item"><a href="#" class="nav-link" data-public-action="donation">${fa('hand-holding-heart')}<span>Donate</span></a></li><li class="nav-item"><a href="#" class="nav-link" data-public-action="login">${fa('sign-in-alt')}<span>Login</span></a></li></ul></nav>
 <div class="floating-contact-buttons">${whatsapp?`<a class="floating-btn whatsapp-btn" href="https://wa.me/${whatsLink}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">${fa('whatsapp',true)}</a>`:`<button class="floating-btn whatsapp-btn" data-public-action="whatsapp" aria-label="WhatsApp chat setup">${fa('whatsapp',true)}</button>`}<button class="floating-btn sms-btn" data-public-action="enquiry" aria-label="Send an enquiry">${fa('comment-sms')}</button></div>
 <dialog class="reference-dialog" id="pub-detail-dialog"><button class="reference-dialog-close" data-public-action="close-dialog" aria-label="Close details">${fa('times')}</button><div id="pub-detail-content" class="reference-dialog-content"></div></dialog>
 </div>`;
};
function activityCard(type,rows){const member=type==='members';return `<div class="activity-card"><div class="activity-card-header"><div class="activity-header-icon ${member?'member-icon':'donor-icon'}">${fa(member?'users':'heart')}</div><div class="activity-header-content"><h3>Recent ${member?'Members':'Donors'}</h3><p>${member?'Latest registered members':'Our latest generous supporters'}</p></div><div class="activity-count">${rows.length}</div></div><div class="activity-scroll-wrapper"><div class="activity-list activity-auto-scroll">${rows.map(r=>`<div class="activity-item"><div class="activity-avatar"><span>${esc((r.name||'S')[0])}</span></div><div class="activity-info"><h4>${esc(r.name)}</h4><p>${fa('calendar-alt')} ${member?'Joined ':''}${date(r.joined||r.date)}</p></div><div class="${member?'activity-status member-status':'donation-amount'}">${member?fa('check'):money(r.amount)}</div></div>`).join('')||'<div class="reference-empty">Your community will appear here.</div>'}</div></div><div class="activity-card-footer">${action(member?'View All Members':'Recent '+rows.length+' Donors',member?'members':'donors','activity-view-all','arrow-right')}</div></div>`}
function openDetail(title,body){const dialog=document.getElementById('pub-detail-dialog');dialog.classList.toggle('reference-auth-dialog',['Login to your foundation','Join SEVASETU FOUNDATION'].includes(title));document.getElementById('pub-detail-content').innerHTML=`<h2>${esc(title)}</h2>${body}`;dialog.showModal()}
window.bindPublicSite=function(){const root=document.querySelector('#public-root')||document.querySelector('.reference-site');if(!root||root.dataset.publicBound)return;root.dataset.publicBound='true';const dialog=root.querySelector('#pub-detail-dialog');
 if(hero){hero.destroy?.(true,true);hero=null;}if(window.Swiper)hero=new window.Swiper(root.querySelector('.heroSwiper'),{loop:true,autoplay:{delay:5000,disableOnInteraction:false},pagination:{el:root.querySelector('.swiper-pagination'),clickable:true},navigation:{nextEl:root.querySelector('.swiper-button-next'),prevEl:root.querySelector('.swiper-button-prev')},a11y:{enabled:true}});
 const closeMenu=()=>{root.querySelector('.mobile-menu-panel').classList.remove('active');root.querySelector('.mobile-menu-overlay').classList.remove('active');root.querySelector('.mobile-menu-btn').setAttribute('aria-expanded','false');};
 root.addEventListener('click',event=>{const control=event.target.closest('[data-public-action]');if(!control){const anchor=event.target.closest('a[href^="#pub-"]');if(anchor){closeMenu();if(anchor.getAttribute('href')==='#pub-home'){event.preventDefault();window.scrollTo({top:0,behavior:'smooth'});}}return}event.preventDefault();const act=control.dataset.publicAction,id=control.dataset.publicId;const close=()=>dialog.close();if(act!=='dropdown'&&act!=='mobile-dropdown'&&act!=='menu')closeMenu();
 if(act==='dropdown'){const item=control.parentElement;const on=!item.classList.contains('reference-dropdown-open');root.querySelectorAll('.nav-dropdown').forEach(d=>d.classList.remove('reference-dropdown-open'));item.classList.toggle('reference-dropdown-open',on);control.setAttribute('aria-expanded',String(on));}
 else if(act==='menu'){root.querySelector('.mobile-menu-panel').classList.add('active');root.querySelector('.mobile-menu-overlay').classList.add('active');control.setAttribute('aria-expanded','true');}
 else if(act==='close-menu')closeMenu();
 else if(act==='mobile-dropdown'){const menu=control.nextElementSibling;const on=menu.style.display!=='block';menu.style.display=on?'block':'none';control.setAttribute('aria-expanded',String(on));}
 else if(act==='close-dialog')close();
 else if(act==='dashboard'){close();window.navigate('dashboard');}
 else if(act==='login'){openDetail('Foundation workspace sign in',`<p>Administrators can sign in to the shared management workspace.</p><div class="reference-choice-grid">${action('Administrator sign in','dashboard','reference-choice','user-shield')}</div><p class="reference-config-note">Member accounts are not enabled yet.</p>`);}
 else if(act==='memberPortal'){close();window.navigate('memberPortal');}
 else if(act==='signup'){openDetail('Join SEVASETU FOUNDATION',`<p>Be part of a community that cares.</p><div class="reference-choice-grid">${action('Become a Member','member','reference-choice','user-plus')}${action('Join as Volunteer','volunteer','reference-choice','hands-helping')}${action('Make a donation','donation','reference-choice','heart')}</div>`);}
 else if(act==='volunteer'){close();window.navigate('opportunities');}
 else if(act==='partnerships'){close();window.navigate('partnerships');}
 else if(['member','enquiry'].includes(act)){close();window.openForm(act);}
 else if(act==='donation'){close();window.openDonation?.();}
 else if(act==='support-project'){close();window.openDonation?.({project:id});}
 else if(act==='event'){close();window.openForm('eventRegistration',{event:id});}
 else if(act==='projects'){close();window.navigate('impact');}
 else if(act==='project'){close();window.navigate('impact/'+id);}
 else if(act==='campaigns'){openDetail('Campaigns',campaignCards());}
 else if(act==='events'){openDetail('Programs & Events',programmesContent());}
 else if(act==='campaign-support'||act==='campaign-enquiry'){
   const campaign=state.campaigns.find(c=>c.id===id);
   if(!campaign)return;
   close();
   if(act==='campaign-support')window.openDonation({project:campaign.projectId,amount:campaign.suggestedAmount});
   else window.openForm('enquiry',{subject:campaign.name});
 }
 else if(act==='expenses'){openDetail('Project Expenses',`<p>Illustrative expense summary. Individual donor and vendor contact details are private.</p>${publicTable(['Project','Expenses recorded'],state.projects.map(p=>[esc(p.name),money(state.expenses.filter(e=>e.project===p.name).reduce((a,e)=>a+Number(e.amount||0),0))]))}`);}
 else if(act==='jobs'){openDetail('Jobs & Internships',`<div class="reference-empty">${fa('graduation-cap')}<h3>Make your skills matter.</h3><p>No confirmed job or internship openings are listed yet. You can enquire about future opportunities or join as a volunteer.</p>${action('Enquire about opportunities','enquiry','quick-btn','envelope')}</div>`);}
 else if(act==='beneficiaries'){openDetail('Community Beneficiaries',`<p>Illustrative reach across the foundation’s programs. Personal beneficiary records are private.</p>${publicTable(['Program','Focus area','Illustrative beneficiaries'],state.projects.map(p=>[esc(p.name),esc(p.category),p.beneficiaries == null ? 'Awaiting report' : Number(p.beneficiaries)]))}`);}
 else if(act==='members'||act==='management'){const list=act==='management'?state.staff:state.members;openDetail(act==='management'?'Management Body':'Organization Members',`<p>Community members who have chosen to appear in the directory.</p><div class="reference-detail-grid">${list.map(m=>`<div class="reference-detail-card"><div><div class="reference-avatar">${fa('user')}</div><h3>${esc(m.name)}</h3><p>${esc(m.role||m.department)}</p><span class="reference-config-note">${esc(m.department)}</span></div></div>`).join('')}</div>`);}
 else if(act==='donors'){openDetail('Recent Donors',`<p>Contributions shared with the supporters’ permission.</p>${publicTable(['Supporter','Project','Contribution','Date'],state.donations.map(d=>[esc(d.name),esc(d.project),money(d.amount),date(d.date)]))}`);}
 else if(act==='news'){openDetail('News & Community Stories',`<div class="reference-detail-grid">${state.news.map(n=>`<article class="reference-detail-card"><div><small>${date(n.date)}</small><h3>${esc(n.title)}</h3><p>${esc(short(n.body,160))}</p>${action('Read story','story','quick-btn','arrow-right',n.id)}</div></article>`).join('')||'<p class="reference-empty">New stories will be announced here.</p>'}</div>`);}
 else if(act==='story'){const n=state.news.find(n=>n.id===id);if(n)openDetail(n.title,`<p class="reference-config-note">${date(n.date)} · Sample story</p><p>${esc(n.body)}</p>`);}
 else if(act==='gallery'){openDetail('Our Gallery',`<div class="reference-gallery-grid">${state.projects.map(p=>`<a href="#" data-public-action="photo" data-public-id="${esc(p.id)}"><img src="${esc(image(p.image))}" alt="${esc(p.name)}"><span>${esc(p.name)}</span></a>`).join('')}</div><p class="reference-config-note">Foundation projects and programme materials.</p>`);}
 else if(act==='photo'){const p=state.projects.find(p=>p.id===id);if(p)openDetail(p.name,`<img class="reference-detail-image" src="${esc(image(p.image))}" alt="${esc(p.name)}"><p class="reference-config-note">Programme material from the foundation.</p>`);}
 else if(act==='document'){close();window.Seva?.generateDocument?.(id||'membership');}
 else if(act==='documents'){openDetail('Foundation Documents',`<p>Preview foundation documents and recognition templates.</p><div class="reference-choice-grid">${[['id-card','Member ID Card'],['membership','Membership Certificate'],['volunteer','Volunteer Certificate'],['appointment','Appointment Letter'],['receipt','Donation Receipt'],['tax-request','80G Certificate Request']].map(([type,title])=>action(title,'document','reference-choice','file-alt',type)).join('')}</div><p class="reference-config-note">All generated documents are samples. Tax-certificate requests are not approved exemption certificates.</p>`);}
 else if(act==='verify'){openDetail('Verify a foundation record',`<p>Enter a member, volunteer or staff ID issued by the foundation.</p><form id="reference-verify-form"><label>Record ID<input name="id" placeholder="SSF-M-2026-001" required maxlength="100"></label><button class="quick-btn" type="submit">Open verification</button></form><p class="reference-config-note">Only active records are verified. Contact the foundation if you need help.</p>`);document.getElementById('reference-verify-form').onsubmit=e=>{e.preventDefault();const v=new FormData(e.target).get('id').trim();close();window.navigate('verify/'+encodeURIComponent(v));};}
 else if(act==='autopay'){openDetail('Auto Pay Status',`<div class="reference-empty">${fa('credit-card')}<h3>One-time donations</h3><p>Choose an amount for a one-time contribution through Razorpay.</p>${action('Make a donation','donation','quick-btn','heart')}</div>`);}
 else if(act==='videos'||act==='social'){const url=validUrl(state.settings[act==='videos'?'youtube':id]);if(url){openDetail(act==='videos'?'Foundation YouTube channel':'Follow our community',`<p>Open the foundation’s configured account.</p><a class="quick-btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${act==='videos'?'Visit YouTube':'Open account'} ${fa('external-link-alt')}</a>`)}else openDetail(act==='videos'?'Latest Videos':'Stay Connected',`<p>The foundation’s ${act==='videos'?'YouTube channel':esc(id||'social account')} has not been added yet. You can reach the foundation through the contact section.</p>${action('Send an enquiry','enquiry','quick-btn','envelope')}`);}
 else if(act==='whatsapp'){openDetail('WhatsApp chat',`<p>The foundation’s WhatsApp number is being kept blank for now.</p>${action('Send an enquiry','enquiry','quick-btn','envelope')}`);}
 else if(act==='policy'){const text={terms:'Illustrative records and programme outcomes are marked as samples. Online contributions use Razorpay Checkout.',privacy:'Information submitted through this website is stored on the foundation server and can be reviewed by authorized administrators. Add the foundation’s retention, contact and data rights details before collecting live personal information.',refund:'For help with a donation or a refund request, send the foundation an enquiry with your Razorpay payment reference.'};openDetail(id==='privacy'?'Privacy Policy':id==='refund'?'Refund Policy':'Terms & Conditions',`<p>${text[id]||text.terms}</p>`);}
 });
 root.addEventListener('keydown',e=>{const c=e.target.closest('[data-public-action][role="button"]');if(c&&['Enter',' '].includes(e.key)){e.preventDefault();c.click()}});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 const dictionary={'Ongoing initiatives':'चल रही पहल','View food support poster':'भोजन सहायता का पोस्टर देखें','Explore CSR partnerships':'सीएसआर साझेदारी देखें','Organization details':'संस्था का विवरण','Brochures & appeals':'परिचय पत्र और अपील','Campaigns':'अभियान','More':'अधिक','Donate':'दान करें','Latest News':'ताज़ा समाचार','Home':'होम','Resource':'संसाधन','Resources':'संसाधन','Projects':'परियोजनाएं','Campaign':'अभियान','Programs & Events':'कार्यक्रम और आयोजन','Expenses':'व्यय','Job & Internships':'नौकरी और इंटर्नशिप','Beneficiaries':'लाभार्थी','Members':'सदस्य','Gallery':'गैलरी','Contact & Docs':'संपर्क और दस्तावेज़','Login':'लॉगिन','Sign Up':'सदस्य बनें','Donate Now':'दान करें','Quick Links':'त्वरित लिंक','Generate ID Card':'पहचान पत्र बनाएं','Appointment Letter':'नियुक्ति पत्र','Generate Certificate':'प्रमाणपत्र बनाएं','Generate Now':'अभी बनाएं','Donate For Smile':'खुशियों के लिए दान','Our Mission':'हमारा मिशन','Management Body':'प्रबंधन समिति','Our Dedicated Team Members':'हमारी समर्पित टीम','All Management Body':'सभी प्रबंधन सदस्य','Organization Program & Event':'संस्था के कार्यक्रम और आयोजन','Recent Activity':'हाल की गतिविधियां','Recent Members':'नए सदस्य','Recent Donors':'नए दानदाता','Latest Videos':'नवीनतम वीडियो','Latest Updates':'नवीनतम समाचार','Our NGO Documents':'संस्था के दस्तावेज़','View Document':'दस्तावेज़ देखें','View Full Documents':'सभी दस्तावेज़ देखें','Our Gallery':'हमारी गैलरी','View Full Gallery':'पूरी गैलरी देखें','Contact Details':'संपर्क विवरण','Website':'वेबसाइट','Email':'ईमेल','Phone':'फ़ोन','Address':'पता','To be added':'बाद में जोड़ा जाएगा','Get Involved':'सहयोग करें','More Resources':'अन्य संसाधन','Terms & Conditions':'नियम और शर्तें','Privacy Policy':'गोपनीयता नीति','Refund Policy':'धनवापसी नीति','Member Login':'सदस्य लॉगिन','Admin / Staff Login':'प्रशासक / कर्मचारी लॉगिन','Become a Member':'सदस्य बनें','Join as Volunteer':'स्वयंसेवक बनें','Make a donation':'दान करें','Our Programs':'हमारे कार्यक्रम','About Us':'हमारे बारे में','Contact Us':'संपर्क करें'};const originals=new WeakMap();function translateLabels(hi){const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while(node=walk.nextNode()){if(['SCRIPT','STYLE','SELECT','OPTION'].includes(node.parentElement?.tagName))continue;let original=originals.get(node);if(original===undefined){original=node.nodeValue;originals.set(node,original)}const key=original.trim();if(dictionary[key])node.nodeValue=hi?original.replace(key,dictionary[key]):original;}root.lang=hi?'hi':'en';}
 root.querySelector('#reference-language')?.addEventListener('change',e=>{const hi=e.target.value==='hi';translateLabels(hi);const language=hi?'hi':'en';root.querySelectorAll('[data-hero-title]').forEach(el=>el.textContent=slides[el.dataset.heroTitle][language][0]);root.querySelectorAll('[data-hero-copy]').forEach(el=>el.textContent=slides[el.dataset.heroCopy][language][1]);window.Seva?.toast?.(hi?'मुख्य संदेश हिन्दी में दिखाए गए हैं।':'Main messages are now shown in English.');});
};
})();
