import React, {lazy, Suspense, useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowUpRight, ArrowRight, Sprout, Network, Sparkles, Bookmark, Check, LogOut, Menu, X, ShieldCheck, LayoutDashboard, UserRound, Users, Trash2, RefreshCw, HandHeart} from 'lucide-react';
import {brands} from './brands';
import {Home, Help, Events, Guidelines, Link} from './pages';

// Firebase and the database load on demand so public pages render without them.
const loadFirebase = () => import('./firebase');
const loadData = () => import('./data');
const lazyNamed = (load, name) => lazy(() => load().then(m => ({default: m[name]})));
const loadForms = () => import('./forms');
const Volunteer = lazyNamed(loadForms, 'Volunteer');
const Chapters = lazyNamed(loadForms, 'Chapters');
const VolunteerAdmin = lazyNamed(loadForms, 'VolunteerAdmin');
const ChapterAdmin = lazyNamed(loadForms, 'ChapterAdmin');
const AdminPanel = lazyNamed(loadForms, 'AdminPanel');
const loadNewsletter = () => import('./newsletter/Newsletter');
const NewsletterAdminTabs = lazyNamed(loadNewsletter, 'NewsletterAdminTabs');
const NewsletterSubscription = lazyNamed(loadNewsletter, 'NewsletterSubscription');
const Loading = () => <p className="wrap" role="status">Loading…</p>;
import {helpEn, pageCopy, privacySections} from './content';
import {helpEs} from './content.es';
import './style.css';

const brand = brands[__SITE__];
const titles = {'/help': 'Get help', '/es/ayuda': 'Obtener ayuda', '/volunteer': 'Volunteer', '/events': 'Community events', '/chapters': 'Chapters', '/guidelines': 'Community guidelines', '/privacy': 'Privacy', '/dashboard': 'Dashboard'};
document.documentElement.dataset.theme = brand.theme;
function Mark(){const Icon = {sprout:Sprout,network:Network,star:Sparkles}[brand.mark];return <span className="brand-mark">{Icon ? <Icon size={23}/> : 'JJ'}</span>;}
function Art(){return <div className={'hero-art '+brand.theme} aria-hidden="true"><div className="art-grid"/><span className="art-label">{brand.name} / 001</span>{brand.theme==='garden'?<div className="plant"><div className="stem"/><i className="leaf l1"/><i className="leaf l2"/><i className="leaf l3"/><div className="seed"/><span className="orbit one"/><span className="orbit two"/></div>:brand.theme==='civic'?<div className="civic-art"><div className="column c1"/><div className="column c2"/><div className="column c3"/><div className="sun"/><div className="arc"/></div>:brand.theme==='hope'?<div className="hope-art"><div className="halo h1"/><div className="halo h2"/><div className="halo h3"/><div className="light"/><i className="star s1">✦</i><i className="star s2">✦</i><i className="star s3">✦</i></div>:<div className="personal-art"><span className="giant-j">J<span>J</span></span><div className="personal-ring"/><span className="spark">✳</span></div>}<div className="art-caption"><span>{brand.cardTitle}</span><small>{brand.cardSub}</small></div></div>;}
const currentPath = () => location.pathname.replace(/\/+$/, '') || '/';

function App(){
  const [user,setUser]=useState(null), [ready,setReady]=useState(false), [busy,setBusy]=useState(false), [error,setError]=useState(''), [menu,setMenu]=useState(false);
  const [isAdmin,setIsAdmin]=useState(false);
  const [path,setPath]=useState(currentPath), [profile,setProfile]=useState(null), [loaded,setLoaded]=useState(false), [saved,setSaved]=useState('');
  const fb=useRef(null);
  useEffect(()=>{let unsub=()=>{},live=true;loadFirebase().then(m=>{if(!live)return;fb.current=m;unsub=m.onAuthStateChanged(m.auth,u=>{setUser(u);setIsAdmin(false);if(u)u.getIdTokenResult(true).then(t=>setIsAdmin(t.claims.admin===true)).catch(()=>{});setReady(true);setProfile(null);setLoaded(false);setError('');setSaved('');})}).catch(()=>{if(live){setReady(true);setError('Sign-in could not load. Check your connection and refresh to try again.')}});return()=>{live=false;unsub()}},[]);
  useEffect(()=>{const pop=()=>setPath(currentPath());window.addEventListener('popstate',pop);return()=>window.removeEventListener('popstate',pop)},[]);
  useEffect(()=>{let current=true;if(user){loadData().then(({db,doc,getDoc})=>getDoc(doc(db,'profiles',user.uid))).then(s=>{if(current){setProfile(s.exists()?s.data():{displayName:user.displayName||'',focus:'',bookmarks:[]});setLoaded(true)}}).catch(()=>{if(current)setError('Your profile could not load. Please refresh and try again.')})}return()=>{current=false}},[user]);
  function navigate(p){history.pushState({},'',p);setPath(p);setMenu(false);setError('');window.scrollTo(0,0);}
  async function login(next='/dashboard'){setError('');setBusy(true);const m=fb.current;if(!m){setBusy(false);return}try{await m.signInWithPopup(m.auth,m.provider);navigate(typeof next==='string'?next:'/dashboard')}catch(e){setError(e.code==='auth/popup-closed-by-user'?'Sign-in was closed. You can try again.':e.code==='auth/popup-blocked'?'Please allow the Google sign-in popup, then try again.':'Google sign-in could not finish. Please try again.')}finally{setBusy(false)}}
  async function logout(){setBusy(true);try{const m=fb.current;await m.signOut(m.auth);navigate('/')}catch{setError('Could not sign out. Please try again.')}finally{setBusy(false)}}
  async function save(next=profile){if(!user||!loaded||busy)return;setBusy(true);setError('');setSaved('');try{const {db,doc,setDoc,serverTimestamp}=await loadData();await setDoc(doc(db,'profiles',user.uid),{displayName:next.displayName.trim(),focus:next.focus.trim(),bookmarks:next.bookmarks,updatedAt:serverTimestamp()});setProfile(next);setSaved('Saved to your account.')}catch{setError('Your changes could not be saved. Please try again.')}finally{setBusy(false)}}
  function toggle(id){const bookmarks=profile.bookmarks.includes(id)?profile.bookmarks.filter(x=>x!==id):[...profile.bookmarks,id];save({...profile,bookmarks});}
  async function clear(){if(!window.confirm('Clear your saved resources and dashboard profile? Your sign-in account will remain.'))return;setBusy(true);try{const {db,doc,deleteDoc}=await loadData();await deleteDoc(doc(db,'profiles',user.uid));setProfile({displayName:user.displayName||'',focus:'',bookmarks:[]});setSaved('Dashboard data cleared.')}catch{setError('Could not clear your dashboard data. Please try again.')}finally{setBusy(false)}}
  const dashboard=path==='/dashboard';
  useEffect(()=>{document.documentElement.lang=path.startsWith('/es/')?'es':'en';document.title=(titles[path]?titles[path]+' · ':'')+brand.name+' — '+brand.eyebrow},[path]);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header><div className="nav wrap"><a className="wordmark" href="/" onClick={e=>{e.preventDefault();navigate('/')}}><Mark/>{brand.name}</a><button className="menu-toggle icon-button" aria-label={menu?'Close navigation':'Open navigation'} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button><nav aria-label="Main navigation" className={menu?'open':''}><Link to="/help" go={navigate}>Get help</Link><Link to="/es/ayuda" go={navigate} hrefLang="es" lang="es">Español</Link><Link to="/volunteer" go={navigate}>Volunteer</Link><Link to="/events" go={navigate}>Events</Link><Link to="/chapters" go={navigate}>Chapters</Link><Link to="/#community" go={navigate}>Community</Link><Link to="/#about" go={navigate}>About</Link>{ready&&user?<button className="button small" onClick={()=>navigate('/dashboard')}>My dashboard <ArrowUpRight size={16}/></button>:<button className="button small" disabled={!ready||busy} onClick={()=>login()}>{ready?'Sign in':'Loading…'} <ArrowUpRight size={16}/></button>}</nav></div></header>
    {error&&<div role="alert" className="alert wrap">{error}</div>}
    <main id="main">
    {dashboard ? !ready ? <section className="wrap account-gate"><p>Loading your account…</p></section> : !user ? <section className="wrap account-gate"><ShieldCheck size={38}/><p className="eyebrow">Your personal space</p><h1>Welcome back.</h1><p>Sign in to manage your profile and saved resources.</p><button className="button" disabled={busy} onClick={()=>login()}>Continue with Google <ArrowRight size={18}/></button><button className="text-button" onClick={()=>navigate('/')}>Back to the website</button></section> : <section className="wrap dashboard">
      <div className="dash-top"><div><p className="eyebrow">{brand.name} / your dashboard</p><h1>Hello, {user.displayName?.split(' ')[0]||'there'}.</h1><p>A little space to keep what matters close.</p></div><button className="button outline" disabled={busy} onClick={logout}><LogOut size={16}/> Sign out</button></div>
      <div className="dash-grid"><aside className="account-card"><UserRound size={30}/><h2>Your account</h2><p className="email">{user.email}</p><span className="tag"><ShieldCheck size={14}/> Google sign-in</span><p className="muted">Your profile and saved resources are private to your account on this site.</p><a href="https://myaccount.google.com/security" target="_blank" rel="noreferrer">Manage Google security <ArrowUpRight size={15}/></a></aside>
      <div>{!loaded?<p role="status">Loading your dashboard…</p>:<><form className="profile-card" onSubmit={e=>{e.preventDefault();save()}}><h2>Make this space yours</h2><label htmlFor="name">Display name</label><input id="name" autoComplete="name" maxLength={100} value={profile.displayName} onChange={e=>setProfile({...profile,displayName:e.target.value})}/><label htmlFor="focus">What would you like to explore?</label><textarea id="focus" maxLength={240} rows={3} placeholder="A topic or goal you want to come back to…" value={profile.focus} onChange={e=>setProfile({...profile,focus:e.target.value})}/><p className="hint">Keep this general. Don’t enter case details, children’s information, passwords, or other sensitive data.</p><div className="form-actions"><button className="button" disabled={busy} type="submit">{busy?'Saving…':'Save profile'} <Check size={16}/></button><span role="status">{saved}</span></div></form><div className="saved-heading"><h2>Your resources</h2><span>{profile.bookmarks.length} saved</span></div><div className="dash-resources">{brand.resources.map(([id,title,desc,url])=><article className="resource" key={id}><div><Link to={url} go={navigate}>{title}<ArrowUpRight size={17}/></Link><p>{desc}</p></div><button className={'icon-button bookmark '+(profile.bookmarks.includes(id)?'selected':'')} aria-label={(profile.bookmarks.includes(id)?'Unsave ':'Save ')+title} aria-pressed={profile.bookmarks.includes(id)} disabled={busy} onClick={()=>toggle(id)}><Bookmark size={20}/></button></article>)}</div><Link className="button outline volunteer-link" to="/volunteer" go={navigate}><HandHeart size={16}/> My volunteer sign-up</Link><button className="text-button clear-data" disabled={busy} onClick={clear}>Clear my dashboard data</button></> }</div></div>
      {isAdmin?<Suspense fallback={<Loading/>}><NewsletterAdminTabs user={user} region="us-west2" mainLabel="Site admin"><VolunteerAdmin/><AdminPanel/></NewsletterAdminTabs></Suspense>:null}
    </section> : path==='/newsletter' ? <section className="wrap account-gate"><h1>Newsletter</h1>{!ready ? <p>Checking your sign-in…</p> : user ? <Suspense fallback={<Loading/>}><NewsletterSubscription user={user} region="us-west2"/></Suspense> : <><p>Sign in to choose whether to get newsletter updates by email.</p><button type="button" disabled={busy} onClick={()=>login('/newsletter')}>Continue with Google</button>{error&&<p role="alert">{error}</p>}</>}</section> : path==='/privacy' ? <section className="wrap legal"><p className="eyebrow">Your information</p><h1>{pageCopy.privacy.h1}</h1><p>{pageCopy.privacy.lead}</p>{privacySections.map(([h,text])=><React.Fragment key={h}><h2>{h}</h2><p>{text.split('{contact}').map((part,i)=>i?<React.Fragment key={i}><a href={'mailto:'+brand.contact}>{brand.contact}</a>{part}</React.Fragment>:part)}</p></React.Fragment>)}<button className="button" onClick={()=>navigate('/')}>Back to home <ArrowRight size={17}/></button></section> : path==='/help' ? <Help brand={brand} go={navigate} t={helpEn}/>
      : path==='/es/ayuda' ? <Help brand={brand} go={navigate} t={helpEs}/>
      : path==='/volunteer' ? <Suspense fallback={<Loading/>}><Volunteer brand={brand} go={navigate} user={user} ready={ready} busy={busy} login={login}/></Suspense>
      : path==='/chapters' ? <Suspense fallback={<Loading/>}><Chapters brand={brand} go={navigate} user={user} ready={ready} busy={busy} login={login}/></Suspense>
      : path==='/events' ? <Events brand={brand} go={navigate}/>
      : path==='/guidelines' ? <Guidelines brand={brand} go={navigate}/>
      : <><Home brand={brand} go={navigate} Art={Art}/>
      <section className="wrap"><div className="join"><div><p className="eyebrow">Your own corner of {brand.name}</p><h2>Keep the good things close.</h2><p>Sign in to save resources, manage your volunteer sign-up, and get the first invite to the community.</p></div><button className="button light" onClick={()=>user?navigate('/dashboard'):login()} disabled={!ready||busy}>{user?'My dashboard':'Continue with Google'}<ArrowUpRight size={18}/></button></div>{brand.notice&&<p className="notice">{brand.notice}</p>}</section>
    </>}
    </main>
    <footer className="wrap"><div><a href="/" className="wordmark"><Mark/>{brand.name}</a><p>{brand.footer}</p></div><div className="footer-links"><a href="/newsletter" onClick={e=>{e.preventDefault();navigate('/newsletter')}}>Newsletter</a><a href={'mailto:'+brand.contact}>Contact <ArrowUpRight size={14}/></a><Link to="/help" go={navigate}>Get help</Link><Link to="/es/ayuda" go={navigate} hrefLang="es" lang="es">Ayuda en español</Link><Link to="/volunteer" go={navigate}>Volunteer</Link><Link to="/events" go={navigate}>Events</Link><Link to="/chapters" go={navigate}>Chapters</Link><Link to="/guidelines" go={navigate}>Guidelines</Link><Link to="/privacy" go={navigate}>Privacy</Link><span>© {new Date().getFullYear()} {brand.name}</span></div></footer>
  </>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
