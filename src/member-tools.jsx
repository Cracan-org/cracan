import React, {useEffect, useState} from 'react';
import {ArrowUpRight, Calendar, Check, ChevronRight, Copy, Flag, HandHeart, Mail, RefreshCw} from 'lucide-react';
import {availability, pageCopy} from './content';
import {db, doc, getDocFromServer} from './data';
import {readSubscription} from './newsletter/api';
import {Link} from './pages';
import oakland from './oakland.svg';

async function volunteerStatus(uid) {
  const signup = await getDocFromServer(doc(db, 'volunteers', uid));
  if (!signup.exists()) return {detail: 'Offer your time or skills'};
  const schedule = availability.find(([id]) => id === signup.get('availability'));
  return {badge: 'Signed up', detail: schedule?.[1] || 'Manage your sign-up'};
}

async function chapterStatus(uid) {
  const request = await getDocFromServer(doc(db, 'chapterRequests', uid));
  return request.exists()
    ? {badge: 'Submitted', detail: 'Review your chapter request'}
    : {detail: 'Join a chapter or start one locally'};
}

async function newsletterStatus(verified) {
  if (!verified) return {detail: 'Verify your email to subscribe'};
  const {subscribed, eligible} = await readSubscription('us-west2');
  if (subscribed) return {badge: 'Subscribed', detail: 'Manage your subscription'};
  return {detail: eligible ? 'Not subscribed' : 'Check subscription eligibility'};
}

function ActivityLink({title, to, go, icon: Icon, status}) {
  return <Link to={to} go={go} className="dashboard-shortcut">
    <span className="dashboard-shortcut-icon"><Icon size={21} aria-hidden="true"/></span>
    <span className="activity-copy">
      <strong>{title}</strong>
      {status?.badge && <span className="activity-badge"><Check size={14} aria-hidden="true"/>{status.badge}</span>}
      <small>{status?.detail || 'Checking…'}</small>
    </span>
    <ChevronRight size={18} aria-hidden="true"/>
  </Link>;
}

export function Involvement({user, go}) {
  const [revision, setRevision] = useState(0);
  const [statuses, setStatuses] = useState({});
  const pending = !statuses.volunteer || !statuses.chapter || !statuses.newsletter;
  useEffect(() => {
    let current = true;
    const show = (key, value) => {
      if (current) setStatuses(previous => ({...previous, [key]: value}));
    };
    // One slow or failed read must not hide the other ways to participate.
    const check = (key, request) => request.then(
      value => show(key, value),
      () => show(key, {detail: 'Status unavailable. Open to check.'}),
    );
    check('volunteer', volunteerStatus(user.uid));
    check('chapter', chapterStatus(user.uid));
    check('newsletter', newsletterStatus(user.emailVerified));
    return () => { current = false; };
  }, [user.uid, user.emailVerified, revision]);

  return <section id="dashboard-involvement" aria-labelledby="involvement-title" tabIndex={-1}>
    <div className="dashboard-section-heading">
      <h2 id="involvement-title">Your involvement</h2>
      <button className="icon-button" type="button" aria-label="Refresh involvement" title="Refresh involvement"
        disabled={pending} onClick={() => {setStatuses({}); setRevision(n => n + 1);}}>
        <RefreshCw size={17} aria-hidden="true"/>
      </button>
    </div>
    <div className="dashboard-shortcuts" aria-live="polite" aria-busy={pending}>
      <ActivityLink title="Volunteer" to="/volunteer" icon={HandHeart} go={go} status={statuses.volunteer}/>
      <ActivityLink title="Chapters" to="/chapters" icon={Flag} go={go} status={statuses.chapter}/>
      <ActivityLink title="Newsletter" to="/newsletter" icon={Mail} go={go} status={statuses.newsletter}/>
      <ActivityLink title="Events" to="/events" icon={Calendar} go={go} status={{detail: pageCopy.events.soon[0]}}/>
    </div>
  </section>;
}

const guides = {
  en: [['Get help guide', '/help'], ['Deadline calculator', '/deadlines']],
  es: [['Guía de ayuda', '/es/ayuda'], ['Calculadora de plazos', '/es/plazos']],
};

function ShareLink({domain, title, path, language, go}) {
  const [result, setResult] = useState('');
  const url = 'https://' + domain + path;
  useEffect(() => {
    if (result !== 'copied') return;
    const timer = setTimeout(() => setResult(''), 3000);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setResult('copied');
    } catch {
      setResult('manual');
    }
  }

  return <div className="share-item">
    <Link to={path} lang={language} hrefLang={language} go={go}>{title} <ArrowUpRight size={15} aria-hidden="true"/></Link>
    <button type="button" aria-label={'Copy link to ' + title} onClick={copy}>
      {result === 'copied' ? <><Check size={16}/> Copied</> : <><Copy size={16}/> Copy link</>}
    </button>
    <span className="sr-only" role="status">{result === 'copied' && title + ' link copied.'}</span>
    {result === 'manual' && <label className="share-manual" role="alert">Copy this link manually
      <input readOnly value={url} onFocus={event => event.target.select()}/>
    </label>}
  </div>;
}

export function ShareGuides({brand, go}) {
  const [language, setLanguage] = useState('en');
  return <section id="dashboard-share" aria-labelledby="share-title" tabIndex={-1}>
    <img className="share-skyline" src={oakland} alt=""/>
    <div className="share-body">
      <h2 id="share-title">Share with a neighbor</h2>
      <p>These public links include no personal information.</p>
      <div className="resource-filter" role="group" aria-label="Link language">
        <button type="button" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</button>
        <button type="button" lang="es" aria-pressed={language === 'es'} onClick={() => setLanguage('es')}>Español</button>
      </div>
      {guides[language].map(([title, path]) =>
        <ShareLink key={path} domain={brand.domain} title={title} language={language} path={path} go={go}/>)}
    </div>
  </section>;
}
