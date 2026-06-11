import { useState } from 'react';
import { Bell, ChevronDown, Search, User } from 'lucide-react';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div>
        <p className="eyebrow">Panel diario</p>
        <h1>Vida</h1>
      </div>

      <div className="navbar-actions">
        <label className="search-box">
          <Search size={18} aria-hidden="true" />
          <input type="search" placeholder="Buscar modulo, tarea o meta" />
        </label>

        <button className="icon-button" type="button" aria-label="Ver alertas">
          <Bell size={19} aria-hidden="true" />
        </button>

        <div className="dropdown">
          <button
            className="profile-button"
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <User size={18} />
            <span>Juan</span>
            <ChevronDown size={16} />
          </button>

          {isMenuOpen && (
            <div className="dropdown-menu">
              <button type="button">Mi perfil</button>
              <button type="button">Configuracion</button>
              <button type="button">Cerrar sesion</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;