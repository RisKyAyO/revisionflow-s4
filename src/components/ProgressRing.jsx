// ============================================================
// ProgressRing.jsx — Anneau de progression circulaire SVG
//
// Affiche un cercle SVG avec une progression en pourcentage.
// Exemple : <ProgressRing valeur={75} taille={56} couleur="#6366F1" />
// ============================================================

export default function ProgressRing({ valeur, taille, epaisseur, couleur }) {
  // Valeurs par défaut si non fournies
  const v = valeur || 0
  const t = taille || 52
  const ep = epaisseur || 4
  const c = couleur || '#6366F1'

  // Calcul du rayon et de la circonférence du cercle
  const rayon = (t - ep) / 2
  const circonference = 2 * Math.PI * rayon

  // La partie "remplie" de l'anneau correspond au pourcentage
  const partieVide = circonference - (v / 100) * circonference

  return (
    // rotate(-90deg) pour que la progression commence en haut
    <svg width={t} height={t} style={{ transform: 'rotate(-90deg)' }}>

      {/* Cercle de fond (gris clair) */}
      <circle
        cx={t / 2}
        cy={t / 2}
        r={rayon}
        fill="none"
        stroke="var(--border)"
        strokeWidth={ep}
      />

      {/* Cercle de progression (coloré) */}
      <circle
        cx={t / 2}
        cy={t / 2}
        r={rayon}
        fill="none"
        stroke={c}
        strokeWidth={ep}
        strokeDasharray={circonference}
        strokeDashoffset={partieVide}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
      />
    </svg>
  )
}
