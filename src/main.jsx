import React, {lazy, Suspense, useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowUpRight, ArrowRight, Sprout, Network, Sparkles, ShieldCheck} from 'lucide-react';
import {brands} from './brands';
import {Home, Help, Events, Guidelines, Link} from './pages';
import {SiteHeader} from './site-header';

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
const Dashboard = lazy(() => import('./dashboard'));
const Deadlines = lazy(() => import('./deadline-page'));
const loadNewsletter = () => import('./newsletter/Newsletter');
const NewsletterAdminTabs = lazyNamed(loadNewsletter, 'NewsletterAdminTabs');
const NewsletterSubscription = lazyNamed(loadNewsletter, 'NewsletterSubscription');
const Loading = () => <p className="wrap" role="status">Loading…</p>;
import {helpEn, pageCopy, privacySections} from './content';
import {helpEs} from './content.es';
import './style.css';

const brand = brands[__SITE__];
const titles = {'/help': 'Get help', '/es/ayuda': 'Obtener ayuda', '/deadlines': 'Deadline calculator', '/es/plazos': 'Calculadora de plazos', '/volunteer': 'Volunteer', '/events': 'Community events', '/chapters': 'Chapters', '/guidelines': 'Community guidelines', '/privacy': 'Privacy', '/dashboard': 'Dashboard'};
document.documentElement.dataset.theme = brand.theme;
function Mark(){const Icon = {sprout:Sprout,network:Network,star:Sparkles}[brand.mark];return <span className="brand-mark">{Icon ? <Icon size={23}/> : 'JJ'}</span>;}
function Art(){return <div className={'hero-art '+brand.theme} aria-hidden="true"><div className="art-grid"/><span className="art-label">{brand.name} / 001</span>{brand.theme==='garden'?<div className="plant"><div className="stem"/><i className="leaf l1"/><i className="leaf l2"/><i className="leaf l3"/><div className="seed"/><span className="orbit one"/><span className="orbit two"/></div>:brand.theme==='civic'?<div className="civic-art"><div className="column c1"/><div className="column c2"/><div className="column c3"/><div className="sun"/><div className="arc"/></div>:brand.theme==='hope'?<div className="hope-art"><div className="halo h1"/><div className="halo h2"/><div className="halo h3"/><div className="light"/><i className="star s1">✦</i><i className="star s2">✦</i><i className="star s3">✦</i></div>:<div className="personal-art"><span className="giant-j">J<span>J</span></span><div className="personal-ring"/><span className="spark">✳</span></div>}<div className="art-caption"><span>{brand.cardTitle}</span><small>{brand.cardSub}</small></div></div>;}
const currentPath = () => location.pathname.replace(/\/+$/, '') || '/';

function App(){
  const [user,setUser]=useState(null), [ready,setReady]=useState(false), [busy,setBusy]=useState(false), [error,setError]=useState('');
  const [isAdmin,setIsAdmin]=useState(false);
  const [path,setPath]=useState(currentPath), [profile,setProfile]=useState(null), [loaded,setLoaded]=useState(false), [saved,setSaved]=useState('');
  const [draft, setDraft] = useState(null);
  const fb=useRef(null);
  useEffect(()=>{let unsub=()=>{},live=true;loadFirebase().then(m=>{if(!live)return;fb.current=m;unsub=m.onAuthStateChanged(m.auth,u=>{setUser(u);setIsAdmin(false);if(u)u.getIdTokenResult(true).then(t=>setIsAdmin(t.claims.admin===true)).catch(()=>{});setReady(true);setDraft(null);setProfile(null);setLoaded(false);setError('');setSaved('');})}).catch(()=>{if(live){setReady(true);setError('Sign-in could not load. Check your connection and refresh to try again.')}});return()=>{live=false;unsub()}},[]);
  useEffect(()=>{const pop=()=>setPath(currentPath());window.addEventListener('popstate',pop);return()=>window.removeEventListener('popstate',pop)},[]);
  useEffect(()=>{let current=true;if(user){loadData().then(({db,doc,getDoc})=>getDoc(doc(db,'profiles',user.uid))).then(s=>{if(current){setProfile(s.exists()?s.data():{displayName:user.displayName||'',focus:'',bookmarks:[]});setLoaded(true)}}).catch(()=>{if(current)setError('Your profile could not load. Please refresh and try again.')})}return()=>{current=false}},[user]);
  function navigate(p){history.pushState({},'',p);setPath(p);setError('');window.scrollTo(0,0);}
  async function login(next='/dashboard'){setError('');setBusy(true);const m=fb.current;if(!m){setBusy(false);return}try{await m.signInWithPopup(m.auth,m.provider);navigate(typeof next==='string'?next:'/dashboard')}catch(e){setError(e.code==='auth/popup-closed-by-user'?'Sign-in was closed. You can try again.':e.code==='auth/popup-blocked'?'Please allow the Google sign-in popup, then try again.':'Google sign-in could not finish. Please try again.')}finally{setBusy(false)}}
  async function logout(){setBusy(true);try{const m=fb.current;await m.signOut(m.auth);navigate('/')}catch{setError('Could not sign out. Please try again.')}finally{setBusy(false)}}
  // A bookmark click must never submit unfinished profile text.
  async function save(bookmarks) {
    if (!user || !loaded || busy) return;
    const editingProfile = bookmarks === undefined;
    const fields = editingProfile && draft ? draft : profile;
    const next = {
      displayName: fields.displayName.trim(), focus: fields.focus.trim(),
      bookmarks: bookmarks ?? profile.bookmarks,
    };
    setBusy(true);
    setError('');
    setSaved('');
    try {
      const {db, doc, setDoc, serverTimestamp} = await loadData();
      await setDoc(doc(db, 'profiles', user.uid), {...next, updatedAt: serverTimestamp()});
      if (fb.current.auth.currentUser?.uid !== user.uid) return;
      setProfile(next);
      if (editingProfile) {
        setDraft(null);
        setSaved('Saved to your account.');
      }
    } catch {
      setError('Your changes could not be saved. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  function toggle(id) {
    const {bookmarks} = profile;
    save(bookmarks.includes(id) ? bookmarks.filter(x => x !== id) : [...bookmarks, id]);
  }
  async function clear(){if(!window.confirm('Clear your saved resources and dashboard profile? Your sign-in account will remain.'))return;setBusy(true);try{const {db,doc,deleteDoc}=await loadData();await deleteDoc(doc(db,'profiles',user.uid));if(fb.current.auth.currentUser?.uid !== user.uid)return;setDraft(null);setProfile({displayName:user.displayName||'',focus:'',bookmarks:[]});setSaved('Dashboard data cleared.')}catch{setError('Could not clear your dashboard data. Please try again.')}finally{setBusy(false)}}
  const dashboard=path==='/dashboard';
  useEffect(()=>{document.documentElement.lang=path.startsWith('/es/')?'es':'en';document.title=(titles[path]?titles[path]+' · ':'')+brand.name+' — '+brand.eyebrow},[path]);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <SiteHeader brand={brand} Mark={Mark} user={user} ready={ready} busy={busy}
      dashboard={dashboard && Boolean(user)} isAdmin={isAdmin} go={navigate} login={login}/>
    {error&&<div role="alert" className="alert wrap">{error}</div>}
    <main id="main">
    {dashboard ? !ready ? <section className="wrap account-gate"><p>Loading your account…</p></section> : !user ? <section className="wrap account-gate"><ShieldCheck size={38}/><p className="eyebrow">Your personal space</p><h1>Welcome back.</h1><p>Sign in to manage your profile and saved resources.</p><button className="button" disabled={busy} onClick={()=>login()}>Continue with Google <ArrowRight size={18}/></button><button className="text-button" onClick={()=>navigate('/')}>Back to the website</button></section> : <Suspense fallback={<Loading/>}>
      <Dashboard brand={brand} user={user} profile={profile} loaded={loaded} busy={busy} saved={saved}
        go={navigate} logout={logout} draft={draft} edit={setDraft} save={save} toggle={toggle} clear={clear}>
        {isAdmin && <Suspense fallback={<Loading/>}>
          <NewsletterAdminTabs user={user} region="us-west2" mainLabel="Site admin">
            <VolunteerAdmin/>
            <ChapterAdmin/>
            <AdminPanel/>
          </NewsletterAdminTabs>
        </Suspense>}
      </Dashboard>
    </Suspense> : path==='/newsletter' ? <section className="wrap account-gate"><h1>Newsletter</h1>{!ready ? <p>Checking your sign-in…</p> : user ? <Suspense fallback={<Loading/>}><NewsletterSubscription user={user} region="us-west2"/></Suspense> : <><p>Sign in to choose whether to get newsletter updates by email.</p><button type="button" disabled={busy} onClick={()=>login('/newsletter')}>Continue with Google</button>{error&&<p role="alert">{error}</p>}</>}</section> : path==='/privacy' ? <section className="wrap legal"><p className="eyebrow">Your information</p><h1>{pageCopy.privacy.h1}</h1><p>{pageCopy.privacy.lead}</p>{privacySections.map(([h,text])=><React.Fragment key={h}><h2>{h}</h2><p>{text.split('{contact}').map((part,i)=>i?<React.Fragment key={i}><a href={'mailto:'+brand.contact}>{brand.contact}</a>{part}</React.Fragment>:part)}</p></React.Fragment>)}<button className="button" onClick={()=>navigate('/')}>Back to home <ArrowRight size={17}/></button></section> : path==='/help' ? <Help brand={brand} go={navigate} t={helpEn}/>
      : path==='/es/ayuda' ? <Help brand={brand} go={navigate} t={helpEs}/>
      : path==='/deadlines' || path==='/es/plazos' ? <Suspense fallback={<Loading/>}><Deadlines key={path} spanish={path==='/es/plazos'} go={navigate}/></Suspense>
      : path==='/volunteer' ? <Suspense fallback={<Loading/>}><Volunteer brand={brand} go={navigate} user={user} ready={ready} busy={busy} login={login}/></Suspense>
      : path==='/chapters' ? <Suspense fallback={<Loading/>}><Chapters brand={brand} go={navigate} user={user} ready={ready} busy={busy} login={login}/></Suspense>
      : path==='/events' ? <Events brand={brand} go={navigate}/>
      : path==='/guidelines' ? <Guidelines brand={brand} go={navigate}/>
      : <><Home brand={brand} go={navigate} Art={Art}/>
      <section className="wrap"><div className="join"><div><p className="eyebrow">Your own corner of {brand.name}</p><h2>Keep the good things close.</h2><p>Sign in to save resources, manage your volunteer sign-up, and get the first invite to the community.</p></div><button className="button light" onClick={()=>user?navigate('/dashboard'):login()} disabled={!ready||busy}>{user?'My dashboard':'Continue with Google'}<ArrowUpRight size={18}/></button></div>{brand.notice&&<p className="notice">{brand.notice}</p>}</section>
    </>}
    </main>
    <footer className="wrap"><div><a href="/" className="wordmark"><Mark/>{brand.name}</a><p>{brand.footer}</p></div><div className="footer-links"><a href="/newsletter" onClick={e=>{e.preventDefault();navigate('/newsletter')}}>Newsletter</a><a href={'mailto:'+brand.contact}>Contact <ArrowUpRight size={14}/></a><Link to="/help" go={navigate}>Get help</Link><Link to="/es/ayuda" go={navigate} hrefLang="es" lang="es">Ayuda en español</Link><Link to="/deadlines" go={navigate}>Deadlines</Link><Link to="/volunteer" go={navigate}>Volunteer</Link><Link to="/events" go={navigate}>Events</Link><Link to="/chapters" go={navigate}>Chapters</Link><Link to="/guidelines" go={navigate}>Guidelines</Link><Link to="/privacy" go={navigate}>Privacy</Link><span>© {new Date().getFullYear()} {brand.name}</span></div></footer>
  </>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
