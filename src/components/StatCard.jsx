// ============================================================
// StatCard.jsx — Carte de statistique
//
// Affiche un chiffre clé avec une icône et un label.
// Utilisé sur le Dashboard pour les 4 stats principales.
// ============================================================

export default function StatCard({ icone, label, valeur, couleur, unite }) {
  // Couleur par défaut si aucune couleur n'est passée
  const couleurFinale = couleur || '#6366F1'

  return (
    <div
      className="rf-card"
      style={{
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        flex: 1,
      }}
    >
      {/* Icône avec fond coloré */}
      <div style={{
        width: 38,
        height: 38,
        borderRadius: 10,
        flexShrink: 0,
        background: couleurFinale + '20',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <span style={{ color: couleurFinale, display: 'flex', alignItems: 'center' }}>
          {icone}
        </span>
      </div>

      {/* Valeur et label */}
      <div>
        <div style={{
          fontSize: 22,
          fontWeight: 700,
          color: couleurFinale,
          lineHeight: 1,
        }}>
          {valeur}
          {/* Unité optionnelle (ex: %) */}
          {unite && (
            <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-secondary)', marginLeft: 2 }}>
              {unite}
            </span>
          )}
        </div>
        <div style={{
          fontSize: 11,
          fontWeight: 600,
          color: 'var(--text-muted)',
          marginTop: 3,
          textTransform: 'uppercase',
          letterSpacing: '0.4px',
        }}>
          {label}
        </div>
      </div>
    </div>
  )
}
