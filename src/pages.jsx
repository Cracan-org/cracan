import React from 'react';
import {ArrowUpRight, ArrowRight, Check, LifeBuoy, HandHeart, Clock, FileText, Scale, Globe, MessagesSquare, ShieldAlert, Users, Trash2, RefreshCw, Printer, Calendar, MapPin, Flag} from 'lucide-react';
import {guidelines, eventTypes} from './content';

export function Link({to, go, className, children, ...rest}) {
  const external = /^(https?:|mailto:)/.test(to);
  return <a className={className} href={to}
    target={to.startsWith('http') ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}
    onClick={external ? undefined : e => {
      e.preventDefault();
      const [path, hash] = to.split('#');
      go(path || '/');
      if (hash) setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 0);
    }} {...rest}>{children}</a>;
}

function ResourceList({items, label}) {
  return <ul className="link-list" aria-label={label}>{items.map(([title, desc, url]) =>
    <li key={url}><a href={url} target="_blank" rel="noreferrer"><span>{title}</span><ArrowUpRight size={17}/></a><p>{desc}</p></li>)}</ul>;
}

export function Home({brand, go, Art}) {
  return <>
    <section className="hero wrap">
      <div className="hero-copy">
        <p className="eyebrow"><span className="dot"/>{brand.eyebrow}</p>
        <h1>{brand.title[0]} <br/><em>{brand.title[1]}</em></h1>
        <p className="lead">{brand.description}</p>
        <div className="hero-actions">
          <Link className="button" to="/help" go={go}>My rights were violated <ArrowRight size={18}/></Link>
          <Link className="button outline" to="/volunteer" go={go}>I want to help <HandHeart size={18}/></Link>
        </div>
        <p className="launch-label"><span className="dot"/>{brand.label}</p>
      </div>
      <Art/>
    </section>

    <section className="wrap doors" aria-label="Start here">
      <article className="door">
        <LifeBuoy size={30}/>
        <p className="eyebrow">If it happened to you</p>
        <h2>Get help</h2>
        <ul>
          <li><Check size={16}/> What to do in the first days</li>
          <li><Check size={16}/> Deadlines you can’t afford to miss</li>
          <li><Check size={16}/> Where to report it and who can help</li>
        </ul>
        <Link className="button" to="/help" go={go}>Start the guide <ArrowRight size={17}/></Link>
        <Link className="text-button" to="/es/ayuda" go={go} hrefLang="es" lang="es">Guía en español <ArrowRight size={16}/></Link>
      </article>
      <article className="door dark">
        <HandHeart size={30}/>
        <p className="eyebrow">If you want to help</p>
        <h2>Give help</h2>
        <ul>
          <li><Check size={16}/> Volunteer your skills or your time</li>
          <li><Check size={16}/> Show up at city meetings and in court</li>
          <li><Check size={16}/> <Link to="/chapters" go={go}>Start a chapter where you live</Link></li>
        </ul>
        <Link className="button light" to="/volunteer" go={go}>Volunteer <ArrowRight size={17}/></Link>
      </article>
    </section>

    <section id="about" className="about wrap">
      <div className="section-heading"><p className="eyebrow">01 / Why CRACAN</p><h2>{brand.heading}</h2><p>{brand.about}</p></div>
      <div className="pillars">{brand.pillars.map(([title, text], i) => <article key={title}><span className="number">0{i + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>

    <section id="resources" className="resource-section"><div className="wrap">
      <div className="row-heading"><div><p className="eyebrow">02 / A place to start</p><h2>Useful connections.</h2></div><span className="muted">Explore. Save. Come back.</span></div>
      <div className="resource-grid">{brand.resources.map(([id, title, desc, url]) =>
        <Link key={id} className="resource-link" to={url} go={go}><span className="resource-top"><span className="tag">{url.startsWith('http') ? 'Partner resource' : url.startsWith('mailto') ? 'Connect' : 'CRACAN'}</span><ArrowUpRight size={23}/></span><h3>{title}</h3><p>{desc}</p></Link>)}</div>
    </div></section>

    <section id="community" className="wrap community">
      <div>
        <p className="eyebrow">03 / Community</p>
        <h2>Talk with people who get it.</h2>
        <p>A place to share what you’re going through, learn from people who’ve been there, find others in your city, and plan action together.</p>
      </div>
      <div className="community-card">
        <MessagesSquare size={30}/>
        {brand.community
          ? <><h3>The community space is open</h3><p>Read the guidelines, then come say hello.</p><a className="button" href={brand.community} target="_blank" rel="noreferrer">Join the community <ArrowUpRight size={17}/></a></>
          : <><h3>Opening soon</h3><p>Volunteers and members get the first invite. Sign up now and we’ll reach out when it opens.</p><Link className="button" to="/volunteer" go={go}>Get the first invite <ArrowRight size={17}/></Link></>}
        <Link className="text-button" to="/guidelines" go={go}>Read the community guidelines <ArrowRight size={16}/></Link>
      </div>
    </section>

    <section id="events" className="wrap events-home">
      <div className="section-heading">
        <p className="eyebrow">04 / Community events</p>
        <h2>Show up. Stand together.</h2>
        <p>Food handouts, neighborhood cleanups, court watching and council meetings. Our first Oakland events are being planned now.</p>
      </div>
      <div className="events-home-actions">
        <Link className="button" to="/events" go={go}>See what’s coming <ArrowRight size={17}/></Link>
        <Link className="button outline" to="/volunteer" go={go}>Help run an event <HandHeart size={17}/></Link>
      </div>
    </section>

    <section className="wrap founder">
      <p className="eyebrow">05 / Where this started</p>
      <blockquote>
        <p>“I started CRACAN after my own civil rights were violated. I learned how hard it is to find straight answers, the right people, and the deadlines that matter, often while you’re still hurting. Nobody should have to figure that out alone. This is the place I wish I’d had.”</p>
        <footer>Jonathan Jackson, founder</footer>
      </blockquote>
    </section>

    <section id="roadmap" className="wrap roadmap">
      <div><p className="eyebrow">06 / Looking ahead</p><h2>A beginning.<br/>Not the finished story.</h2><p>We’re starting in Oakland and building a network that can reach anywhere.</p></div>
      <ol>{brand.roadmap.map(([item, status], i) => <li key={item}><span>{i === 0 ? <Check size={17}/> : '0' + (i + 1)}</span><div>{item}<small>{status}</small></div></li>)}</ol>
    </section>
  </>;
}

export function Help({brand, go, t}) {
  const ids = ['first-steps', 'deadlines', 'report', 'lawyer', 'worldwide'];
  return <div className="wrap guide" lang={t.lang}>
    <header className="guide-head">
      <div className="guide-top"><p className="eyebrow"><LifeBuoy size={15}/> {t.eyebrow}</p>
        <Link className="lang-switch" to={t.otherPath} go={go} hrefLang={t.lang === 'es' ? 'en' : 'es'}><Globe size={15}/> {t.otherLabel}</Link></div>
      <h1>{t.title}</h1>
      <p className="lead">{t.lead}</p>
      <div className="emergency" role="note"><ShieldAlert size={22}/><p><strong>{t.emergency[0]}</strong> {t.emergency[1]}</p></div>
      <nav className="guide-toc" aria-label={t.tocLabel}>{ids.map((id, i) => <a key={id} href={'#' + id}>{t.toc[i]}</a>)}</nav>
    </header>

    <section id="first-steps" className="guide-section">
      <div className="guide-label"><span>01</span><FileText size={22}/></div>
      <div>
        <h2>{t.firstTitle}</h2>
        <p>{t.firstIntro}</p>
        <ol className="checklist">{t.firstSteps.map(s => <li key={s}><Check size={17}/><span>{s}</span></li>)}</ol>
        <button className="text-button" onClick={() => window.print()}><Printer size={16}/> {t.print}</button>
      </div>
    </section>

    <section id="deadlines" className="guide-section">
      <div className="guide-label"><span>02</span><Clock size={22}/></div>
      <div>
        <h2>{t.deadlinesTitle}</h2>
        <p>{t.deadlinesIntro}</p>
        <div className="deadlines">{t.deadlines.map(([what, when, detail, src, url]) =>
          <article key={what}><strong className="deadline">{when}</strong><h3>{what}</h3><p>{detail}</p><a href={url} target="_blank" rel="noreferrer">{src} <ArrowUpRight size={14}/></a></article>)}</div>
      </div>
    </section>

    <section id="report" className="guide-section">
      <div className="guide-label"><span>03</span><Scale size={22}/></div>
      <div>
        <h2>{t.reportTitle}</h2>
        <p>{t.reportIntro}</p>
        <ResourceList items={t.reportTo} label={t.reportLabel}/>
      </div>
    </section>

    <section id="lawyer" className="guide-section">
      <div className="guide-label"><span>04</span><Users size={22}/></div>
      <div>
        <h2>{t.lawyerTitle}</h2>
        <p>{t.lawyerIntro}</p>
        <ResourceList items={t.legalHelp} label={t.lawyerLabel}/>
      </div>
    </section>

    <section id="worldwide" className="guide-section">
      <div className="guide-label"><span>05</span><Globe size={22}/></div>
      <div>
        <h2>{t.worldTitle}</h2>
        <p>{t.worldIntro[0]}<Link to="/volunteer" go={go}>{t.worldIntro[1]}</Link>{t.worldIntro[2]}</p>
        <ResourceList items={t.worldwide} label={t.worldLabel}/>
      </div>
    </section>

    <section className="join">
      <div><p className="eyebrow">{t.joinEyebrow}</p><h2>{t.joinTitle}</h2><p>{t.joinText}</p></div>
      <Link className="button light" to="/#community" go={go}>{t.joinButton} <ArrowRight size={17}/></Link>
    </section>
    <p className="notice">{t.notice || brand.notice + ' Links to other organizations are resources, not claims of partnership. Information last reviewed November 2026.'}</p>
  </div>;
}

export function Events({brand, go}) {
  const propose = 'mailto:' + brand.contact + '?subject=' + encodeURIComponent('Event idea for CRACAN');
  return <div className="wrap guide">
    <header className="guide-head">
      <p className="eyebrow"><Calendar size={15}/> Community events</p>
      <h1>Show up. Stand together.</h1>
      <p className="lead">Civil rights and civic action happen in person too. We’re planning our first Oakland events now. Sign up to volunteer and you’ll hear first when they’re scheduled.</p>
      <div className="emergency soon" role="note"><Calendar size={22}/><p><strong>Events coming soon.</strong> Nothing is scheduled yet. We’ll only list an event here once its date and place are confirmed.</p></div>
      <div className="hero-actions events-actions">
        <Link className="button" to="/volunteer" go={go}>Get notified: volunteer <HandHeart size={18}/></Link>
        <a className="button outline" href={propose}>Propose an event <ArrowUpRight size={18}/></a>
      </div>
    </header>
    <section className="guide-section">
      <div className="guide-label"><span>01</span><Users size={22}/></div>
      <div>
        <h2>What we’re planning</h2>
        <p>These are the kinds of events CRACAN chapters will run. Want to lead one where you live? Propose it and we’ll help you get it started.</p>
        <div className="events-grid">{eventTypes.map(([tag, title, desc]) =>
          <article key={title} className="event-card"><span className="tag">{tag}</span><h3>{title}</h3><p>{desc}</p></article>)}</div>
      </div>
    </section>
    <p className="notice">When you propose an event, tell us what, where, when and who’s organizing. Please don’t include anyone’s private details.</p>
  </div>;
}

export function Guidelines({brand, go}) {
  return <section className="wrap legal">
    <p className="eyebrow">Community</p>
    <h1>Community guidelines</h1>
    <p>CRACAN brings together people who’ve been hurt and people who want to help. These guidelines keep that space safe, useful and worth coming back to. They apply on this site, in our community spaces, and at CRACAN events.</p>
    <ol className="guidelines">{guidelines.map(([title, text]) => <li key={title}><h2>{title}</h2><p>{text}</p></li>)}</ol>
    <h2>Report a concern</h2>
    <p>Email <a href={'mailto:' + brand.contact}>{brand.contact}</a>. Describe what happened and where, without sharing anyone’s private information. If someone is in danger, call 911 or your local emergency number first.</p>
    <Link className="button" to="/" go={go}>Back to home <ArrowRight size={17}/></Link>
  </section>;
}
