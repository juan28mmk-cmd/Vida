import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, Sparkles, X } from 'lucide-react';
import { navigationItems } from '../data/navigation.js';

function Sidebar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <aside className={isMenuOpen ? 'sidebar sidebar-open' : 'sidebar'}>
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={20} aria-hidden="true" />
          </div>
          <div className="brand-copy">
            <strong>Vida</strong>
            <span>Dashboard personal</span>
          </div>
        </div>

        <button
          className="menu-toggle"
          type="button"
          aria-label={isMenuOpen ? 'Cerrar menu principal' : 'Abrir menu principal'}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((currentValue) => !currentValue)}
        >
          {isMenuOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </div>

      <nav
        className={isMenuOpen ? 'sidebar-nav sidebar-nav-open' : 'sidebar-nav'}
        aria-label="Modulos principales"
      >
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              className={({ isActive }) =>
                isActive ? 'nav-link nav-link-active' : 'nav-link'
              }
              end={item.path === '/'}
              key={item.path}
              onClick={() => setIsMenuOpen(false)}
              to={item.path}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
