import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useOwnerLayoutData } from '@/hooks/useOwnerLayoutData';
import ApperIcon from '@/components/ApperIcon';
import UserMenu from '@/components/UserMenu';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import '@/theme.css';

const BOOKLEAF_LOGO = 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20360%20162%22%3E%3Crect%20width%3D%22360%22%20height%3D%22162%22%20fill%3D%22%23fff%22%2F%3E%3Crect%20x%3D%2218%22%20y%3D%2227%22%20width%3D%2284%22%20height%3D%2284%22%20fill%3D%22%23f16876%22%2F%3E%3Cpath%20d%3D%22M67%2042%20L48%2096%22%20stroke%3D%22%23fff%22%20stroke-width%3D%225%22%20stroke-linecap%3D%22round%22%2F%3E%3Ctext%20x%3D%22116%22%20y%3D%2272%22%20font-family%3D%22Avenir%20Next%2C%20Avenir%2C%20Arial%2C%20sans-serif%22%20font-size%3D%2239%22%20font-weight%3D%22300%22%20fill%3D%22%23222%22%3EBookLeaf%3C%2Ftext%3E%3Ctext%20x%3D%22116%22%20y%3D%22108%22%20font-family%3D%22Avenir%20Next%2C%20Avenir%2C%20Arial%2C%20sans-serif%22%20font-size%3D%2234%22%20font-weight%3D%22300%22%20fill%3D%22%23222%22%3EPublishing%3C%2Ftext%3E%3Ctext%20x%3D%2261%22%20y%3D%22139%22%20font-family%3D%22Arial%2C%20sans-serif%22%20font-size%3D%2211%22%20font-weight%3D%22700%22%20letter-spacing%3D%225%22%20fill%3D%22%23111%22%3Ewww.bookleafpub.in%3C%2Ftext%3E%3C%2Fsvg%3E';

export default function OwnerLayout() {
  const { navItems, displayName } = useOwnerLayoutData();
  const [mobileOpen, setMobileOpen] = useState(false);

  function closeMobile() {
    setMobileOpen(false);
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      {mobileOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={closeMobile}
        />
      )}
      <aside className={'sidebar' + (mobileOpen ? ' mobile-open' : '')}>
        <div className="brand">
          <img
            className="bookleaf-logo"
            src={BOOKLEAF_LOGO}
            alt="BookLeaf Publishing"
          />
        </div>
        <nav className="nav" aria-label="Main">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
              title={item.label}
              onClick={closeMobile}
            >
              <ApperIcon name={item.icon || 'Circle'} size={18} />
              <span className="label">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">{displayName}</div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            type="button"
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <ApperIcon name="Menu" size={22} />
          </button>
          <div className="topbar-title">Royalty Management</div>
          <UserMenu />
        </header>
        <main id="main-content">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}