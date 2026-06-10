import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { supabase } from '../supabase'

const TITRES_PAGES = {
  '/dashboard':    'Tableau de bord',
  '/planning':     'Planning',
  '/matieres':     'Mes matières',
  '/devoirs':      'Devoirs',
  '/import':       'Import',
  '/statistiques': 'Statistiques',
  '/parametres':   'Paramètres',
}

export default function Topbar({ pathname, utilisateur, syncEnCours }) {
  const titre = TITRES_PAGES[pathname] || 'RevisionFlow'
  const dateAujourdhui = format(new Date(), "EEEE d MMMM yyyy", { locale: fr })
  const dateFormatee = dateAujourdhui.charAt(0).toUpperCase() + dateAujourdhui.slice(1)

  // Prénom ou email de l'utilisateur
  const displayName = utilisateur?.user_metadata?.display_name || ''
  const nomAffiche  = displayName || utilisateur?.email || ''
  const initiale    = nomAffiche.charAt(0).toUpperCase()

  async function seDeconnecter() {
    if (!confirm('Se déconnecter ?')) return
    await supabase.auth.signOut()
  }

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(255,255,255,0.82)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
        padding: '0 32px',
        height: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        boxShadow: '0 1px 0 var(--border)',
      }}
    >
      {/* Titre de la page */}
      <h1 className="page-title" style={{ fontSize: 20 }}>{titre}</h1>

      {/* Zone droite */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>

        {/* Date */}
        <span className="caption" style={{ fontSize: 13 }}>{dateFormatee}</span>

        {/* Indicateur sync */}
        {syncEnCours && (
          <span style={{ fontSize: 12, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              width: 8, height: 8,
              borderRadius: '50%',
              background: 'var(--primary)',
              animation: 'pulse 1.5s infinite',
              display: 'inline-block',
            }} />
            Sync...
          </span>
        )}

        {/* Avatar + nom */}
        {utilisateur && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32,
              borderRadius: '50%',
              background: 'var(--primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 13, color: '#fff',
              flexShrink: 0,
            }}>
              {initiale}
            </div>
            <span style={{
              fontSize: 13,
              color: 'var(--text-secondary)',
              maxWidth: 140,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {displayName || utilisateur.email}
            </span>
          </div>
        )}

        {/* Bouton déconnexion */}
        <button
          onClick={seDeconnecter}
          className="rf-btn rf-btn-secondary"
          style={{ padding: '6px 12px', fontSize: 12 }}
          title="Se déconnecter"
        >
          Déconnexion
        </button>
      </div>
    </header>
  )
}
