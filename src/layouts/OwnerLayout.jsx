import { Outlet, NavLink } from 'react-router-dom';
import { useOwnerLayoutData } from '@/hooks/useOwnerLayoutData';
import ApperIcon from '@/components/ApperIcon';
import UserMenu from '@/components/UserMenu';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import '@/theme.css';

export default function OwnerLayout() {
  const { navItems, displayName } = useOwnerLayoutData();

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span className="brand-name">BookLeaf Royalty</span>
        </div>
        <nav className="nav" aria-label="Main">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
              title={item.label}
            >
              <ApperIcon name={item.icon || "Circle"} size={18} />
              <span className="label">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">{displayName}</div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-title">BookLeaf Royalty</div>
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
