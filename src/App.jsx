import { ArrowRight, Cloud, Globe2, Server, ShieldCheck, Zap, Menu } from 'lucide-react';

const services = [
  { icon: Globe2, title: 'Domain Registration', text: 'Find and manage the domain name that gives your brand a home online.' },
  { icon: Server, title: 'Web Hosting', text: 'A dependable foundation for websites, business pages and online projects.' },
  { icon: Cloud, title: 'Cloud & VPS', text: 'Flexible virtual server solutions designed to grow with your workload.' },
];

function App() {
  return (
    <main>
      <header className="nav wrap">
        <a className="brand" href="#" aria-label="H.A.R. CLOUD home"><span className="brand-mark"><Cloud size={22}/></span><span>H.A.R.<b>CLOUD</b></span></a>
        <nav><a href="#services">Services</a><a href="#about">About</a><a href="#contact">Contact</a></nav>
        <a className="nav-cta" href="#contact">Get started <ArrowRight size={16}/></a>
        <button className="menu" aria-label="Open menu"><Menu/></button>
      </header>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span/> YOUR DIGITAL FOUNDATION</div>
          <h1>Powering your<br/><em>digital world.</em></h1>
          <p className="lead">Domains, web hosting and cloud infrastructure — brought together to help your ideas move forward.</p>
          <div className="hero-actions"><a className="primary" href="#services">Explore services <ArrowRight size={17}/></a><a className="secondary" href="#about">Discover H.A.R. CLOUD</a></div>
          <div className="trust"><ShieldCheck size={17}/> Built around clarity, reliability and customer support.</div>
        </div>
        <div className="visual" aria-label="Cloud infrastructure illustration">
          <div className="orb orb-one"/><div className="orb orb-two"/>
          <div className="cloud-card"><div className="cloud-icon"><Cloud size={42}/></div><div className="status"><span/> Infrastructure workspace</div><div className="server-lines"><i/><i/><i/></div><div className="visual-foot"><span>H.A.R. CLOUD</span><Zap size={16}/></div></div>
          <div className="float-tag tag-top"><Globe2 size={16}/> Domains</div><div className="float-tag tag-bottom"><Server size={16}/> Cloud servers</div>
        </div>
      </section>

      <section className="services-section" id="services"><div className="wrap">
        <div className="section-head"><div><div className="eyebrow">WHAT WE’RE BUILDING</div><h2>Everything starts<br/>with a strong foundation.</h2></div><p>One platform for the essential services behind your online presence.</p></div>
        <div className="service-grid">{services.map(({icon: Icon,title,text})=><article className="service-card" key={title}><div className="service-icon"><Icon size={23}/></div><h3>{title}</h3><p>{text}</p><span className="card-arrow"><ArrowRight size={18}/></span></article>)}</div>
      </div></section>

      <section className="about wrap" id="about"><div className="about-mark"><Cloud size={34}/></div><div><div className="eyebrow">A DISTINCT COMPANY</div><h2>Focused on your<br/>next digital step.</h2><p>H.A.R. CLOUD is an independent cloud services initiative. It operates separately from H.A.R. Technologies, with its own platform, customer experience and infrastructure.</p></div></section>

      <footer id="contact"><div className="wrap footer-inner"><a className="brand" href="#"><span className="brand-mark"><Cloud size={22}/></span><span>H.A.R.<b>CLOUD</b></span></a><p>Powering Your Digital World.</p><span className="copyright">© {new Date().getFullYear()} H.A.R. CLOUD</span></div></footer>
    </main>
  );
}

export default App;