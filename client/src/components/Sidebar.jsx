import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/helpers';
import {
  MdDashboard,
  MdRestaurantMenu,
  MdReceipt,
  MdTableRestaurant,
  MdInventory,
  MdBarChart,
  MdPeople,
  MdLogout,
} from 'react-icons/md';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout, isAdmin, isManager } = useAuth();
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', icon: MdDashboard, path: '/dashboard', roles: null },
    { label: 'Menu', icon: MdRestaurantMenu, path: '/menu', roles: null },
    { label: 'Orders', icon: MdReceipt, path: '/orders', roles: null },
    { label: 'Tables', icon: MdTableRestaurant, path: '/tables', roles: null },
    { label: 'Inventory', icon: MdInventory, path: '/inventory', roles: ['admin', 'manager'] },
    { label: 'Sales', icon: MdBarChart, path: '/sales', roles: ['admin', 'manager'] },
    { label: 'Employees', icon: MdPeople, path: '/employees', roles: ['admin'] },
  ];

  const filteredNav = navItems.filter(
    (item) => !item.roles || item.roles.includes(user?.role)
  );

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">☕</div>
          <div className="sidebar-brand">
            <h2>Café Manager</h2>
            <span>Management System</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-nav-label">Main Menu</span>
          {filteredNav.slice(0, 4).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
              onClick={onClose}
            >
              <item.icon className="nav-icon" />
              <span>{item.label}</span>
            </NavLink>
          ))}

          {(isAdmin || isManager) && (
            <>
              <span className="sidebar-nav-label">Management</span>
              {filteredNav.slice(4).map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                  onClick={onClose}
                >
                  <item.icon className="nav-icon" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {getInitials(user?.name)}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name || 'User'}</div>
              <div className="sidebar-user-role">{user?.role || 'Staff'}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <MdLogout />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
