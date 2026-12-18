import { useEffect, useState } from 'react';
import { ArrowRight, Cloud, Globe2, Server, ShieldCheck, Zap, Menu, LogIn, LogOut, LayoutDashboard, LifeBuoy, Plus, X, CircleHelp, LockKeyhole, UserRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase, supabaseReady } from './lib/supabase.js';

const services = [
  { icon: Globe2, title: 'Domain Registration', text: 'Find and manage the domain name that gives your brand a home online.' },
  { icon: Server, title: 'Web Hosting', text: 'A dependable foundation for websites, business pages and online projects.' },
  { icon: Cloud, title: 'Cloud & VPS', text: 'Flexible virtual server solutions designed to grow with your workload.' },
];

function Brand() {
  return <a className="brand" href="#" aria-label="H.A.R. CLOUD home"><span className="brand-mark"><Cloud size={22}/></span><span>H.A.R.<b>CLOUD</b></span></a>;
}

function AuthPanel({ onClose }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function resendConfirmation() {
    setBusy(true); setMessage(''); setError('');
    try {
      if (!supabaseReady) throw new Error('Supabase is not configured.');
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: window.location.origin }
      });
      if (error) throw error;
      setMessage('A new confirmation email has been requested. Check your inbox and spam folder.');
    } catch (err) {
      setError(err.message || 'Could not resend the confirmation email. Please try again later.');
    } finally {
      setBusy(false);
    }
  }

  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage(''); setError('');
    try {
      if (!supabaseReady) throw new Error('Supabase is not configured yet. Add the project URL and publishable key to your deployment environment.');
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
        if (error) throw error;
        setMessage(data.session ? 'Your account is ready. You can open your dashboard.' : 'Account created. Check your email to confirm your address, then sign in.');
      } else if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onClose();
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
        if (error) throw error;
        setMessage('If an account exists for this address, a password reset email has been sent.');
      }
    } catch (err) { setError(err.message || 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  }

  return <div className="modal-backdrop" role="presentation" onMouseDown={e => { if(e.target === e.currentTarget) onClose(); }}>
    <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button className="modal-close" onClick={onClose} aria-label="Close"><X size={20}/></button>
      <div className="service-icon"><LockKeyhole size={22}/></div>
      <div className="eyebrow">CUSTOMER PORTAL</div>
      <h2 id="auth-title">{mode === 'signup' ? 'Create your account' : mode === 'reset' ? 'Reset your password' : 'Welcome back'}</h2>
      <p className="muted">{mode === 'signup' ? 'Create an account to manage your services and support requests.' : 'Secure access to your H.A.R. CLOUD customer area.'}</p>
      <form onSubmit={submit} className="auth-form">
        {mode === 'signup' && <label>Full name<input value={name} onChange={e=>setName(e.target.value)} required autoComplete="name" placeholder="Your name"/></label>}
        <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com"/></label>
        {mode !== 'reset' && <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} autoComplete={mode==='signup'?'new-password':'current-password'} placeholder="At least 8 characters"/></label>}
        {error && <div className="notice error"><AlertCircle size={16}/>{error}</div>}
        {message && <div className="notice success"><CheckCircle2 size={16}/>{message}</div>}
        {mode === 'signin' && /email not confirmed/i.test(error) && <button type="button" className="secondary" disabled={busy} onClick={resendConfirmation}>Resend confirmation email</button>}
        <button className="primary full" disabled={busy}>{busy ? 'Please wait…' : mode==='signup'?'Create account':mode==='reset'?'Send reset email':'Sign in'} <ArrowRight size={16}/></button>
      </form>
      <div className="auth-links">
        {mode==='signin' ? <><button onClick={()=>{setMode('signup');setError('');setMessage('')}}>Create an account</button><button onClick={()=>{setMode('reset');setError('');setMessage('')}}>Forgot password?</button></> : <button onClick={()=>{setMode('signin');setError('');setMessage('')}}>Back to sign in</button>}
      </div>
    </section>
  </div>;
}

function Dashboard({ session, onSignOut }) {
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

  async function load() {
    setLoading(true);
    const uid = session.user.id;
    const [p,o,s,t] = await Promise.all([
      supabase.from('profiles').select('full_name,phone,role').eq('id',uid).maybeSingle(),
      supabase.from('orders').select('id,status,total_minor,currency,created_at').eq('customer_id',uid).order('created_at',{ascending:false}).limit(10),
      supabase.from('hosting_services').select('id,service_name,status,domain_name,renews_at').eq('customer_id',uid).order('created_at',{ascending:false}).limit(10),
      supabase.from('support_tickets').select('id,subject,category,priority,status,created_at').eq('customer_id',uid).order('created_at',{ascending:false}).limit(10)
    ]);
    setProfile(p.data); setOrders(o.data||[]); setServicesList(s.data||[]); setTickets(t.data||[]);
    const errors = [p.error,o.error,s.error,t.error].filter(Boolean);
    if(errors.length) setFeedback(errors[0].message);
    setLoading(false);
  }
  useEffect(()=>{ load(); },[session.user.id]);

  async function createTicket(e) {
    e.preventDefault(); setFeedback('');
    const { data, error } = await supabase.from('support_tickets').insert({
      customer_id:session.user.id, subject, category
    }).select('id').single();
    if(error){setFeedback(error.message);return;}
    const { error: messageError } = await supabase.from('support_ticket_messages').insert({
      ticket_id:data.id, sender_id:session.user.id, message:ticketMessage
    });
    if(messageError) setFeedback('Ticket opened, but your message could not be attached: '+messageError.message);
    else setFeedback('Support ticket created successfully.');
    setSubject('');setTicketMessage('');setShowTicket(false);load();
  }

  const tabs = [{id:'overview',label:'Overview',icon:LayoutDashboard},{id:'services',label:'My services',icon:Server},{id:'tickets',label:'Support',icon:LifeBuoy}];
  return <div className="portal">
    <aside className="portal-side"><Brand/><div className="portal-label">CUSTOMER AREA</div>{tabs.map(({id,label,icon:Icon})=><button key={id} className={activeTab===id?'side-link active':'side-link'} onClick={()=>setActiveTab(id)}><Icon size={17}/>{label}</button>)}<div className="side-bottom"><div className="user-chip"><UserRound size={17}/><span>{profile?.full_name||session.user.email}</span></div><button className="side-link" onClick={onSignOut}><LogOut size={17}/>Sign out</button></div></aside>
    <section className="portal-main">
      <header className="portal-top"><div><div className="eyebrow">H.A.R. CLOUD / CUSTOMER PORTAL</div><h1>{tabs.find(t=>t.id===activeTab)?.label}</h1></div><div className="account-email">{session.user.email}</div></header>
      {feedback && <div className="notice success"><CheckCircle2 size={16}/>{feedback}</div>}
      {loading ? <div className="loading">Loading your account…</div> : <>
        {activeTab==='overview' && <><div className="welcome-card"><div><div className="eyebrow">YOUR ACCOUNT</div><h2>Welcome{profile?.full_name ? ', '+profile.full_name.split(' ')[0] : ''}.</h2><p>Manage your services and get help from the H.A.R. CLOUD team.</p></div><div className="welcome-cloud"><Cloud size={48}/></div></div><div className="stats-grid"><div className="stat-card"><span>Orders</span><b>{orders.length}</b><small>Recent orders</small></div><div className="stat-card"><span>Services</span><b>{servicesList.length}</b><small>Hosting services</small></div><div className="stat-card"><span>Support tickets</span><b>{tickets.length}</b><small>Recent requests</small></div></div><div className="panel"><div className="panel-head"><h3>Recent orders</h3><button onClick={()=>setActiveTab('services')}>View services <ArrowRight size={15}/></button></div>{orders.length ? <DataRows rows={orders} type="orders"/> : <Empty text="No orders yet. Available plans and checkout will appear here once provider pricing and payment processing are connected."/>}</div></>}
        {activeTab==='services' && <div className="panel"><div className="panel-head"><h3>Your hosting services</h3></div>{servicesList.length ? <DataRows rows={servicesList} type="services"/> : <Empty text="You do not have any hosting services yet. H.A.R. CLOUD provisioning will be enabled after hosting-provider integration."/>}</div>}
        {activeTab==='tickets' && <div className="panel"><div className="panel-head"><h3>Support requests</h3><button className="primary small" onClick={()=>setShowTicket(true)}><Plus size={15}/> New ticket</button></div>{tickets.length ? <DataRows rows={tickets} type="tickets"/> : <Empty text="No support requests yet. Open a ticket if you need assistance."/>}</div>}
      </>}
      <div className="portal-foot">H.A.R. CLOUD · Powering Your Digital World.</div>
    </section>
    {showTicket && <div className="modal-backdrop"><section className="auth-modal ticket-modal"><button className="modal-close" onClick={()=>setShowTicket(false)}><X size={20}/></button><div className="eyebrow">CUSTOMER SUPPORT</div><h2>Open a support ticket</h2><form className="auth-form" onSubmit={createTicket}><label>Subject<input value={subject} onChange={e=>setSubject(e.target.value)} required maxLength={140}/></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="general">General</option><option value="domains">Domains</option><option value="hosting">Web hosting</option><option value="billing">Billing</option><option value="technical">Technical support</option></select></label><label>How can we help?<textarea value={ticketMessage} onChange={e=>setTicketMessage(e.target.value)} required rows={5}/></label><button className="primary full">Submit ticket <ArrowRight size={16}/></button></form></section></div>}
  </div>;
}

function DataRows({rows,type}) {
  return <div className="data-rows">{rows.map(row=><div className="data-row" key={row.id}><div><b>{type==='orders'?'Order '+row.id.slice(0,8):type==='services'?row.service_name:row.subject}</b><small>{new Date(row.created_at).toLocaleDateString()} {type==='services'&&row.domain_name?'· '+row.domain_name:''}</small></div><span className={'status-pill '+(row.status==='active'||row.status==='paid'||row.status==='resolved'?'good':'')}>{row.status.replaceAll('_',' ')}</span>{type==='orders'&&<strong>{(row.total_minor/100).toLocaleString(undefined,{style:'currency',currency:row.currency||'PKR'})}</strong>}</div>)}</div>;
}
function Empty({text}) { return <div className="empty"><CircleHelp size={24}/><p>{text}</p></div>; }

function App() {
  const [session, setSession] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [configError, setConfigError] = useState('');
  useEffect(()=>{
    if(!supabaseReady){setAuthChecked(true);setConfigError('Customer login is ready in the code, but deployment still needs the Supabase environment variables.');return;}
    supabase.auth.getSession().then(({data})=>{setSession(data.session);setAuthChecked(true);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));
    return ()=>subscription.unsubscribe();
  },[]);
  async function signOut(){await supabase.auth.signOut();setSession(null);}
  if(session) return <Dashboard session={session} onSignOut={signOut}/>;
  return <main>
    <header className="nav wrap"><Brand/><nav><a href="#services">Services</a><a href="#about">About</a><a href="#contact">Contact</a></nav><button className="nav-cta" onClick={()=>setAuthOpen(true)}><LogIn size={16}/> Customer login</button><button className="menu" aria-label="Customer login" onClick={()=>setAuthOpen(true)}><Menu/></button></header>
    <section className="hero wrap"><div className="hero-copy"><div className="eyebrow"><span/> YOUR DIGITAL FOUNDATION</div><h1>Powering your<br/><em>digital world.</em></h1><p className="lead">Domains, web hosting and cloud infrastructure — brought together to help your ideas move forward.</p><div className="hero-actions"><a className="primary" href="#services">Explore services <ArrowRight size={17}/></a><button className="secondary" onClick={()=>setAuthOpen(true)}>Create your account</button></div><div className="trust"><ShieldCheck size={17}/> Built around clarity, reliability and customer support.</div>{configError&&<div className="config-note"><AlertCircle size={15}/>{configError}</div>}</div><div className="visual"><div className="orb orb-one"/><div className="orb orb-two"/><div className="cloud-card"><div className="cloud-icon"><Cloud size={42}/></div><div className="status"><span/> Infrastructure workspace</div><div className="server-lines"><i/><i/><i/></div><div className="visual-foot"><span>H.A.R. CLOUD</span><Zap size={16}/></div></div><div className="float-tag tag-top"><Globe2 size={16}/> Domains</div><div className="float-tag tag-bottom"><Server size={16}/> Cloud servers</div></div></section>
    <section className="services-section" id="services"><div className="wrap"><div className="section-head"><div><div className="eyebrow">WHAT WE’RE BUILDING</div><h2>Everything starts<br/>with a strong foundation.</h2></div><p>One platform for the essential services behind your online presence.</p></div><div className="service-grid">{services.map(({icon:Icon,title,text})=><article className="service-card" key={title}><div className="service-icon"><Icon size={23}/></div><h3>{title}</h3><p>{text}</p><span className="card-arrow"><ArrowRight size={18}/></span></article>)}</div></div></section>
    <section className="about wrap" id="about"><div className="about-mark"><Cloud size={34}/></div><div><div className="eyebrow">A DISTINCT COMPANY</div><h2>Focused on your<br/>next digital step.</h2><p>H.A.R. CLOUD is an independent cloud services initiative. It operates separately from H.A.R. Technologies, with its own platform, customer experience and infrastructure.</p></div></section>
    <footer id="contact"><div className="wrap footer-inner"><Brand/><p>Powering Your Digital World.</p><span className="copyright">© {new Date().getFullYear()} H.A.R. CLOUD</span></div></footer>
    {authOpen&&<AuthPanel onClose={()=>setAuthOpen(false)}/>}
  </main>;
}
export default App;