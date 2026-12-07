import React, { useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Compass,
  Cpu,
  Flame,
  FolderKanban,
  Home,
  Info,
  Menu,
  Moon,
  Plus,
  PlusSquare,
  Search,
  Settings,
  Sun,
  Undo2,
  User,
  Users,
  X,
} from 'lucide-react';
import { usePinterest } from '../context/PinterestContext';
import { Logo } from './Logo';
import { SaveToBoardModal } from './SaveToBoardModal';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/create', label: 'Create', icon: PlusSquare },
  { to: '/boards', label: 'Your Boards', icon: FolderKanban },
  { to: '/saved', label: 'Saved Pins', icon: Bookmark },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/trending', label: 'Trending', icon: Flame },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/dsa-lab', label: 'DSA Lab', icon: Cpu, badge: '4 DS' },
  { to: '/about', label: 'About Project', icon: Info },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Layout({ children }) {
  const {
    theme,
    toggleTheme,
    currentUser,
    notifications,
    markAllNotificationsRead,
    toast,
    addSearchHistory,
    searchHistory,
    searchHashTable,
    undoStack,
    undoLastAction,
  } = usePinterest();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;
  const undoCount = undoStack.size();
  const topUndoAction = undoStack.peek();

  const searchSuggestions = useMemo(() => {
    const clean = quickQuery.trim().toLowerCase();
    const keys = searchHashTable.getAllKeys();
    if (!clean) {
      return ['minimalist', 'japandi', 'easy dinners', 'algorithms', 'india', 'ceramics'];
    }
    return keys.filter((k) => k.includes(clean)).slice(0, 6);
  }, [quickQuery, searchHashTable]);

  const executeSearch = (term) => {
    const q = String(term || '').trim();
    if (q) addSearchHistory(q);
    setSearchFocused(false);
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-scrim ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <NavLink to="/" onClick={() => setMobileOpen(false)}>
            <Logo />
          </NavLink>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>

          {/* Pinterest Rounded Search Bar with Dropdown */}
          <div className="topbar-search-wrap">
            <form
              className="topbar-search"
              onSubmit={(e) => {
                e.preventDefault();
                executeSearch(quickQuery);
              }}
            >
              <Search size={18} className="topbar-search-icon" />
              <input
                type="text"
                placeholder="Search for recipes, architecture, fashion, algorithms..."
                value={quickQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setQuickQuery(e.target.value)}
              />
              {quickQuery && (
                <button
                  type="button"
                  className="topbar-search-clear"
                  onClick={() => setQuickQuery('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </form>

            {searchFocused && (
              <div className="search-dropdown">
                {searchHistory.length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
                      Recent searches
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {searchHistory.slice(0, 6).map((term) => (
                        <button
                          key={term}
                          type="button"
                          className="tag-badge"
                          onMouseDown={() => {
                            setQuickQuery(term);
                            executeSearch(term);
                          }}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
                    Hash Table Suggestions
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {searchSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className="tag-badge red-badge"
                        onMouseDown={() => {
                          setQuickQuery(s);
                          executeSearch(s);
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Topbar Right Actions */}
          <div className="topbar-actions">
            {/* Stack-backed Undo Button */}
            <button
              type="button"
              className="undo-btn"
              disabled={undoCount === 0}
              onClick={undoLastAction}
              title={
                topUndoAction
                  ? `Undo: ${topUndoAction.label}`
                  : 'Undo Stack is empty'
              }
            >
              <Undo2 size={16} />
              <span>Undo</span>
              {undoCount > 0 && <span className="undo-count">{undoCount}</span>}
            </button>

            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => navigate('/create')}
            >
              <Plus size={16} /> Create Pin
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileMenuOpen(false);
                }}
                aria-label="Notifications"
              >
                <Bell size={19} />
                {unreadCount > 0 && <span className="unread-dot" />}
              </button>

              {notifOpen && (
                <div className="popover-menu">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>
                      Updates ({unreadCount} new)
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={markAllNotificationsRead}
                    >
                      Mark read
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        style={{
                          padding: 10,
                          borderRadius: 12,
                          background: n.read ? 'transparent' : 'var(--brand-red-soft)',
                          border: '1px solid var(--border-subtle)',
                          fontSize: 12.5,
                        }}
                      >
                        <div>{n.message}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                          {new Date(n.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar Menu */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="icon-btn"
                style={{ padding: 4 }}
                onClick={() => {
                  setProfileMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label="User Profile Menu"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  style={{ width: 32, height: 32, borderRadius: '50%' }}
                />
              </button>

              {profileMenuOpen && (
                <div className="popover-menu" style={{ width: 220 }}>
                  <div style={{ paddingBottom: 10, borderBottom: '1px solid var(--border-subtle)', marginBottom: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{currentUser.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{currentUser.username}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/profile');
                      }}
                    >
                      <User size={15} /> Profile
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/saved');
                      }}
                    >
                      <Bookmark size={15} /> Saved Pins
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/dsa-lab');
                      }}
                    >
                      <Cpu size={15} /> DSA Lab
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/about');
                      }}
                    >
                      <Info size={15} /> About Project
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/settings');
                      }}
                    >
                      <Settings size={15} /> Settings
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>

      <SaveToBoardModal />

      {toast && (
        <div className={`toast-banner ${toast.type}`}>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
