import React, {useEffect, useState} from 'react';
import {ArrowUpRight, ArrowRight, Check, LifeBuoy, HandHeart, Clock, FileText, Scale, Globe, MessagesSquare, ShieldAlert, Users, Trash2, RefreshCw, Printer, Calendar, MapPin, Flag} from 'lucide-react';
import {db, doc, getDoc, setDoc, deleteDoc, serverTimestamp, collection, getDocs} from './data';
import {skills, availability, chapterRoles} from './content';
import {Link} from './pages';

// Pages that read or write Firestore. Loaded on demand so public pages
// don't download the database SDK.

const blankVolunteer = user => ({name: user?.displayName || '', location: '', skills: [], availability: 'events', languages: '', note: ''});

export function Volunteer({brand, go, user, ready, busy: authBusy, login}) {
  const [form, setForm] = useState(null), [exists, setExists] = useState(false), [busy, setBusy] = useState(false), [status, setStatus] = useState(''), [err, setErr] = useState('');
  useEffect(() => {
    let current = true; setForm(null); setExists(false); setStatus(''); setErr('');
    if (user) getDoc(doc(db, 'volunteers', user.uid)).then(s => {
      if (!current) return;
      if (s.exists()) {const {name, location, skills, availability, languages, note} = s.data(); setForm({name, location, skills, availability, languages, note}); setExists(true);}
      else setForm(blankVolunteer(user));
    }).catch(() => current && setErr('Your sign-up could not load. Please refresh and try again.'));
    return () => {current = false;};
  }, [user]);
  const set = patch => {setForm({...form, ...patch}); setStatus('');};
  const toggleSkill = id => set({skills: form.skills.includes(id) ? form.skills.filter(s => s !== id) : [...form.skills, id]});
  async function save(e) {
    e.preventDefault(); setErr(''); setStatus('');
    if (!form.skills.length) {setErr('Choose at least one way you’d like to help.'); return;}
    setBusy(true);
    try {
      await setDoc(doc(db, 'volunteers', user.uid), {
        name: form.name.trim(), email: user.email, location: form.location.trim(), skills: form.skills,
        availability: form.availability, languages: form.languages.trim(), note: form.note.trim(), updatedAt: serverTimestamp(),
      });
      setExists(true); setStatus(exists ? 'Your sign-up was updated.' : 'Thank you for signing up! We’ll be in touch by email.');
    } catch {setErr('Your sign-up could not be saved. Please try again.');}
    finally {setBusy(false);}
  }
  async function withdraw() {
    if (!window.confirm('Withdraw your volunteer sign-up? This deletes what you entered here.')) return;
    setBusy(true); setErr('');
    try {await deleteDoc(doc(db, 'volunteers', user.uid)); setExists(false); setForm(blankVolunteer(user)); setStatus('Your sign-up was withdrawn.');}
    catch {setErr('Could not withdraw your sign-up. Please try again.');}
    finally {setBusy(false);}
  }
  return <div className="wrap guide">
    <header className="guide-head">
      <p className="eyebrow"><HandHeart size={15}/> Volunteer</p>
      <h1>Bring what you’ve got. We’ll find a way to use it.</h1>
      <p className="lead">CRACAN runs on people. Whether you’ve been through a rights violation yourself or just want to stand with your neighbors, there’s a place for you, anywhere in the world.</p>
    </header>
    <section className="skill-grid" aria-label="Ways to help">{skills.map(([id, title, desc]) => <article key={id}><h3>{title}</h3><p>{desc}</p></article>)}</section>

    <section className="volunteer-form" id="sign-up">
      <h2>{exists ? 'Your volunteer sign-up' : 'Sign up to volunteer'}</h2>
      {!ready ? <p role="status">Loading…</p>
        : !user ? <div className="gate"><p>Sign in with Google so we can keep your sign-up private and reach you by email. Only you and CRACAN organizers can see what you enter.</p><button className="button" disabled={authBusy} onClick={() => login('/volunteer')}>Continue with Google <ArrowRight size={18}/></button></div>
        : !form ? (err ? <p role="alert" className="alert">{err}</p> : <p role="status">Loading your sign-up…</p>)
        : <form onSubmit={save}>
          <div className="field-row">
            <div><label htmlFor="v-name">Your name</label><input id="v-name" required maxLength={100} autoComplete="name" value={form.name} onChange={e => set({name: e.target.value})}/></div>
            <div><label htmlFor="v-location">City and country</label><input id="v-location" required maxLength={120} placeholder="Oakland, USA" value={form.location} onChange={e => set({location: e.target.value})}/></div>
          </div>
          <p className="hint">We’ll contact you at <strong>{user.email}</strong>.</p>
          <fieldset><legend>How would you like to help?</legend>
            <div className="chips">{skills.map(([id, title]) => <label key={id} className={'chip' + (form.skills.includes(id) ? ' on' : '')}><input type="checkbox" checked={form.skills.includes(id)} onChange={() => toggleSkill(id)}/>{title}</label>)}</div>
          </fieldset>
          <fieldset><legend>How much time do you have?</legend>
            <div className="chips">{availability.map(([id, title]) => <label key={id} className={'chip' + (form.availability === id ? ' on' : '')}><input type="radio" name="availability" checked={form.availability === id} onChange={() => set({availability: id})}/>{title}</label>)}</div>
          </fieldset>
          <label htmlFor="v-languages">Languages you speak <span className="optional">optional</span></label>
          <input id="v-languages" maxLength={120} placeholder="English, Spanish…" value={form.languages} onChange={e => set({languages: e.target.value})}/>
          <label htmlFor="v-note">Anything else we should know? <span className="optional">optional</span></label>
          <textarea id="v-note" rows={4} maxLength={500} placeholder="Experience, ideas, or a chapter you’d like to start…" value={form.note} onChange={e => set({note: e.target.value})}/>
          <p className="hint">Please don’t include details about a legal case, evidence, or information about children.</p>
          {err && <p role="alert" className="alert">{err}</p>}
          <div className="form-actions">
            <button className="button" type="submit" disabled={busy}>{busy ? 'Saving…' : exists ? 'Update my sign-up' : 'Sign me up'} <Check size={16}/></button>
            <span role="status">{status}</span>
          </div>
          {exists && <button type="button" className="text-button clear-data" disabled={busy} onClick={withdraw}>Withdraw my sign-up</button>}
        </form>}
    </section>
    <p className="notice">By signing up you agree to our <Link to="/guidelines" go={go}>community guidelines</Link>. See our <Link to="/privacy" go={go}>privacy page</Link> for how we handle your information. Prefer email? Write to <a href={'mailto:' + brand.contact}>{brand.contact}</a>.</p>
  </div>;
}

const blankChapter = user => ({name: user?.displayName || '', city: '', country: '', why: '', experience: ''});

export function Chapters({brand, go, user, ready, busy: authBusy, login}) {
  const [form, setForm] = useState(null), [exists, setExists] = useState(false), [busy, setBusy] = useState(false), [status, setStatus] = useState(''), [err, setErr] = useState('');
  useEffect(() => {
    let current = true; setForm(null); setExists(false); setStatus(''); setErr('');
    if (user) getDoc(doc(db, 'chapterRequests', user.uid)).then(s => {
      if (!current) return;
      if (s.exists()) {const {name, city, country, why, experience} = s.data(); setForm({name, city, country, why, experience}); setExists(true);}
      else setForm(blankChapter(user));
    }).catch(() => current && setErr('Your request could not load. Please refresh and try again.'));
    return () => {current = false;};
  }, [user]);
  const set = patch => {setForm({...form, ...patch}); setStatus('');};
  async function save(e) {
    e.preventDefault(); setErr(''); setStatus(''); setBusy(true);
    try {
      await setDoc(doc(db, 'chapterRequests', user.uid), {
        name: form.name.trim(), email: user.email, city: form.city.trim(), country: form.country.trim(),
        why: form.why.trim(), experience: form.experience.trim(), updatedAt: serverTimestamp(),
      });
      setExists(true); setStatus(exists ? 'Your request was updated.' : 'Thank you! We’ll email you to talk about next steps.');
    } catch {setErr('Your request could not be saved. Please check every field and try again.');}
    finally {setBusy(false);}
  }
  async function withdraw() {
    if (!window.confirm('Withdraw your chapter request? This deletes what you entered here.')) return;
    setBusy(true); setErr('');
    try {await deleteDoc(doc(db, 'chapterRequests', user.uid)); setExists(false); setForm(blankChapter(user)); setStatus('Your request was withdrawn.');}
    catch {setErr('Could not withdraw your request. Please try again.');}
    finally {setBusy(false);}
  }
  return <div className="wrap guide">
    <header className="guide-head">
      <p className="eyebrow"><Flag size={15}/> Chapters</p>
      <h1>CRACAN grows one city at a time.</h1>
      <p className="lead">A chapter is a local group of people who help neighbors after a rights violation, show up together, and push for change where they live. Anyone, anywhere can start one.</p>
    </header>

    <section className="guide-section">
      <div className="guide-label"><span>01</span><MapPin size={22}/></div>
      <div>
        <h2>Chapters</h2>
        <article className="chapter-card">
          <div className="event-meta"><span className="tag">First chapter</span><span className="tag forming">Forming now</span></div>
          <h3>Oakland, California, USA</h3>
          <p>CRACAN’s first chapter is getting organized. No meetings are scheduled yet. Volunteer to be part of the founding group, and we’ll reach out when the first meeting is set.</p>
          <div className="events-home-actions">
            <Link className="button" to="/volunteer" go={go}>Join the Oakland chapter <HandHeart size={17}/></Link>
            <Link className="text-button" to="/events" go={go}>Planned events <ArrowRight size={16}/></Link>
          </div>
        </article>
      </div>
    </section>

    <section className="guide-section">
      <div className="guide-label"><span>02</span><Users size={22}/></div>
      <div>
        <h2>What a chapter does</h2>
        <p>Every chapter is shaped by its city, but most do some of these.</p>
        <div className="events-grid">{chapterRoles.map(([title, desc]) => <article key={title} className="event-card"><h3>{title}</h3><p>{desc}</p></article>)}</div>
      </div>
    </section>

    <section className="volunteer-form" id="start">
      <h2>{exists ? 'Your chapter request' : 'Start a chapter in your city'}</h2>
      <p className="hint">You don’t need experience, just the will to bring people together. We’ll email you to talk it through and help you get started.</p>
      {!ready ? <p role="status">Loading…</p>
        : !user ? <div className="gate"><p>Sign in with Google so we can keep your request private and reach you by email. Only you and CRACAN organizers can see what you enter.</p><button className="button" disabled={authBusy} onClick={() => login('/chapters')}>Continue with Google <ArrowRight size={18}/></button></div>
        : !form ? (err ? <p role="alert" className="alert">{err}</p> : <p role="status">Loading your request…</p>)
        : <form onSubmit={save}>
          <label htmlFor="c-name">Your name</label>
          <input id="c-name" required maxLength={100} autoComplete="name" value={form.name} onChange={e => set({name: e.target.value})}/>
          <div className="field-row">
            <div><label htmlFor="c-city">City</label><input id="c-city" required maxLength={100} value={form.city} onChange={e => set({city: e.target.value})}/></div>
            <div><label htmlFor="c-country">Country</label><input id="c-country" required maxLength={80} autoComplete="country-name" value={form.country} onChange={e => set({country: e.target.value})}/></div>
          </div>
          <p className="hint">We’ll contact you at <strong>{user.email}</strong>.</p>
          <label htmlFor="c-why">Why does your city need a chapter?</label>
          <textarea id="c-why" required rows={4} maxLength={800} placeholder="What’s happening where you live, and what you’d like a chapter to do…" value={form.why} onChange={e => set({why: e.target.value})}/>
          <label htmlFor="c-exp">Any organizing experience? <span className="optional">optional</span></label>
          <textarea id="c-exp" rows={3} maxLength={500} placeholder="Groups you’ve been part of, events you’ve run, people you could bring in…" value={form.experience} onChange={e => set({experience: e.target.value})}/>
          <p className="hint">Please don’t include details about your own legal case or anyone else’s private information.</p>
          {err && <p role="alert" className="alert">{err}</p>}
          <div className="form-actions">
            <button className="button" type="submit" disabled={busy}>{busy ? 'Saving…' : exists ? 'Update my request' : 'Send my request'} <Check size={16}/></button>
            <span role="status">{status}</span>
          </div>
          {exists && <button type="button" className="text-button clear-data" disabled={busy} onClick={withdraw}>Withdraw my request</button>}
        </form>}
    </section>
    <p className="notice">By sending a request you agree to our <Link to="/guidelines" go={go}>community guidelines</Link>. See our <Link to="/privacy" go={go}>privacy page</Link> for how we handle your information.</p>
  </div>;
}

export function ChapterAdmin() {
  const [rows, setRows] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  async function load() {
    setBusy(true); setErr('');
    try {const snap = await getDocs(collection(db, 'chapterRequests')); setRows(snap.docs.map(d => ({id: d.id, ...d.data()})).sort((a, b) => (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0)));}
    catch {setErr('Could not load chapter requests.');}
    finally {setBusy(false);}
  }
  async function remove(r) {
    if (!window.confirm(`Delete ${r.name || 'this person'}'s chapter request?`)) return;
    setBusy(true);
    try {await deleteDoc(doc(db, 'chapterRequests', r.id)); setRows(rows.filter(x => x.id !== r.id));}
    catch {setErr('Could not delete that request.');}
    finally {setBusy(false);}
  }
  useEffect(() => {load();}, []);
  return <section className="admin-panel">
    <div className="saved-heading"><h2><Flag size={20}/> Admin: chapter requests</h2><span>{rows ? rows.length + ' received' : '…'}</span>
      <button className="icon-button" aria-label="Refresh chapter requests" disabled={busy} onClick={load}><RefreshCw size={18}/></button></div>
    {err && <p role="alert" className="alert">{err}</p>}
    {rows && rows.length === 0 && <p className="muted">No chapter requests yet.</p>}
    {rows && rows.length > 0 && <div className="volunteer-cards">{rows.map(r => <article key={r.id} className="resource">
      <div>
        <strong>{r.city}, {r.country}</strong> · <span className="muted">{r.name}</span>
        <p><a href={'mailto:' + r.email}>{r.email}</a></p>
        <p className="note">“{r.why}”</p>
        {r.experience && <p>Experience: {r.experience}</p>}
        <p className="muted">Updated {r.updatedAt?.toDate?.().toLocaleDateString() || '—'}</p>
      </div>
      <button className="icon-button" aria-label={'Delete chapter request from ' + r.name} disabled={busy} onClick={() => remove(r)}><Trash2 size={16}/></button>
    </article>)}</div>}
  </section>;
}

const skillName = Object.fromEntries(skills.map(([id, title]) => [id, title]));
const availabilityName = Object.fromEntries(availability);

export function VolunteerAdmin() {
  const [rows, setRows] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  async function load() {
    setBusy(true); setErr('');
    try {const snap = await getDocs(collection(db, 'volunteers')); setRows(snap.docs.map(d => ({id: d.id, ...d.data()})).sort((a, b) => (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0)));}
    catch {setErr('Could not load volunteers.');}
    finally {setBusy(false);}
  }
  async function remove(r) {
    if (!window.confirm(`Delete ${r.name || 'this person'}'s volunteer sign-up?`)) return;
    setBusy(true);
    try {await deleteDoc(doc(db, 'volunteers', r.id)); setRows(rows.filter(x => x.id !== r.id));}
    catch {setErr('Could not delete that sign-up.');}
    finally {setBusy(false);}
  }
  useEffect(() => {load();}, []);
  return <section className="admin-panel">
    <div className="saved-heading"><h2><HandHeart size={20}/> Admin: volunteers</h2><span>{rows ? rows.length + ' signed up' : '…'}</span>
      {rows?.length > 0 && <a className="text-button" href={'mailto:?bcc=' + rows.map(r => r.email).join(',')}>Email all</a>}
      <button className="icon-button" aria-label="Refresh volunteers" disabled={busy} onClick={load}><RefreshCw size={18}/></button></div>
    {err && <p role="alert" className="alert">{err}</p>}
    {rows && rows.length === 0 && <p className="muted">No volunteers yet.</p>}
    {rows && rows.length > 0 && <div className="volunteer-cards">{rows.map(r => <article key={r.id} className="resource">
      <div>
        <strong>{r.name}</strong> · <span className="muted">{r.location}</span>
        <p><a href={'mailto:' + r.email}>{r.email}</a></p>
        <p>{(r.skills || []).map(s => skillName[s] || s).join(', ')} · {availabilityName[r.availability]}</p>
        {r.languages && <p>Languages: {r.languages}</p>}
        {r.note && <p className="note">“{r.note}”</p>}
        <p className="muted">Updated {r.updatedAt?.toDate?.().toLocaleDateString() || '—'}</p>
      </div>
      <button className="icon-button" aria-label={'Delete sign-up from ' + r.name} disabled={busy} onClick={() => remove(r)}><Trash2 size={16}/></button>
    </article>)}</div>}
  </section>;
}

export function AdminPanel(){
  const [rows,setRows]=useState(null), [busy,setBusy]=useState(false), [err,setErr]=useState('');
  async function load(){setBusy(true);setErr('');try{const snap=await getDocs(collection(db,'profiles'));setRows(snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.updatedAt?.toMillis?.()||0)-(a.updatedAt?.toMillis?.()||0)))}catch{setErr('Could not load member profiles.')}finally{setBusy(false)}}
  async function remove(id){if(!window.confirm('Delete this member\'s saved dashboard profile? Their sign-in account stays.'))return;setBusy(true);try{await deleteDoc(doc(db,'profiles',id));setRows(rows.filter(r=>r.id!==id))}catch{setErr('Could not delete that profile.')}finally{setBusy(false)}}
  useEffect(()=>{load()},[]);
  return <section className="admin-panel"><div className="saved-heading"><h2><Users size={20}/> Admin: member profiles</h2><span>{rows?rows.length+' saved':'…'}</span><button className="icon-button" aria-label="Refresh member profiles" disabled={busy} onClick={load}><RefreshCw size={18}/></button></div>
    {err&&<p role="alert" className="alert">{err}</p>}
    {rows&&rows.length===0&&<p className="muted">No members have saved a profile yet.</p>}
    {rows&&rows.length>0&&<div className="admin-table" role="table" aria-label="Member profiles"><div className="admin-row admin-head" role="row"><span role="columnheader">Name</span><span role="columnheader">Exploring</span><span role="columnheader">Saved</span><span role="columnheader">Updated</span><span role="columnheader"><span className="sr-only">Actions</span></span></div>
      {rows.map(r=><div className="admin-row" role="row" key={r.id}><span role="cell">{r.displayName||'—'}<small>{r.id}</small></span><span role="cell">{r.focus||'—'}</span><span role="cell">{(r.bookmarks||[]).join(', ')||'—'}</span><span role="cell">{r.updatedAt?.toDate?.().toLocaleDateString()||'—'}</span><span role="cell"><button className="icon-button" aria-label={'Delete profile '+(r.displayName||r.id)} disabled={busy} onClick={()=>remove(r.id)}><Trash2 size={16}/></button></span></div>)}
    </div>}
    <p className="hint">Only accounts with the admin flag can see this. Sign-in accounts themselves are managed in the Firebase console.</p>
  </section>;
}
