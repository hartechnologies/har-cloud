import { useEffect, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, Cloud, Globe2, Server, ShieldCheck, Zap, Menu, LogIn,
  LogOut, LayoutDashboard, LifeBuoy, Plus, X, CircleHelp, LockKeyhole, UserRound,
  CheckCircle2, AlertCircle, Database, Gauge, Code2, Cpu, Mail, Sparkles,
  ChevronDown, BookOpen, Layers3, Headphones, Network, Activity, HardDrive,
  BadgeCheck, Rocket, TerminalSquare, ExternalLink
} from 'lucide-react';
import { supabase, supabaseReady } from './lib/supabase.js';

const SITE_URL = 'https://har-cloud.vercel.app';

const services = [
  { icon: Globe2, number: '01', title: 'Domains', text: 'Establish your brand online with a domain that is easy to discover, manage and renew. Explore registration, DNS management and domain transfers in one streamlined experience.', tags: ['Registration', 'DNS', 'Transfers'] },
  { icon: Server, number: '02', title: 'Web hosting', text: 'Publish your business website, portfolio or online store with a hosting foundation designed for clarity, performance and room to grow.', tags: ['Websites', 'Email-ready', 'SSL'] },
  { icon: Cloud, number: '03', title: 'Cloud & VPS', text: 'Build and scale applications on flexible virtual server infrastructure, with the control and resources your projects require.', tags: ['Virtual servers', 'Scaling', 'Control'] },
];

const capabilities = [
  { icon: LayoutDashboard, title: 'A unified customer workspace', text: 'Manage your account, review services and orders, and keep support conversations organised from one secure workspace.' },
  { icon: ShieldCheck, title: 'Security built into the experience', text: 'Account protection, role-based permissions and carefully considered security controls support a safer customer experience.' },
  { icon: Activity, title: 'Clarity across your services', text: 'See your service portfolio, review current statuses and identify the next action with confidence.' },
  { icon: Headphones, title: 'Support with a human touch', text: 'A dedicated support workspace helps keep requests, updates and customer conversations clear and traceable.' },
  { icon: Network, title: 'Infrastructure that works together', text: 'A flexible platform architecture designed to integrate domain, hosting and server providers as partnerships are established.' },
  { icon: Gauge, title: 'A foundation for what comes next', text: 'A modular platform that can evolve alongside the service catalogue, provider integrations and operational capabilities.' },
];

const articles = [
  { category: 'DOMAIN GUIDE', title: 'Choosing a domain name that can grow with your brand', read: '5 MIN READ', theme: 'domain-art', icon: Globe2, summary: 'A considered domain name strengthens brand recognition and gives your business a clear, memorable address online.', points: ['Keep it easy to say and spell.', 'Choose a name that leaves room for your business to grow.', 'Check spelling, brand conflicts and renewal terms before registering.'] },
  { category: 'HOSTING BASICS', title: 'What should you look for in a web hosting plan?', read: '6 MIN READ', theme: 'hosting-art', icon: Server, summary: 'Compare the essentials of a hosting plan—from resources and backups to support—before choosing a package.', points: ['Compare storage, bandwidth and resource limits.', 'Check backups, SSL, support and migration options.', 'Choose a plan based on your actual website needs.'] },
  { category: 'CLOUD EXPLAINED', title: 'Shared hosting, VPS and cloud servers explained', read: '7 MIN READ', theme: 'cloud-art', icon: Cpu, summary: 'Understand how shared hosting, virtual private servers and cloud infrastructure differ, and which model may suit your project.', points: ['Shared hosting is a simple starting point for many sites.', 'A VPS provides a more isolated environment and greater control.', 'Cloud infrastructure can offer flexible scaling when configured well.'] },
];

const faqs = [
  { q: 'What is H.A.R. CLOUD?', a: 'H.A.R. CLOUD is an independent cloud-services platform being built around domain services, web hosting, cloud/VPS solutions and a customer workspace. It operates separately from H.A.R. Technologies.' },
  { q: 'Can I register a domain or buy hosting today?', a: 'The website and customer-account foundation are online. Live domain registration, hosting activation and VPS provisioning are not enabled until the relevant providers, commercial terms and integrations have been connected and tested.' },
  { q: 'Can I create a customer account?', a: 'Yes. You can create an account using your email address. If email confirmation is enabled, open the confirmation link on the H.A.R. CLOUD website—not a localhost address.' },
  { q: 'How do I get help?', a: 'Sign in to the customer portal and use the Support area to open a ticket. Support ticket access is available to authenticated customers.' },
];

function Brand() {
  return <a className="brand" href="#top" aria-label="H.A.R. CLOUD home"><span className="brand-mark"><Cloud size={21}/></span><span>H.A.R.<b>CLOUD</b></span></a>;
}

function AuthPanel({ onClose, initialMode = 'signin' }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function resendConfirmation() {
    setBusy(true); setMessage(''); setError('');
    try {
      if (!supabaseReady) throw new Error('Customer authentication is not configured.');
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail) throw new Error('Enter your email address to continue.');
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: normalizedEmail,
        options: { emailRedirectTo: SITE_URL }
      });
      if (error) throw error;
      setMessage('A new confirmation email has been requested. Open the link on this H.A.R. CLOUD website. Check your inbox and spam folder.');
    } catch (err) {
      setError(err.message || 'Could not resend the confirmation email. Please try again later.');
    } finally { setBusy(false); }
  }

  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage(''); setError('');
    try {
      if (!supabaseReady) throw new Error('Customer authentication is not configured. Please contact support.');
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail) throw new Error('Enter a valid email address.');
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail, password,
          options: { data: { full_name: name.trim() }, emailRedirectTo: SITE_URL }
        });
        if (error) throw error;
        setMessage(data.session ? 'Your account is ready. You can open your customer workspace.' : 'Account created. Check your email, then open the confirmation link on har-cloud.vercel.app.');
      } else if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
        if (error) throw error;
        onClose();
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, { redirectTo: SITE_URL });
        if (error) throw error;
        setMessage('If an account exists for this address, a password reset email has been sent. Open it on the H.A.R. CLOUD website.');
      }
    } catch (err) { setError(err.message || 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  }

  return <div className="modal-backdrop" role="presentation" onMouseDown={e => { if(e.target === e.currentTarget) onClose(); }}>
    <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button className="modal-close" onClick={onClose} aria-label="Close"><X size={20}/></button>
      <div className="service-icon"><LockKeyhole size={22}/></div>
      <div className="eyebrow">CUSTOMER WORKSPACE</div>
      <h2 id="auth-title">{mode === 'signup' ? 'Create a customer account' : mode === 'reset' ? 'Reset your password' : 'Welcome back'}</h2>
      <p className="muted">{mode === 'signup' ? 'One secure place for your H.A.R. CLOUD services and support.' : 'Secure access to your H.A.R. CLOUD customer area.'}</p>
      <form onSubmit={submit} className="auth-form">
        {mode === 'signup' && <label>Full name<input value={name} onChange={e=>setName(e.target.value)} required autoComplete="name" placeholder="Your name"/></label>}
        <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com"/></label>
        {mode !== 'reset' && <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} autoComplete={mode==='signup'?'new-password':'current-password'} placeholder="At least 8 characters"/></label>}
        {error && <div className="notice error"><AlertCircle size={16}/>{error}</div>}
        {message && <div className="notice success"><CheckCircle2 size={16}/>{message}</div>}
        {mode === 'signin' && /email not confirmed/i.test(error) && <button type="button" className="secondary resend-link" disabled={busy} onClick={resendConfirmation}>Resend confirmation email</button>}
        <button className="primary full" disabled={busy}>{busy ? 'Please wait…' : mode==='signup'?'Create account':mode==='reset'?'Send reset email':'Sign in'} <ArrowRight size={16}/></button>
      </form>
      <div className="auth-links">
        {mode==='signin' ? <><button onClick={()=>{setMode('signup');setError('');setMessage('')}}>Create an account</button><button onClick={()=>{setMode('reset');setError('');setMessage('')}}>Forgot password?</button></> : <button onClick={()=>{setMode('signin');setError('');setMessage('')}}>Back to sign in</button>}
      </div>
      <p className="auth-redirect-note">Email links return to the H.A.R. CLOUD production website.</p>
    </section>
  </div>;
}

function Dashboard({ session, onSignOut, selectedPlan = null }) {
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [servicesList, setServicesList] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showTicket, setShowTicket] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('general');
  const [ticketMessage, setTicketMessage] = useState('');
  const [feedback, setFeedback] = useState('');
  const [enquiries, setEnquiries] = useState([]);
  const [showEnquiry, setShowEnquiry] = useState(Boolean(selectedPlan));
  const [enquiryCategory, setEnquiryCategory] = useState(selectedPlan?.category || 'Websites');
  const [enquiryPlan, setEnquiryPlan] = useState(selectedPlan?.plan || 'General enquiry');
  const [enquiryDetails, setEnquiryDetails] = useState(selectedPlan?.details || '');
  const [enquiryContact, setEnquiryContact] = useState('');
  const [enquiryBusy, setEnquiryBusy] = useState(false);
  const [ownerBusy, setOwnerBusy] = useState(false);

  async function load() {
    setLoading(true);
    const uid = session.user.id;
    const { data: p, error: profileError } = await supabase.from('profiles').select('full_name,phone,role').eq('id',uid).maybeSingle();
    const staff = p?.role === 'admin' || p?.role === 'support';
    const enquiryQuery = supabase.from('service_enquiries').select('id,customer_id,service_category,plan_name,project_details,preferred_contact,customer_email,status,internal_notes,quote_message,quote_amount_minor,quote_currency,quoted_at,created_at').order('created_at',{ascending:false}).limit(staff ? 100 : 10);
    if (!staff) enquiryQuery.eq('customer_id',uid);
    const [o,s,t,enq] = await Promise.all([
      supabase.from('orders').select('id,status,total_minor,currency,created_at').eq('customer_id',uid).order('created_at',{ascending:false}).limit(10),
      supabase.from('hosting_services').select('id,service_name,status,domain_name,renews_at').eq('customer_id',uid).order('created_at',{ascending:false}).limit(10),
      supabase.from('support_tickets').select('id,subject,category,priority,status,created_at').eq('customer_id',uid).order('created_at',{ascending:false}).limit(10),
      enquiryQuery
    ]);
    setProfile(p); setOrders(o.data||[]); setServicesList(s.data||[]); setTickets(t.data||[]); setEnquiries(enq.data||[]);
    const errors = [profileError,o.error,s.error,t.error,enq.error].filter(Boolean);
    if(errors.length) setFeedback(errors[0].message);
    setLoading(false);
  }
  useEffect(()=>{ load(); },[session.user.id]);

  async function activateOwnerAccess() {
    setOwnerBusy(true); setFeedback('');
    const { data, error } = await supabase.functions.invoke('claim-owner-admin', { body: {} });
    setOwnerBusy(false);
    if (error || data?.error) { setFeedback(data?.error || error.message || 'Owner access could not be activated.'); return; }
    setFeedback('Owner access activated. Your staff workspace is ready.');
    await load();
  }

  async function saveQuote(id, e) {
    e.preventDefault();
    const form = e.currentTarget;
    const amountValue = form.elements.namedItem('amount').value.trim();
    const message = form.elements.namedItem('quote_message').value.trim();
    const currency = form.elements.namedItem('currency').value;
    if (!message) { setFeedback('Add a quote message before saving.'); return; }
    const amount = amountValue === '' ? null : Math.round(Number(amountValue) * 100);
    if (amountValue !== '' && (!Number.isFinite(amount) || amount < 0)) { setFeedback('Enter a valid quote amount.'); return; }
    await updateEnquiry(id, { quote_message: message, quote_amount_minor: amount, quote_currency: currency, quoted_at: new Date().toISOString(), status: 'quoted' });
  }

  async function updateEnquiry(id, patch) {
    setFeedback('');
    const { error } = await supabase.from('service_enquiries').update(patch).eq('id',id);
    if (error) { setFeedback(error.message); return; }
    setFeedback('Enquiry updated.');
    load();
  }

  async function createEnquiry(e) {
    e.preventDefault(); setEnquiryBusy(true); setFeedback('');
    const { error } = await supabase.from('service_enquiries').insert({
      customer_id: session.user.id,
      customer_email: session.user.email,
      service_category: enquiryCategory,
      plan_name: enquiryPlan,
      project_details: enquiryDetails,
      preferred_contact: enquiryContact || null
    });
    setEnquiryBusy(false);
    if(error){setFeedback(error.message);return;}
    setFeedback('Your plan enquiry has been sent successfully.');
    setEnquiryDetails(''); setEnquiryContact(''); setShowEnquiry(false); setActiveTab('enquiries'); load();
  }

  async function createTicket(e) {
    e.preventDefault(); setFeedback('');
    const { data, error } = await supabase.from('support_tickets').insert({ customer_id:session.user.id, subject, category }).select('id').single();
    if(error){setFeedback(error.message);return;}
    const { error: messageError } = await supabase.from('support_ticket_messages').insert({ ticket_id:data.id, sender_id:session.user.id, message:ticketMessage });
    if(messageError) setFeedback('Ticket opened, but your message could not be attached: '+messageError.message);
    else setFeedback('Support ticket created successfully.');
    setSubject('');setTicketMessage('');setShowTicket(false);load();
  }

  const isStaff = profile?.role === 'admin' || profile?.role === 'support';
  const tabs = [{id:'overview',label:'Overview',icon:LayoutDashboard},{id:'services',label:'Services',icon:Server},{id:'tickets',label:'Support',icon:LifeBuoy},{id:'enquiries',label:'Service enquiries',icon:BookOpen},...(isStaff?[{id:'admin',label:'Enquiry desk',icon:ShieldCheck}]:[])];
  return <div className="portal">
    <aside className="portal-side"><Brand/><div className="portal-label">{isStaff ? 'STAFF WORKSPACE' : 'CUSTOMER AREA'}</div>{tabs.map(({id,label,icon:Icon})=><button key={id} className={activeTab===id?'side-link active':'side-link'} onClick={()=>setActiveTab(id)}><Icon size={17}/>{label}</button>)}<div className="side-bottom"><div className="user-chip"><UserRound size={17}/><span>{profile?.full_name||session.user.email}</span></div><button className="side-link" onClick={onSignOut}><LogOut size={17}/>Sign out</button></div></aside>
    <section className="portal-main">
      <header className="portal-top"><div><div className="eyebrow">CUSTOMER ACCOUNT</div><h1>{tabs.find(t=>t.id===activeTab)?.label}</h1></div><div className="account-email">{session.user.email}</div></header>
      {feedback && <div className={/could not|invalid|not authorised|confirm/i.test(feedback)?'notice error':'notice success'}><CheckCircle2 size={16}/>{feedback}</div>}
      {session.user.email?.toLowerCase()==='tqtechnologies7@gmail.com' && profile?.role!=='admin' && <div className="owner-activation"><div><b>Owner account verification</b><p>Confirm your signed-in, email-verified owner account to activate the H.A.R. CLOUD staff workspace.</p></div><button className="primary small" disabled={ownerBusy} onClick={activateOwnerAccess}>{ownerBusy?'Activating…':'Activate owner access'} <ArrowRight size={15}/></button></div>}
      {loading ? <div className="loading">Loading your account information…</div> : <>
        {activeTab==='overview' && <><div className="welcome-card"><div><div className="eyebrow">ACCOUNT SUMMARY</div><h2>Welcome{profile?.full_name ? ', '+profile.full_name.split(' ')[0] : ''}.</h2><p>Review your account, manage your services and contact the H.A.R. CLOUD support team.</p></div><div className="welcome-cloud"><Cloud size={48}/></div></div><div className="stats-grid"><div className="stat-card"><span>Orders</span><b>{orders.length}</b><small>Order history</small></div><div className="stat-card"><span>Services</span><b>{servicesList.length}</b><small>Hosting services</small></div><div className="stat-card"><span>Support requests</span><b>{tickets.length}</b><small>Recent requests</small></div></div><div className="panel"><div className="panel-head"><h3>Order history</h3><button onClick={()=>setActiveTab('services')}>View services <ArrowRight size={15}/></button></div>{orders.length ? <DataRows rows={orders} type="orders"/> : <Empty text="No orders have been placed yet. Once an order is confirmed, its details and current status will appear here."/>}</div></>}
        {activeTab==='services' && <div className="panel"><div className="panel-head"><h3>Your hosting services</h3></div>{servicesList.length ? <DataRows rows={servicesList} type="services"/> : <Empty text="There are no hosting services linked to your account yet. Once a service is activated, its details and status will appear here."/>}</div>}
        {activeTab==='admin' && isStaff && <div className="panel admin-enquiry-panel"><div className="panel-head"><div><h3>Incoming service enquiries</h3><p>Review customer requests and update their progress.</p></div><button onClick={load}><Activity size={15}/> Refresh</button></div>{enquiries.length ? <div className="admin-enquiry-list">{enquiries.map(row=><article className="admin-enquiry" key={row.id}><div className="admin-enquiry-top"><div><span className="eyebrow">{row.service_category} · {row.plan_name}</span><h3>Request {row.id.slice(0,8)}</h3><small>Customer {row.customer_email || row.customer_id.slice(0,8)} · {new Date(row.created_at).toLocaleString()}</small></div><select aria-label="Enquiry status" value={row.status} onChange={e=>updateEnquiry(row.id,{status:e.target.value})}><option value="new">New</option><option value="reviewing">Reviewing</option><option value="quoted">Quoted</option><option value="closed">Closed</option></select></div><p className="admin-enquiry-details">{row.project_details}</p>{row.preferred_contact&&<p className="admin-contact"><b>Preferred contact:</b> {row.preferred_contact}</p>}<form className="admin-quote-form" onSubmit={e=>saveQuote(row.id,e)}><b>Prepare customer quote</b><div className="admin-quote-fields"><label>Amount (optional)<input name="amount" type="number" min="0" step="0.01" defaultValue={row.quote_amount_minor==null?"":(row.quote_amount_minor/100).toFixed(2)} placeholder="e.g. 15000"/></label><label>Currency<select name="currency" defaultValue={row.quote_currency||"PKR"}><option value="PKR">PKR</option><option value="USD">USD</option><option value="GBP">GBP</option><option value="EUR">EUR</option></select></label></div><label>Quote details<textarea name="quote_message" rows={3} required defaultValue={row.quote_message||""} placeholder="Describe what is included, delivery assumptions and next steps…"/></label><button className="primary small" type="submit">Publish quote to customer portal <ArrowRight size={14}/></button></form><label className="admin-note-label">Internal notes<textarea defaultValue={row.internal_notes||''} rows={2} placeholder="Private notes for the H.A.R. CLOUD team…" onBlur={e=>{if(e.target.value!==(row.internal_notes||''))updateEnquiry(row.id,{internal_notes:e.target.value})}}/></label></article>)}</div>:<Empty text="No customer enquiries have arrived yet."/>}</div>}
      {activeTab==='enquiries' && <div className="panel"><div className="panel-head"><h3>Your plan enquiries</h3><button className="primary small" onClick={()=>setShowEnquiry(true)}><Plus size={15}/> New enquiry</button></div>{enquiries.length ? <div className="data-rows">{enquiries.map(row=><div className="data-row" key={row.id}><div><b>{row.plan_name} · {row.service_category}</b><small>{new Date(row.created_at).toLocaleDateString()}</small>{row.quote_message&&<div className="customer-quote"><b>Quote from H.A.R. CLOUD</b>{row.quote_amount_minor!=null&&<strong>{row.quote_currency||"PKR"} {(row.quote_amount_minor/100).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}</strong>}<p>{row.quote_message}</p></div>}</div><span className="status-pill">{row.status}</span></div>)}</div> : <Empty text="No plan enquiries yet. Send a request and our team can review your requirements."/>}</div>}
      {activeTab==='tickets' && <div className="panel"><div className="panel-head"><h3>Support requests</h3><button className="primary small" onClick={()=>setShowTicket(true)}><Plus size={15}/> New ticket</button></div>{tickets.length ? <DataRows rows={tickets} type="tickets"/> : <Empty text="No support requests yet. Open a ticket if you need assistance."/>}</div>}
      </>}
      <div className="portal-foot">H.A.R. CLOUD · Infrastructure for your next idea.</div>
    </section>
    {showEnquiry && <div className="modal-backdrop"><section className="auth-modal ticket-modal"><button className="modal-close" onClick={()=>setShowEnquiry(false)}><X size={20}/></button><div className="eyebrow">H.A.R. CLOUD / PLAN ENQUIRY</div><h2>Tell us what you need.</h2><p className="muted">This sends a request to your customer account. It does not charge you or activate a service.</p><form className="auth-form" onSubmit={createEnquiry}><label>Service category<select value={enquiryCategory} onChange={e=>setEnquiryCategory(e.target.value)}>{['Website setup','Online store','Domain assistance','Hosting setup','Cloud & VPS guidance','Business email','Security review','Websites','Ecommerce','Domains','AI tools','VPS hosting','Security'].map(v=><option key={v}>{v}</option>)}</select></label><label>Plan<select value={enquiryPlan} onChange={e=>setEnquiryPlan(e.target.value)}>{['Launch Setup','Business Presence','Commerce Planning','Managed Setup','Domain registration enquiry','Website setup consultation','Online store consultation','Domain assistance consultation','Hosting setup consultation','Cloud & VPS guidance consultation','Business email consultation','Security review consultation','General enquiry','Starter','Business','Cloud Pro'].map(v=><option key={v}>{v}</option>)}</select></label><label>What are you looking to build?<textarea value={enquiryDetails} onChange={e=>setEnquiryDetails(e.target.value)} required minLength={10} maxLength={3000} rows={4} placeholder="Tell us about your website, domain or server requirements…"/></label><label>Preferred contact (optional)<input value={enquiryContact} onChange={e=>setEnquiryContact(e.target.value)} placeholder="Phone or WhatsApp"/></label><button className="primary full" disabled={enquiryBusy}>{enquiryBusy?'Sending…':'Send enquiry'} <ArrowRight size={16}/></button></form></section></div>}
    {showTicket && <div className="modal-backdrop"><section className="auth-modal ticket-modal"><button className="modal-close" onClick={()=>setShowTicket(false)}><X size={20}/></button><div className="eyebrow">CUSTOMER SUPPORT</div><h2>Open a support ticket</h2><form className="auth-form" onSubmit={createTicket}><label>Subject<input value={subject} onChange={e=>setSubject(e.target.value)} required maxLength={140}/></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="general">General</option><option value="domains">Domains</option><option value="hosting">Web hosting</option><option value="billing">Billing</option><option value="technical">Technical support</option></select></label><label>How can we help?<textarea value={ticketMessage} onChange={e=>setTicketMessage(e.target.value)} required rows={5}/></label><button className="primary full">Submit ticket <ArrowRight size={16}/></button></form></section></div>}
  </div>;
}

function DataRows({rows,type}) {
  return <div className="data-rows">{rows.map(row=><div className="data-row" key={row.id}><div><b>{type==='orders'?'Order '+row.id.slice(0,8):type==='services'?row.service_name:row.subject}</b><small>{new Date(row.created_at).toLocaleDateString()} {type==='services'&&row.domain_name?'· '+row.domain_name:''}</small></div><span className={'status-pill '+(row.status==='active'||row.status==='paid'||row.status==='resolved'?'good':'')}>{row.status.replaceAll('_',' ')}</span>{type==='orders'&&<strong>{(row.total_minor/100).toLocaleString(undefined,{style:'currency',currency:row.currency||'PKR'})}</strong>}</div>)}</div>;
}
function Empty({text}) { return <div className="empty"><CircleHelp size={24}/><p>{text}</p></div>; }

function ArticleCard({article,onOpen}) {
  const Icon=article.icon;
  return <button className="article-card" onClick={()=>onOpen(article)}><div className={'article-art '+article.theme}><div className="art-grid"/><div className="art-orbit"/><div className="art-icon"><Icon size={34}/></div><span className="art-label">H.A.R. CLOUD / FIELD NOTES</span></div><div className="article-copy"><span className="article-category">{article.category} · {article.read}</span><h3>{article.title}</h3><span className="article-more">Read the guide <ArrowUpRight size={15}/></span></div></button>;
}

function App() {
  const [session, setSession] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signin');
  const [activeArticle, setActiveArticle] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [openMega, setOpenMega] = useState('');
  const [pricingCategory, setPricingCategory] = useState('Websites');
  const [domainQuery, setDomainQuery] = useState('');
  const [domainMessage, setDomainMessage] = useState('');
  const [pendingPlan, setPendingPlan] = useState(null);

  function handleDomainSearch(e) {
    e.preventDefault();
    const raw = domainQuery.trim().toLowerCase().replace(/^www\./, '').replace(/\/$/, '');
    const domainPattern = /^[a-z0-9.-]+$/;
    if (!raw || !domainPattern.test(raw)) {
      setDomainMessage('Enter a complete domain name, such as yourbrand.com.');
      return;
    }
    setPendingPlan({
      category: 'Domains',
      plan: 'Domain registration enquiry',
      details: 'I would like to enquire about registering or transferring the domain: ' + raw + '. Please confirm availability, total price, renewal price and registration terms.'
    });
    setDomainMessage('Availability has not been checked. Sign in or create an account to send a domain enquiry.');
    openAuth('signup');
  }

  useEffect(()=>{
    if(!supabaseReady) return;
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));
    return ()=>subscription.unsubscribe();
  },[]);

  function openAuth(mode='signin') { setAuthMode(mode); setAuthOpen(true); setMobileMenu(false); }
  async function signOut(){await supabase.auth.signOut();setSession(null);}
  if(session) return <Dashboard session={session} onSignOut={signOut} selectedPlan={pendingPlan}/>;

  return <main id="top" className="site-shell">
    <div className="announcement"><span className="announcement-dot"/> THE DIGITAL FOUNDATION FOR WHAT'S NEXT <a href="#platform">Explore the platform <ArrowUpRight size={13}/></a></div>
    <header className="nav wrap">
      <Brand/>
      <nav className={mobileMenu?'nav-links open':'nav-links'}>
        <button className={openMega==='products'?'nav-item active':'nav-item'} onMouseEnter={()=>setOpenMega('products')} onClick={()=>setOpenMega(openMega==='products'?'':'products')}>Hosting <ChevronDown size={13}/></button>
        <a href="#services" onMouseEnter={()=>setOpenMega('')} onClick={()=>{setMobileMenu(false);setOpenMega('')}}>Domains</a>
        <a href="#platform" onMouseEnter={()=>setOpenMega('')} onClick={()=>{setMobileMenu(false);setOpenMega('')}}>Cloud</a>
        <a href="#pricing" onMouseEnter={()=>setOpenMega('')} onClick={()=>{setMobileMenu(false);setOpenMega('')}}>Pricing</a>
        <button className={openMega==='resources'?'nav-item active':'nav-item'} onMouseEnter={()=>setOpenMega('resources')} onClick={()=>setOpenMega(openMega==='resources'?'':'resources')}>Resources <ChevronDown size={13}/></button>
      </nav>
      <div className="nav-actions"><button className="nav-login" onClick={()=>openAuth('signin')}>Log in <ArrowRight size={14}/></button><button className="nav-signup" onClick={()=>openAuth('signup')}>Sign up</button></div>
      <button className="menu" aria-label="Toggle navigation" onClick={()=>setMobileMenu(v=>!v)}>{mobileMenu?<X/>:<Menu/>}</button>
      {openMega && <div className="mega-menu" onMouseLeave={()=>setOpenMega('')}><div className="mega-side"><b>EXPLORE H.A.R. CLOUD</b><span>The services and guidance to establish your online presence.</span><a href="#pricing" onClick={()=>setOpenMega('')}>See all plans <ArrowUpRight size={14}/></a></div><div className="mega-columns">
        {(openMega==='products'?[ [['Web hosting','Fast, reliable website hosting'],['Cloud hosting','Scalable cloud environments']], [['Domains','Find a name for your brand'],['VPS hosting','Virtual private servers']], [['Business email','Professional email for your domain'],['SSL & security','Protect your website']] ]:openMega==='solutions'?[ [['For small business','Get your business online'],['For creators','Launch a portfolio or project']], [['For developers','Flexible tools and infrastructure'],['For ecommerce','Build an online store']], [['For agencies','Manage multiple client websites'],['For growing teams','Scale your digital operations']] ]:[ [['Knowledge base','Helpful guides and explainers'],['Blog & insights','Learn about domains and hosting']], [['Help center','Find answers and support'],['System status','Service updates and notices']], [['Getting started','Set up your online presence'],['Contact our support team','Get help with your account']] ]).map((col,i)=><div key={i}>{col.map(([title,description])=><a href={title==='Blog & insights'?'#insights':title==='System status'?'#footer':title==='Contact our support team'?'#footer':'#services'} key={title} onClick={()=>setOpenMega('')}><b>{title}</b><small>{description}</small></a>)}</div>)}
      </div><div className="mega-feature"><Sparkles size={20}/><b>A clearer way to get online</b><p>Discover the services that can help turn your online plans into a working presence.</p><a href="#pricing" onClick={()=>setOpenMega('')}>Explore plans <ArrowRight size={13}/></a></div></div>}
    </header>

    <section className="pitch-hero">
      <div className="hero-backdrop"><div className="hero-glow glow-a"/><div className="hero-glow glow-b"/><div className="hero-noise"/>
        <div className="ghost-card ghost-one"><span>DOMAIN CONTROL</span><Globe2 size={26}/><b>yourbrand.com</b><i>DNS · RENEWALS · SECURITY</i></div>
        <div className="ghost-card ghost-two"><span>SERVER STATUS</span><Activity size={27}/><b>Cloud infrastructure</b><i>MONITORING · CONTROL</i></div>
        <div className="ghost-card ghost-three"><span>WEBSITE BUILDER</span><Layers3 size={28}/><b>Build your online presence</b><i>CREATE · PUBLISH · GROW</i></div>
        <div className="ghost-card ghost-four"><span>CUSTOMER WORKSPACE</span><LayoutDashboard size={28}/><b>Your services in one place</b><i>ACCOUNT · SUPPORT · ORDERS</i></div>
      </div>
      <div className="hero-domain-wrap">
        <form className="domain-search" onSubmit={handleDomainSearch}>
          <Globe2 size={21}/><input value={domainQuery} onChange={e=>{setDomainQuery(e.target.value);setDomainMessage('')}} placeholder="Search for your ideal domain name" aria-label="Domain name"/>
          <span className="domain-suffix">.com&nbsp; .net&nbsp; .org</span><button>Search <ArrowRight size={16}/></button>
        </form>
        {domainMessage&&<div className="domain-message">{domainMessage}</div>}
        <div className="domain-note">Find a domain that gives your brand a memorable place online.</div>
      </div>
      <div className="hero-content">
        <div className="hero-kicker"><Sparkles size={14}/> DOMAINS · HOSTING · CLOUD</div>
        <h1>Bring your business<br/><em>online with confidence.</em></h1>
        <p>Build your online presence with domain services, website hosting and cloud solutions—supported by a customer workspace that brings the essentials together.</p>
        <div className="hero-actions"><a className="hero-primary" href="#pricing">Explore plans <ArrowRight size={16}/></a><button className="hero-secondary" onClick={()=>openAuth('signup')}>Create a customer account <ArrowUpRight size={16}/></button></div>
        <div className="hero-trust"><span><ShieldCheck size={14}/> Transparent plan details</span><span><Headphones size={14}/> Dedicated customer support</span><span><LockKeyhole size={14}/> A secure customer workspace</span></div>
      </div>
      <div className="hero-gallery"><div className="gallery-card gallery-photo"><div className="gallery-img img-one"/><span>YOUR BRAND, ONLINE</span></div><div className="gallery-card gallery-builder"><div className="builder-window"><div className="builder-toolbar"><i/><i/><i/><b>WEBSITE PREVIEW</b></div><div className="builder-screen"><div className="builder-title">Make your vision visible.</div><div className="builder-products"><i/><i/><i/></div></div></div></div><div className="gallery-card gallery-domain"><Globe2 size={24}/><b>Find your domain.</b><small>Make it memorable.</small></div><div className="gallery-card gallery-vps"><Server size={24}/><b>Infrastructure that scales.</b><small>Room to grow.</small></div></div>
      <div className="hero-bottom-note"><span>H.A.R. CLOUD / POWERING YOUR DIGITAL WORLD</span><a href="#pricing">EXPLORE PLANS ↓</a></div>
    </section>
    <section className="intro-strip"><div className="wrap intro-inner"><div className="intro-mark"><Cloud size={22}/></div><p><b>A considered foundation for digital growth.</b> Begin with what you need today, with room to expand tomorrow.</p><a href="#platform">Explore the platform <ArrowRight size={15}/></a></div></section>

    <section className="pricing-hero" id="pricing"><div className="wrap"><span className="section-index light">H.A.R. CLOUD / SERVICES</span><h2>Start with what you need.</h2><p className="pricing-intro">A practical route to getting online—without requiring H.A.R. CLOUD to own data centres or purchase infrastructure upfront.</p><div className="pricing-promises"><span><ShieldCheck size={14}/> No online checkout</span><span><Headphones size={14}/> Personal project review</span><span><LockKeyhole size={14}/> Clear written quotation</span></div><div className="pricing-categories">{['Website setup','Online store','Domain assistance','Hosting setup','Cloud & VPS guidance','Business email','Security review'].map(cat=><button className={pricingCategory===cat?'selected':''} onClick={()=>setPricingCategory(cat)} key={cat}>{cat}</button>)}</div></div></section>
    <section className="pricing-content"><div className="wrap">
      <div className="pricing-heading"><div><span className="section-index">SERVICE PACKAGES</span><h2>Choose a starting point.</h2><p>Tell us what you are building. We will review your requirements and provide a written scope and quotation before any work or third-party purchase begins.</p></div><span className="launch-label">NO UPFRONT PLATFORM COST</span></div>
      <div className="offer-strip"><div><span className="offer-tag">LAUNCH APPROACH</span><b>Start lean. Build only what you need.</b><p>H.A.R. CLOUD can help configure services in accounts you own. Third-party domains, hosting and paid software remain your choice and are purchased directly by you.</p></div><span className="offer-code">CUSTOMER-OWNED ACCOUNTS</span></div>
      <div className="billing-note">No payment is collected through this website. Enquiries are free to submit and do not create an order, reserve a domain, purchase a subscription or activate hosting. Any paid third-party service requires your approval and is paid directly to its provider.</div>
      {pricingCategory === 'Website setup' || pricingCategory === 'Websites' ? <div className="plan-grid plan-grid-four zero-budget-packages">
        {[
          {name:'Launch Setup',tag:'START HERE',desc:'A focused starting point for a new personal or business website.',items:['Project and page-structure discussion','Responsive website setup','Basic content placement','Deployment to an account you own','Handover notes and walkthrough'],detail:'I am interested in the Launch Setup package. Please review my website requirements and send a written scope, timeline and quotation.'},
          {name:'Business Presence',tag:'POPULAR REQUEST',desc:'A more complete website foundation for an established business.',items:['Everything in Launch Setup','Additional service or product pages','Contact and enquiry form setup','Basic search and sharing metadata','Content and launch-readiness review'],detail:'I am interested in the Business Presence package. Please review my business website requirements and send a written scope, timeline and quotation.'},
          {name:'Commerce Planning',tag:'ONLINE SALES',desc:'Plan a product catalogue and customer journey for an online store.',items:['Store requirements consultation','Product and category structure','Checkout-provider options review','Customer journey and policy pages','Implementation scope and handover plan'],detail:'I am interested in the Commerce Planning package. Please review my online store requirements and send a written scope, timeline and quotation.'},
          {name:'Managed Setup',tag:'ONGOING ASSISTANCE',desc:'A guided setup for customers who want help coordinating their digital services.',items:['Domain and hosting requirements review','Setup coordination in customer-owned accounts','Email and DNS configuration guidance','Launch checklist and testing','Optional ongoing support scope'],detail:'I am interested in the Managed Setup package. Please review my requirements and send a written scope, timeline and quotation.'}
        ].map((plan,i)=><article className={i===1?'plan-card featured':'plan-card'} key={plan.name}><div className="plan-badge">{plan.tag}</div><h3>{plan.name}</h3><p>{plan.desc}</p><div className="plan-price package-price">Request a quote</div><small className="plan-period">Scope and price confirmed before work begins</small><button className={i===1?'plan-button purple':'plan-button'} onClick={()=>{setPendingPlan({category:'Website setup',plan:plan.name,details:plan.detail});openAuth('signup')}}>Discuss this package <ArrowRight size={15}/></button><div className="plan-features">{plan.items.map(item=><span key={item}><CheckCircle2 size={15}/>{item}</span>)}</div></article>)}
      </div> : <div className="category-enquiry-state"><div className="category-state-icon"><Globe2 size={27}/></div><span className="section-index">SERVICE CONSULTATION</span><h3>{pricingCategory}</h3><p>Tell us what you need. We will review the requirements, explain suitable free and paid provider options, and send a written quotation. No domain, hosting plan or third-party subscription is purchased without your approval.</p><button className="plan-button purple" onClick={()=>{setPendingPlan({category:pricingCategory,plan:pricingCategory+' consultation',details:'Please review my '+pricingCategory+' requirements. Explain the no-cost options, any third-party costs, renewal terms, setup steps and service limitations. Do not purchase anything without my written approval.'});openAuth('signup')}}>Request a consultation <ArrowRight size={16}/></button><small>Submitting an enquiry is free. It is not a purchase or service activation.</small></div>}
      <div className="compare-heading"><span className="section-index">OUR LAUNCH BENEFITS</span><h2>Clear advice before commitment.</h2><p>We will explain what can be done at no additional platform cost and identify any external charges before you decide.</p></div>
      <div className="offer-grid"><article><span>01 / TRANSPARENCY</span><h3>Written scope first</h3><p>Receive a clear description of the requested work, exclusions, estimated delivery and quotation before approving a project.</p></article><article><span>02 / CUSTOMER CONTROL</span><h3>Your accounts stay yours</h3><p>Where possible, domains, hosting and software are set up in accounts you control, rather than hidden behind an H.A.R. CLOUD-owned account.</p></article><article><span>03 / NO SURPRISE PURCHASES</span><h3>Approval before costs</h3><p>Any provider fee, renewal, paid add-on or other third-party charge is disclosed and requires your approval before purchase.</p></article></div>
      <p className="pricing-disclaimer">H.A.R. CLOUD is launching as a digital-services and hosting-management platform. We do not currently claim to sell or provision live domain registrations, web-hosting accounts or VPS instances directly. Service availability, delivery scope, provider charges, taxes and timelines are confirmed individually in writing. Free-tier products may have usage limits, change their terms or require a payment method; we will not describe them as unlimited or guaranteed free.</p>
    </div></section>
    <section className="section services-section" id="services"><div className="wrap"><div className="section-top"><div><span className="section-index">01 — OUR SOLUTIONS</span><h2>A stronger foundation<br/><em>for your online presence.</em></h2></div><p>Discover the essential services behind your online presence, with options designed to support your next stage.</p></div><div className="service-grid">{services.map(({icon:Icon,...svc})=><article className="service-card" key={svc.number}><div className="service-card-top"><span>{svc.number} / SERVICE</span><div className="service-icon"><Icon size={24}/></div></div><h3>{svc.title}</h3><p>{svc.text}</p><div className="service-tags">{svc.tags.map(tag=><span key={tag}>{tag}</span>)}</div><a href="#pricing">Explore plans <ArrowUpRight size={15}/></a></article>)}</div></div></section>

    <section className="platform-section" id="platform"><div className="wrap platform-layout"><div className="platform-copy"><span className="section-index light">02 — YOUR CUSTOMER WORKSPACE</span><h2>Your services.<br/><em>One clear workspace.</em></h2><p>Manage the services behind your online presence with greater clarity. Your customer workspace brings account details, orders, services and support together.</p><button className="light-cta" onClick={()=>openAuth('signup')}>Open your customer workspace <ArrowRight size={17}/></button><div className="platform-mini"><span><CheckCircle2 size={15}/> Customer account</span><span><CheckCircle2 size={15}/> Service overview</span><span><CheckCircle2 size={15}/> Support requests</span></div></div><div className="dashboard-visual"><div className="dash-window"><div className="dash-bar"><span/><span/><span/><b>H.A.R. CLOUD / WORKSPACE</b></div><div className="dash-body"><aside><div className="dash-logo"><Cloud size={17}/></div><i/><i/><i/><i/></aside><div className="dash-content"><div className="dash-welcome"><small>YOUR DIGITAL FOUNDATION</small><b>Your services, clearly organised.</b><span>Review your account and services from one workspace.</span></div><div className="dash-metrics"><div><small>ACCOUNT</small><b><UserRound size={15}/> Profile</b></div><div><small>SERVICES</small><b><Server size={15}/> Overview</b></div><div><small>SUPPORT</small><b><LifeBuoy size={15}/> Help desk</b></div></div><div className="dash-chart"><div><b>Account activity</b><small>WORKSPACE PREVIEW</small></div><div className="chart-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div></div></div></div><div className="dash-float float-secure"><ShieldCheck size={16}/> Secure account access</div><div className="dash-float float-cloud"><Cloud size={17}/> Customer workspace</div></div></div></section>

    <section className="section capability-section"><div className="wrap"><div className="section-top"><div><span className="section-index">03 — PLATFORM PRINCIPLES</span><h2>Designed with purpose.<br/><em>Built for progress.</em></h2></div><p>Your digital platform should be easy to navigate from the start and capable of supporting more advanced needs over time.</p></div><div className="capability-grid">{capabilities.map(({icon:Icon,title,text},i)=><article className="capability" key={title}><div className="capability-icon"><Icon size={21}/></div><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>

    <section className="insights-section" id="insights"><div className="wrap"><div className="section-top"><div><span className="section-index">04 — FIELD NOTES</span><h2>Make informed choices.<br/><em>Move forward confidently.</em></h2></div><p>Explore practical guidance to help you make informed decisions about domains, hosting and cloud infrastructure.</p></div><div className="article-grid">{articles.map(article=><ArticleCard key={article.title} article={article} onOpen={setActiveArticle}/>)}</div></div></section>

    <section className="about-section" id="about"><div className="wrap about-layout"><div className="about-emblem"><Cloud size={52}/><span>H.A.R.</span></div><div><span className="section-index light">05 — ABOUT H.A.R. CLOUD</span><h2>A dedicated platform<br/>with <em>a clear purpose.</em></h2><p>H.A.R. CLOUD is an independent digital-infrastructure venture with a dedicated platform, customer experience and service roadmap. It operates separately from H.A.R. Technologies.</p><div className="about-points"><span><CheckCircle2 size={16}/> Separate platform</span><span><CheckCircle2 size={16}/> Dedicated customer experience</span><span><CheckCircle2 size={16}/> A foundation for what comes next responsibly</span></div></div></div></section>

    <section className="section faq-section" id="faq"><div className="wrap faq-layout"><div><span className="section-index">06 — FREQUENTLY ASKED QUESTIONS</span><h2>The details<br/><em>worth knowing.</em></h2><p>Need further assistance? Sign in to your customer workspace and submit a support request to our team.</p><button className="faq-cta" onClick={()=>openAuth('signin')}>Customer support <ArrowRight size={16}/></button></div><div className="faq-list">{faqs.map((faq,i)=><div className={openFaq===i?'faq-item open':'faq-item'} key={faq.q}><button onClick={()=>setOpenFaq(openFaq===i?-1:i)}><span>{faq.q}</span><ChevronDown size={19}/></button>{openFaq===i&&<p>{faq.a}</p>}</div>)}</div></div></section>

    <section className="closing-cta"><div className="closing-glow"/><div className="wrap closing-content"><span className="hero-kicker"><Sparkles size={14}/> YOUR DIGITAL NEXT STEP</span><h2>Build what’s next<br/><em>with confidence.</em></h2><p>Create a considered digital foundation with H.A.R. CLOUD.</p><button onClick={()=>openAuth('signup')}>Create a customer account <ArrowRight size={17}/></button></div></section>

    <footer className="site-footer"><div className="wrap footer-main"><div><Brand/><p>Infrastructure for your next idea.</p></div><div className="footer-links"><div><b>PLATFORM</b><a href="#services">Services</a><a href="#platform">Customer workspace</a><a href="#insights">Insights and guides</a></div><div><b>COMPANY</b><a href="#about">About H.A.R. CLOUD</a><a href="#faq">FAQs</a><button onClick={()=>openAuth('signin')}>Customer sign in</button></div><div><b>ACCOUNT</b><button onClick={()=>openAuth('signup')}>Create account</button><button onClick={()=>openAuth('signin')}>Customer support</button></div></div></div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} H.A.R. CLOUD. All rights reserved.</span><span>INDEPENDENT PLATFORM · POWERING YOUR DIGITAL WORLD</span></div></footer>

    {authOpen&&<AuthPanel key={authMode} onClose={()=>setAuthOpen(false)} initialMode={authMode}/>}
    {activeArticle&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setActiveArticle(null)}}><section className="article-modal"><button className="modal-close" onClick={()=>setActiveArticle(null)} aria-label="Close article"><X size={20}/></button><span className="section-index">{activeArticle.category} · {activeArticle.read}</span><h2>{activeArticle.title}</h2><p>{activeArticle.summary}</p><h3>Keep in mind</h3><ul>{activeArticle.points.map(p=><li key={p}>{p}</li>)}</ul><button className="primary" onClick={()=>setActiveArticle(null)}>Back to field notes <ArrowRight size={16}/></button></section></div>}
  </main>;
}
export default App;
