import React, {useState} from 'react';
import {ArrowRight, ArrowUpRight, Bookmark, Check, LogOut, ShieldCheck} from 'lucide-react';
import {Link} from './pages';
import {Involvement, ShareGuides} from './member-tools';
import './dashboard.css';

export default function Dashboard({brand, user, profile, draft, loaded, busy, saved, go, logout, edit, save, toggle, clear, children}) {
  const [savedOnly, setSavedOnly] = useState(false);
  const fields = draft || profile;
  const name = profile?.displayName.trim() || user.displayName?.trim();
  const bookmarks = profile?.bookmarks ?? [];
  const savedCount = brand.resources.filter(([id]) => bookmarks.includes(id)).length;
  const resources = savedOnly ? brand.resources.filter(([id]) => bookmarks.includes(id)) : brand.resources;

  return <div className="wrap dashboard">
    <section className="dashboard-overview" id="dashboard-overview" aria-labelledby="dashboard-title" tabIndex={-1}>
      <div className="dashboard-welcome">
        <div>
          <p className="eyebrow">My dashboard</p>
          <h1 id="dashboard-title">Hello, {name?.split(/\s+/)[0] || 'there'}.</h1>
        </div>
        <a className="dashboard-saved" href="#dashboard-resources" onClick={() => setSavedOnly(true)}>
          <Bookmark size={20} aria-hidden="true"/>
          <span><strong>Saved resources</strong><small>{loaded ? `${savedCount} saved` : 'Loading…'}</small></span>
          <ArrowRight size={17} aria-hidden="true"/>
        </a>
      </div>
    </section>

    <div className="dashboard-tools">
      <Involvement key={user.uid} user={user} go={go}/>
      <ShareGuides brand={brand} go={go}/>
    </div>

    <section className="dashboard-section" id="dashboard-resources" aria-labelledby="resources-title" tabIndex={-1}>
      <div className="dashboard-section-heading">
        <h2 className="dashboard-heading" id="resources-title">Your resources</h2>
        <div className="resource-filter" role="group" aria-label="Filter resources">
          <button type="button" aria-pressed={!savedOnly} onClick={() => setSavedOnly(false)}>All resources</button>
          <button type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly(true)}>
            Saved{loaded ? ` (${savedCount})` : ''}
          </button>
        </div>
      </div>
      {!loaded ? <p role="status">Loading your resources…</p> : resources.length ? <div className="dash-resources">
        {resources.map(([id, title, description, url]) => {
          const isSaved = bookmarks.includes(id);
          return <article className="resource" key={id}>
            <div><Link to={url} go={go}>{title}<ArrowUpRight size={17}/></Link><p>{description}</p></div>
            <button type="button" className={'icon-button bookmark' + (isSaved ? ' selected' : '')}
              aria-label={(isSaved ? 'Unsave ' : 'Save ') + title} aria-pressed={isSaved}
              disabled={busy} onClick={() => toggle(id)}><Bookmark size={20}/></button>
          </article>;
        })}
      </div> : <div className="dashboard-empty">
        <Bookmark size={22} aria-hidden="true"/>
        <p>Save a resource to find it here later.</p>
        <button type="button" className="button outline small" onClick={() => setSavedOnly(false)}>Browse resources</button>
      </div>}
    </section>

    <section className="dashboard-section" id="dashboard-profile" aria-labelledby="profile-title" tabIndex={-1}>
      <h2 className="dashboard-heading" id="profile-title">Profile &amp; account</h2>
      <div className="dashboard-profile-grid">
        {loaded ? <form className="profile-card" onSubmit={event => {event.preventDefault(); save();}}>
          <h3>Your profile</h3>
          <label htmlFor="name">Display name</label>
          <input id="name" autoComplete="name" maxLength={100} disabled={busy} value={fields.displayName}
            onChange={event => edit({displayName: event.target.value, focus: fields.focus})}/>
          <label htmlFor="focus">What would you like to explore?</label>
          <textarea id="focus" maxLength={240} rows={3} disabled={busy} value={fields.focus}
            onChange={event => edit({displayName: fields.displayName, focus: event.target.value})}/>
          <p className="hint">Keep this general. Don’t enter case details, children’s information, passwords, or other sensitive data.</p>
          <div className="form-actions">
            <button className="button" disabled={busy} type="submit">{busy ? 'Saving…' : 'Save profile'} <Check size={16}/></button>
            <span role="status">{draft ? 'Unsaved changes' : saved}</span>
          </div>
        </form> : <div className="profile-card"><p role="status">Loading your profile…</p></div>}
        <aside className="account-card" aria-label="Your account">
          <h3>Your account</h3>
          <p className="email">{user.email}</p>
          <a href="https://myaccount.google.com/security" target="_blank" rel="noreferrer">
            <ShieldCheck size={16}/> Manage Google security <ArrowUpRight size={14}/>
          </a>
          <div className="dashboard-account-actions">
            <button type="button" className="button outline small" disabled={busy} onClick={logout}><LogOut size={16}/> Sign out</button>
            {loaded && <button type="button" className="text-button clear-data" disabled={busy} onClick={clear}>
              Clear my dashboard data
            </button>}
          </div>
        </aside>
      </div>
    </section>

    {children && <section className="dashboard-section" id="dashboard-admin" aria-labelledby="admin-title" tabIndex={-1}>
      <h2 className="dashboard-heading" id="admin-title">Admin tools</h2>
      {children}
    </section>}
  </div>;
}
