// ============================================================
// SessionCard.jsx — Carte d'une séance de révision
//
// Affiche l'heure, la matière et la durée d'une séance.
// Bouton "Marquer fait" → ouvre une modal pour noter la séance.
// La note influence ensuite la maîtrise de la matière.
// ============================================================

import { useState } from 'react'
import { Check, Clock } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog'

export default function SessionCard({ session, matiere, onMarquerFaite }) {
  const [modalOuverte, setModalOuverte] = useState(false)
  const [note, setNote] = useState(0)

  // Si la matière n'existe pas, on n'affiche rien
  if (!matiere) return null

  // Formater l'heure de la séance (ex: "14:30")
  const heure = format(parseISO(session.date), 'HH:mm', { locale: fr })

  // Couleur de la séance : utiliser la couleur de la matière
  const couleur = matiere.couleur || '#6366F1'

  // Labels pour chaque note (pour guider l'étudiant)
  const labelsNotes = {
    0: 'Évaluez votre compréhension',
    1: 'Très difficile — plus de révisions nécessaires',
    2: 'Difficile — quelques points à revoir',
    3: 'Correct — continuez ainsi',
    4: 'Bien — bonne maîtrise',
    5: 'Excellent — vous maîtrisez le sujet !',
  }

  // Quand l'utilisateur valide la note
  function confirmer() {
    onMarquerFaite(session.id, note)
    setModalOuverte(false)
    setNote(0)
  }

  return (
    <>
      {/* ── Carte de la séance ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '11px 14px',
          borderRadius: 10,
          background: session.terminee ? 'var(--card-elevated)' : 'var(--card)',
          border: session.terminee ? '1px solid var(--border)' : '1px solid ' + couleur + '40',
          boxShadow: session.terminee ? 'none' : 'var(--shadow)',
          opacity: session.terminee ? 0.5 : 1,
          transition: 'opacity 0.2s ease',
        }}
      >
        {/* Point coloré à gauche */}
        <div style={{
          width: 9,
          height: 9,
          borderRadius: '50%',
          background: couleur,
          flexShrink: 0,
        }} />

        {/* Heure */}
        <span style={{
          fontSize: 11,
          fontWeight: 600,
          color: 'var(--text-muted)',
          width: 36,
          flexShrink: 0,
        }}>
          {heure}
        </span>

        {/* Nom de la matière et durée */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13,
            fontWeight: 700,
            color: session.terminee ? 'var(--text-secondary)' : 'var(--text-primary)',
            textDecoration: session.terminee ? 'line-through' : 'none',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {matiere.nom}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 3 }}>
            <Clock size={10} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{session.duree} min</span>
          </div>
        </div>

        {/* Bouton ou icône selon l'état */}
        <div>
          {session.terminee ? (
            // Séance terminée : afficher une coche verte
            <div style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'rgba(14,165,176,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Check size={13} style={{ color: 'var(--success)' }} />
            </div>
          ) : (
            // Séance non terminée : bouton pour la valider
            <Button variant="secondary" size="sm" onClick={() => setModalOuverte(true)}>
              Marquer fait
            </Button>
          )}
        </div>
      </div>

      {/* ── Modal de notation ── */}
      <Dialog open={modalOuverte} onOpenChange={setModalOuverte}>
        <DialogContent style={{ maxWidth: 380 }}>
          <DialogHeader>
            <DialogTitle>Comment s'est passée la séance ?</DialogTitle>
          </DialogHeader>

          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            {/* Emoji et nom de la matière */}
            <div style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              background: matiere.couleur + '20',
              border: '2px solid ' + matiere.couleur + '40',
              margin: '0 auto 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 22,
            }}>
              {matiere.emoji}
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600 }}>
              {matiere.nom}
            </p>

            {/* Boutons de note de 1 à 5 */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 20 }}>
              {[1, 2, 3, 4, 5].map(function(n) {
                const estSelectionne = n <= note
                return (
                  <button
                    key={n}
                    onClick={() => setNote(n)}
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      border: '2px solid ' + (estSelectionne ? 'var(--primary)' : 'var(--border)'),
                      background: estSelectionne ? 'var(--primary)' : 'var(--card)',
                      cursor: 'pointer',
                      color: estSelectionne ? '#fff' : 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: 14,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {n}
                  </button>
                )
              })}
            </div>

            {/* Description de la note sélectionnée */}
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
              {labelsNotes[note]}
            </p>
          </div>

          <DialogFooter>
            <Button variant="secondary" onClick={() => setModalOuverte(false)}>Annuler</Button>
            <Button variant="default" onClick={confirmer} disabled={note === 0}>
              <Check size={13} />
              Confirmer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
