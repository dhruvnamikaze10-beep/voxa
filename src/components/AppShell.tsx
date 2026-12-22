import { NavLink, Outlet, useLocation } from 'react-router-dom';
import TopBar from './TopBar';
import './AppShell.css';

/** `desktopOnly` items are hidden from the mobile bottom bar (Settings is reachable from Profile). */
const NAV = [
  { to: '/learn', label: 'Learn', icon: '🏠', desktopOnly: false },
  { to: '/practice', label: 'Practice', icon: '🎯', desktopOnly: false },
  { to: '/chat', label: 'Chat', icon: '💬', desktopOnly: false },
  { to: '/leaderboard', label: 'Leagues', icon: '🏅', desktopOnly: false },
  { to: '/shop', label: 'Shop', icon: '🛍️', desktopOnly: false },
  { to: '/profile', label: 'Profile', icon: '👤', desktopOnly: false },
  { to: '/settings', label: 'Settings', icon: '⚙️', desktopOnly: true },
] as const;

/** Layout route for the tabbed screens: sidebar (≥900px) / bottom tabs, sticky stats bar, centred content. */
export default function AppShell() {
  const { pathname } = useLocation();
  const wide = pathname === '/learn';

  return (
    <div className="appshell">
      <a className="appshell-skip" href="#main">
        Skip to content
      </a>

      <nav className="appshell-nav" aria-label="Main">
        <NavLink to="/learn" className="appshell-logo" aria-label="Voxa home">
          <span className="appshell-logo-mark" aria-hidden="true">
            🎙️
          </span>
          <span className="appshell-logo-word">Voxa</span>
        </NavLink>
        <ul className="appshell-links">
          {NAV.map((item) => (
            <li key={item.to} className={item.desktopOnly ? 'appshell-desktop-only' : undefined}>
              <NavLink to={item.to} className={({ isActive }) => 'appshell-link' + (isActive ? ' is-active' : '')}>
                <span className="appshell-link-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="appshell-link-label">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className={'appshell-body' + (wide ? ' appshell-body--wide' : '')}>
        <TopBar />
        <main id="main" className="appshell-main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
