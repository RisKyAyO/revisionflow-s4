// ============================================================
// Sidebar.jsx — Barre de navigation latérale
//
// Affichée à gauche sur desktop (cachée sur mobile).
// Contient : logo, widget séances, navigation, profil utilisateur.
// ============================================================

import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Calendar, BookOpen, BarChart3, Settings, Zap, Upload, ClipboardList, LogOut } from 'lucide-react'

// Liste des liens de navigation principaux
const LIENS_NAV = [
  { icon: <LayoutDashboard size={15} />, label: 'Tableau de bord', chemin: '/dashboard' },
  { icon: <Calendar size={15} />,        label: 'Planning',         chemin: '/planning' },
  { icon: <Upload size={15} />,          label: 'Importer',         chemin: '/import' },
  { icon: <BookOpen size={15} />,        label: 'Mes matières',     chemin: '/matieres' },
  { icon: <ClipboardList size={15} />,   label: 'Devoirs',          chemin: '/devoirs' },
  { icon: <BarChart3 size={15} />,       label: 'Statistiques',     chemin: '/statistiques' },
  { icon: <Settings size={15} />,        label: 'Paramètres',       chemin: '/parametres' },
]

// Composant pour un lien de navigation
function LienNav({ item, estActif }) {
  // Style différent selon si le lien est actif ou non
  const styleContenu = {
    display: 'flex',
    alignItems: 'center',
    gap: 9,
    padding: '8px 10px',
    borderRadius: 9,
    marginBottom: 2,
    background: estActif ? 'rgba(99,102,241,0.1)' : 'transparent',
    color: estActif ? 'var(--primary)' : 'var(--text-secondary)',
    fontWeight: estActif ? 600 : 500,
    fontSize: 13,
    cursor: 'pointer',
    transition: 'background 0.15s ease, color 0.15s ease',
  }

  return (
    <NavLink to={item.chemin} style={{ textDecoration: 'none' }}>
      <div style={styleContenu}>
        <span style={{ display: 'flex', alignItems: 'center', opacity: estActif ? 1 : 0.6 }}>
          {item.icon}
        </span>
        <span className="sidebar-label">{item.label}</span>
      </div>
    </NavLink>
  )
}

export default function Sidebar({ sessionsSemaine, sessionsTerminees, utilisateur, onLogout }) {
  const location = useLocation()

  // Calculer le pourcentage de l'objectif hebdomadaire
  let pourcent = 0
  if (sessionsSemaine > 0) {
    pourcent = Math.round((sessionsTerminees / sessionsSemaine) * 100)
  }

  // Vérifier si un lien correspond à la page actuelle
  function estActif(chemin) {
    if (chemin === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard'
    }
    return location.pathname === chemin
  }

  // Récupérer le nom et l'initiale de l'utilisateur
  const displayName = utilisateur?.user_metadata?.display_name || ''
  const email = utilisateur?.email || ''
  const nomAffiche = displayName || email
  const initiale = nomAffiche.charAt(0).toUpperCase()

  // Fonction de déconnexion
  async function handleLogout() {
    const confirme = confirm('Se déconnecter ?')
    if (!confirme) return
    onLogout?.()
  }

  return (
    <aside
      className="sidebar-full"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: 'var(--sidebar-width)',
        height: '100vh',
        background: 'var(--card)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 100,
      }}
    >
      {/* ── Logo ── */}
      <div style={{ padding: '18px 14px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            background: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Zap size={15} color="#fff" fill="#fff" />
          </div>
          <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-primary)' }}>
            Revision<span style={{ color: 'var(--primary)' }}>Flow</span>
          </span>
        </div>
      </div>

      {/* ── Widget : séances de la semaine ── */}
      <div style={{ padding: '0 10px 14px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: '#FFF8F2',
          border: '1px solid rgba(234,108,0,0.22)',
          borderRadius: 10,
          padding: '8px 11px',
        }}>
          {/* Icône flamme */}
          <svg
            width="18" height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#EA6C00"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flexShrink: 0 }}
          >
            <path d="M12 2C9.5 5 7 7.5 7 11a5 5 0 0 0 10 0c0-2.5-1-4.5-3-7 0 2-1.5 3.5-2.5 4.5C12 7 12 4 12 2z"/>
          </svg>

          {/* Nombre de séances */}
          <div>
            <div style={{ fontSize: 17, fontWeight: 900, color: '#EA6C00', lineHeight: 1 }}>
              {sessionsTerminees}
            </div>
            <div style={{ fontSize: 10, fontWeight: 600, color: '#D97706', marginTop: 1 }}>
              faites cette semaine
            </div>
          </div>

          {/* Pourcentage de l'objectif */}
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#EA6C00' }}>{pourcent}%</div>
            <div style={{ fontSize: 9, color: '#D97706', fontWeight: 600 }}>objectif</div>
          </div>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, padding: '0 8px', overflowY: 'auto' }}>
        <div style={{
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: '0.9px',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          padding: '0 10px 6px',
        }}>
          Principal
        </div>

        {LIENS_NAV.map(function(item) {
          return (
            <LienNav key={item.chemin} item={item} estActif={estActif(item.chemin)} />
          )
        })}
      </nav>

      {/* ── Profil utilisateur (bas de sidebar) ── */}
      <div style={{ padding: '10px 10px 14px', borderTop: '1px solid var(--border)' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          padding: '8px 10px',
          borderRadius: 10,
        }}>
          {/* Avatar avec initiale */}
          <div style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366F1, #A78BFA)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 13,
            fontWeight: 800,
            color: '#fff',
            flexShrink: 0,
          }}>
            {initiale}
          </div>

          {/* Nom et rôle */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--text-primary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {nomAffiche}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Étudiant · ISEP</div>
          </div>

          {/* Bouton déconnexion */}
          <button
            onClick={handleLogout}
            title="Se déconnecter"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              padding: 4,
              borderRadius: 6,
              transition: 'color 0.15s ease',
              flexShrink: 0,
            }}
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  )
}
