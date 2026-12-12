
import { NavLink } from 'react-router-dom'

const links = [
  { path: '/', label: 'Tableau de bord', icon: '▦' },
  { path: '/stock', label: 'Gestion des stocks', icon: '▤' },
  { path: '/clients', label: 'Clients', icon: '♙' },
  { path: '/suppliers', label: 'Fournisseurs', icon: '♧' },
  { path: '/orders', label: 'Commandes', icon: '▣' },
  { path: '/statistics', label: 'Statistiques', icon: '▥' },
]

function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="brand">
        <div className="brand-icon">I</div>
        <span>INDUSTRIAL<span className="orange">.</span></span>
      </div>

      <div className="menu-label">MENU PRINCIPAL</div>

      <nav className="menu">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === '/'}
          >
            <span>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="menu-label settings-label">
        CONFIGURATION
      </div>

      <nav className="menu">
        <NavLink to="/settings">
          <span>⚙</span>
          Paramètres
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <div className="avatar">AD</div>
        <div>
          <strong>Administrateur</strong>
          <small>Mon entreprise</small>
        </div>
      </div>

    </aside>
  )
}

export default Sidebar
