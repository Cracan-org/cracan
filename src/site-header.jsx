import React, {useRef, useState} from 'react';
import {ArrowUpRight, Bookmark, HandHeart, LayoutDashboard, Menu, Share2, ShieldCheck, UserRound, X} from 'lucide-react';
import {Link} from './pages';

const siteLinks = [
  ['/help', 'Get help'],
  ['/es/ayuda', 'Español', {hrefLang: 'es', lang: 'es'}],
  ['/volunteer', 'Volunteer'],
  ['/events', 'Events'],
  ['/chapters', 'Chapters'],
  ['/#community', 'Community'],
  ['/#about', 'About'],
];

const dashboardLinks = [
  ['dashboard-overview', 'Overview', LayoutDashboard],
  ['dashboard-involvement', 'Your involvement', HandHeart],
  ['dashboard-share', 'Share with a neighbor', Share2],
  ['dashboard-resources', 'Your resources', Bookmark],
  ['dashboard-profile', 'Profile & account', UserRound],
  ['dashboard-admin', 'Admin tools', ShieldCheck],
];

export function SiteHeader({brand, Mark, user, ready, busy, dashboard, isAdmin, go, login}) {
  const drawer = useRef(null);
  const [open, setOpen] = useState(false);

  function openMenu() {
    drawer.current.showModal();
    setOpen(true);
  }

  function closeMenu() {
    drawer.current.close();
    setOpen(false);
  }

  function navigateFromMenu(path) {
    closeMenu();
    go(path);
  }

  function jumpToSection(event, id) {
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    closeMenu();
    section.focus({preventScroll: true});
    section.scrollIntoView();
  }

  const links = navigate => siteLinks.map(([to, title, attributes]) =>
    <Link key={to} to={to} go={navigate} {...attributes}>{title}</Link>);

  return <header className="site-header">
    <div className="nav wrap">
      <button type="button" className={'site-menu-toggle icon-button' + (dashboard ? ' dashboard-menu-toggle' : '')}
        aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} aria-controls="site-drawer" onClick={openMenu}>
        <Menu size={22} aria-hidden="true"/>
      </button>
      <Link className="wordmark" to="/" go={go}><Mark/>{brand.name}</Link>
      <nav className="site-nav" aria-label="Main navigation">{links(go)}</nav>
      {user ? <Link className="button small header-account" to="/dashboard" go={go}
        aria-current={dashboard ? 'page' : undefined}>My dashboard <ArrowUpRight size={16}/></Link>
        : <button type="button" className="button small header-account" disabled={!ready || busy} onClick={() => login()}>
          {ready ? 'Sign in' : 'Loading…'} <ArrowUpRight size={16}/>
        </button>}
    </div>
    <dialog ref={drawer} id="site-drawer" className="site-drawer" aria-labelledby="drawer-title"
      onClose={() => setOpen(false)} onClick={event => {if (event.target === event.currentTarget) closeMenu();}}>
      <div className="drawer-body">
        <div className="drawer-heading">
          <h2 id="drawer-title">{dashboard ? 'Dashboard menu' : 'Site menu'}</h2>
          <button type="button" className="icon-button" aria-label="Close menu" onClick={closeMenu} autoFocus>
            <X size={22} aria-hidden="true"/>
          </button>
        </div>
        {dashboard && <nav className="drawer-nav" aria-label="Dashboard sections">
          {dashboardLinks.filter(([id]) => id !== 'dashboard-admin' || isAdmin).map(([id, title, Icon]) =>
            <a key={id} href={'#' + id} onClick={event => jumpToSection(event, id)}>
              <Icon size={19} aria-hidden="true"/>{title}
            </a>)}
        </nav>}
        <nav className="drawer-nav drawer-site-links" aria-label="Site pages">{links(navigateFromMenu)}</nav>
      </div>
    </dialog>
  </header>;
}
