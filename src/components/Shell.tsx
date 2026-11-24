import { NavLink, useLocation } from 'react-router-dom'
import { Bell, ChevronDown, CircleHelp, LogOut, MessageCircleMore, MessageSquare, Search, Settings, Users, UserRound, UsersRound } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import type { ReactNode } from 'react'

function InitialAvatar({ name, url, size = 'md' }: { name?: string | null; url?: string | null; size?: 'sm' | 'md' | 'lg' }) {
  return <div className={`avatar avatar-${size}`}>{url ? <img src={url} alt="" /> : <span>{(name || '?').slice(0, 1).toUpperCase()}</span>}</div>
}

export { InitialAvatar }

export default function Shell({ children }: { children: ReactNode }) {
  const { profile, user, signOut } = useAuth()
  const location = useLocation()
  const navItems = [
    { to: '/dashboard', label: 'Messages', icon: MessageSquare },
    { to: '/friends', label: 'Friends', icon: Users },
    { to: '/groups', label: 'Groups', icon: UsersRound },
  ]
  return <div className="app-shell">
    <aside className="app-sidebar">
      <NavLink to="/dashboard" className="brand"><span className="brand-mark"><MessageCircleMore size={19} /></span><span>orbit<span className="brand-dot">.</span><small>YOUR SPACE TO CONNECT</small></span></NavLink>
      <button className="workspace-switch"><span className="workspace-icon">O</span><span className="workspace-text"><b>Personal space</b><small>Free workspace</small></span><ChevronDown size={15} /></button>
      <div className="side-search"><Search size={15} /><input placeholder="Search anything" onKeyDown={e => { if (e.key === 'Enter') window.location.href = '/friends' }} /><kbd>⌘ K</kbd></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="primary-nav">{navItems.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/dashboard'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={17} /><span>{label}</span>{label === 'Messages' && <span className="nav-pulse" />}</NavLink>)}</nav>
      <div className="sidebar-section-title"><span>YOUR SPACE</span><button title="Create a group" onClick={() => window.location.href = '/groups'}>+</button></div>
      <NavLink to="/groups" className={`nav-link subtle ${location.pathname === '/groups' ? 'active' : ''}`}><span className="hash-icon">#</span><span>Explore groups</span></NavLink>
      <div className="sidebar-bottom">
        <div className="sidebar-tip"><div className="tip-orb">✦</div><b>Good conversations<br />start here.</b><small>Find your people and make a connection.</small><NavLink to="/friends">Find friends <span>↗</span></NavLink></div>
        <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Settings size={17} /><span>Settings</span></NavLink>
        <button className="nav-link help-link"><CircleHelp size={17} /><span>Help & feedback</span></button>
        <div className="profile-mini"><NavLink to="/profile" className="profile-link"><InitialAvatar name={profile?.full_name || user?.email} url={profile?.avatar_url} /><span className="profile-meta"><b>{profile?.full_name || 'Your profile'}</b><small>@{profile?.username || 'new-member'}</small></span></NavLink><button className="icon-button logout-button" aria-label="Log out" title="Log out" onClick={() => void signOut()}><LogOut size={16} /></button></div>
      </div>
    </aside>
    <main className="app-main">{children}</main>
    <div className="mobile-nav"><NavLink to="/dashboard"><MessageSquare size={19} /><span>Chats</span></NavLink><NavLink to="/friends"><Users size={19} /><span>Friends</span></NavLink><NavLink to="/groups"><UsersRound size={19} /><span>Groups</span></NavLink><NavLink to="/profile"><UserRound size={19} /><span>Profile</span></NavLink></div>
  </div>
}
