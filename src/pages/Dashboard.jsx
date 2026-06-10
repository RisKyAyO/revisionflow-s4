// ============================================================
// Dashboard.jsx — Page principale de l'application
//
// Affiche :
//   - Un message de bienvenue personnalisé
//   - Les statistiques du jour (séances, matières, examen, progression)
//   - La liste des séances de la semaine
//   - Les cours du jour (importés depuis l'emploi du temps)
//   - La progression par matière (anneaux SVG)
//   - Les prochains examens et devoirs
// ============================================================

import { useState, useEffect } from 'react'
import { format, parseISO, differenceInDays, isSameDay, startOfWeek, addDays, isToday, isBefore } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Search, Plus, MapPin } from 'lucide-react'
import StatCard from '../components/StatCard'
import SessionCard from '../components/SessionCard'
import EmptyState from '../components/EmptyState'
import ProgressRing from '../components/ProgressRing'
import { getMatieres, getExamens, getSessions, saveSessions, saveMatieres, getDevoirs, saveDevoirs, getCours } from '../utils/storage'
import { mettreAJourMaistrise } from '../utils/scheduler'

export default function Dashboard({ utilisateur }) {
  // --- États React : les données chargées depuis le localStorage ---
  const [matieres, setMatieres] = useState([])
  const [examens, setExamens] = useState([])
  const [sessions, setSessions] = useState([])
  const [devoirs, setDevoirs] = useState([])
  const [cours, setCours] = useState([])

  // Jour sélectionné dans le sélecteur de semaine (par défaut = aujourd'hui)
  const [jourSelectionne, setJourSelectionne] = useState(new Date())

  // Charger les données au démarrage du composant
  useEffect(function() {
    setMatieres(getMatieres())
    setExamens(getExamens())
    setSessions(getSessions())
    setDevoirs(getDevoirs())
    setCours(getCours())
  }, [])

  // --- Variables utiles ---
  const aujourd = new Date()
  const heure = aujourd.getHours()

  // Message de salutation selon l'heure
  let salut = 'Bonsoir'
  if (heure < 12) {
    salut = 'Bonjour'
  } else if (heure < 18) {
    salut = 'Bon après-midi'
  }

  // Récupérer le prénom depuis le profil Supabase
  let prenom = 'là'
  if (utilisateur?.user_metadata?.display_name) {
    prenom = utilisateur.user_metadata.display_name.split(' ')[0]
  } else if (utilisateur?.email) {
    prenom = utilisateur.email.split('@')[0]
  }

  // --- Calculs pour les statistiques ---
  const sessionsDuJour = sessions.filter(function(s) {
    return isSameDay(parseISO(s.date), jourSelectionne)
  })

  const sessionsDaujourdhui = sessions.filter(function(s) {
    return isSameDay(parseISO(s.date), aujourd)
  })

  const sessionsDaujourdhuiTerminees = sessionsDaujourdhui.filter(function(s) {
    return s.terminee
  }).length

  const totalSessions = sessions.length
  const totalTerminees = sessions.filter(function(s) { return s.terminee }).length

  let tauxCompletion = 0
  if (totalSessions > 0) {
    tauxCompletion = Math.round((totalTerminees / totalSessions) * 100)
  }

  let objPct = 0
  if (sessionsDaujourdhui.length > 0) {
    objPct = Math.round((sessionsDaujourdhuiTerminees / sessionsDaujourdhui.length) * 100)
  }

  // Trouver le prochain examen à venir
  const examensAvenir = examens
    .map(function(e) {
      return { ...e, jours: differenceInDays(parseISO(e.date), aujourd) }
    })
    .filter(function(e) { return e.jours >= 0 })
    .sort(function(a, b) { return a.jours - b.jours })

  const prochainExamen = examensAvenir[0] || null

  // Les 3 prochains examens pour la colonne droite
  const examensProches = examensAvenir.slice(0, 3)

  // Les 5 prochains devoirs non rendus
  const devoirsProches = devoirs
    .filter(function(d) { return !d.termine })
    .sort(function(a, b) { return new Date(a.dateRendu) - new Date(b.dateRendu) })
    .slice(0, 5)

  // --- Fonctions ---

  // Marquer une séance comme terminée et mettre à jour la maîtrise de la matière
  function marquerFaite(sessionId, note) {
    // Trouver la séance et sa matière
    const session = sessions.find(function(s) { return s.id === sessionId })
    if (!session) return

    // Mettre à jour la maîtrise de la matière selon la note
    const matieresMaj = [...matieres]
    const indexMatiere = matieresMaj.findIndex(function(m) { return m.id === session.matiereId })
    if (indexMatiere !== -1) {
      const matMaj = mettreAJourMaistrise(matieresMaj[indexMatiere], note)
      // Ajouter les heures de travail
      matMaj.heuresTotal = (matMaj.heuresTotal || 0) + session.duree / 60
      matieresMaj[indexMatiere] = matMaj
    }

    // Marquer la séance comme terminée
    const sessionsMaj = sessions.map(function(s) {
      if (s.id === sessionId) {
        return { ...s, terminee: true, note: note }
      }
      return s
    })

    // Sauvegarder et mettre à jour l'affichage
    setSessions(sessionsMaj)
    setMatieres(matieresMaj)
    saveSessions(sessionsMaj)
    saveMatieres(matieresMaj)
  }

  // Marquer un devoir comme rendu
  function marquerDevoirFait(id) {
    const devoirsMaj = devoirs.map(function(d) {
      if (d.id === id) {
        return { ...d, termine: true }
      }
      return d
    })
    setDevoirs(devoirsMaj)
    saveDevoirs(devoirsMaj)
  }

  // Retourner la couleur d'un examen selon le nombre de jours restants
  function getCouleurExamen(jours) {
    if (jours < 7)  return 'var(--danger)'    // Moins d'une semaine → rouge
    if (jours < 14) return 'var(--warning)'   // Moins de 2 semaines → orange
    return 'var(--success)'                    // Plus de 2 semaines → vert
  }

  // --- Données pour le sélecteur de semaine ---
  const debutSemaine = startOfWeek(aujourd, { weekStartsOn: 1 })
  const jours7 = Array.from({ length: 7 }, function(_, i) {
    return addDays(debutSemaine, i)
  })

  // Cours du jour sélectionné, triés par heure
  const coursDaujourdhui = cours
    .filter(function(c) { return isSameDay(parseISO(c.debut), aujourd) })
    .sort(function(a, b) { return new Date(a.debut) - new Date(b.debut) })

  // Couleur selon le type de cours (CM, TD, TP...)
  const couleurParType = { CM: '#6366F1', TD: '#0EA5B0', TP: '#0EA5B0', autre: '#7070A8' }

  // --- Icônes SVG pour les StatCards ---
  const iconeEclair = (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  )
  const iconeLivre = (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  )
  const iconeHorloge = (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  )
  const iconeStats = (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  )

  // ============================================================
  // RENDU DU COMPOSANT
  // ============================================================
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* ── En-tête : salutation et boutons ── */}
      <header style={{
        padding: '18px 26px 14px',
        background: 'var(--card)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <div>
          {/* Message de bienvenue personnalisé */}
          <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1.1 }}>
            {salut}, <span style={{ color: 'var(--primary)' }}>{prenom}</span> !
          </div>
          {/* Date du jour */}
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
            {format(aujourd, "EEEE d MMMM yyyy", { locale: fr }).replace(/^\w/, function(c) { return c.toUpperCase() })}
            {' · '}Semaine des révisions
          </div>
        </div>

        {/* Boutons d'action */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="rf-btn rf-btn-secondary rf-btn-sm">
            <Search size={13} />
            Rechercher
          </button>
          <button className="rf-btn rf-btn-primary rf-btn-sm">
            <Plus size={13} />
            Nouvelle séance
          </button>
        </div>
      </header>

      {/* ── Barre de progression : objectif du jour ── */}
      {sessionsDaujourdhui.length > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '9px 26px',
          background: 'rgba(99,102,241,0.05)',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}>
          <span style={{
            fontSize: 11,
            fontWeight: 800,
            color: 'var(--primary)',
            textTransform: 'uppercase',
            flexShrink: 0,
          }}>
            Objectif du jour
          </span>

          {/* Barre de progression */}
          <div style={{
            flex: 1,
            maxWidth: 240,
            height: 7,
            background: 'var(--card-elevated)',
            borderRadius: 4,
            overflow: 'hidden',
            border: '1px solid var(--border)',
          }}>
            <div style={{
              height: '100%',
              width: objPct + '%',
              background: 'linear-gradient(90deg, var(--primary), #A78BFA)',
              borderRadius: 4,
              transition: 'width 1s ease',
            }} />
          </div>

          <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--primary)', flexShrink: 0 }}>
            {sessionsDaujourdhuiTerminees} / {sessionsDaujourdhui.length}
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>séances terminées</span>
        </div>
      )}

      {/* ── Cartes de statistiques ── */}
      <div style={{ display: 'flex', gap: 10, padding: '14px 26px', flexShrink: 0 }}>
        <StatCard
          icone={iconeEclair}
          label="Séances"
          valeur={sessionsDaujourdhui.length}
          couleur="var(--primary)"
        />
        <StatCard
          icone={iconeLivre}
          label="Matières"
          valeur={matieres.length}
          couleur="var(--success)"
        />
        <StatCard
          icone={iconeHorloge}
          label="Prochain exam"
          valeur={prochainExamen ? 'J-' + prochainExamen.jours : '—'}
          couleur="var(--danger)"
        />
        <StatCard
          icone={iconeStats}
          label="Progression"
          valeur={tauxCompletion}
          unite="%"
          couleur="var(--warning)"
        />
      </div>

      {/* ── Corps principal : 2 colonnes ── */}
      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '1fr 310px',
        overflow: 'hidden',
        minHeight: 0,
      }}>

        {/* ── Colonne gauche : semaine + cours + séances ── */}
        <div style={{ overflowY: 'auto', padding: '18px 26px' }}>

          {/* Sélecteur de semaine */}
          <div style={{ marginBottom: 22 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10,
            }}>
              <span className="label-upper">Cette semaine</span>
              <a href="/planning" style={{ fontSize: 11, color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
                Voir tout →
              </a>
            </div>

            {/* 7 boutons jours */}
            <div style={{ display: 'flex', gap: 5 }}>
              {jours7.map(function(jour, i) {
                const sessionsJour = sessions.filter(function(s) {
                  return isSameDay(parseISO(s.date), jour)
                })
                const estSelectionne = isSameDay(jour, jourSelectionne)
                const estAujourd = isToday(jour)

                return (
                  <button
                    key={i}
                    onClick={function() { setJourSelectionne(jour) }}
                    style={{
                      flex: 1,
                      padding: '8px 4px 7px',
                      borderRadius: 11,
                      border: estSelectionne ? 'none' : '1px solid var(--border)',
                      background: estSelectionne ? 'var(--primary)' : 'var(--card)',
                      cursor: 'pointer',
                      textAlign: 'center',
                      boxShadow: estSelectionne ? '0 4px 14px rgba(99,102,241,0.3)' : 'var(--shadow)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {/* Nom du jour (lun, mar...) */}
                    <div style={{
                      fontSize: 9,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: estSelectionne ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
                    }}>
                      {format(jour, 'EEE', { locale: fr })}
                    </div>

                    {/* Numéro du jour */}
                    <div style={{
                      fontSize: 17,
                      fontWeight: 800,
                      marginTop: 2,
                      color: estSelectionne ? '#fff' : estAujourd ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}>
                      {format(jour, 'd')}
                    </div>

                    {/* Points indiquant les séances */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 3, marginTop: 4, minHeight: 5 }}>
                      {sessionsJour.slice(0, 3).map(function(_, idx) {
                        return (
                          <div key={idx} style={{
                            width: 4,
                            height: 4,
                            borderRadius: '50%',
                            background: estSelectionne ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)',
                          }} />
                        )
                      })}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Cours d'aujourd'hui (depuis l'emploi du temps importé) */}
          {coursDaujourdhui.length > 0 && (
            <div style={{ marginBottom: 22 }}>
              <div className="label-upper" style={{ marginBottom: 10 }}>Cours aujourd'hui</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {coursDaujourdhui.map(function(c) {
                  const mat = matieres.find(function(m) { return m.id === c.matiereId })
                  const couleur = couleurParType[c.type] || couleurParType.autre

                  return (
                    <div key={c.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      padding: '8px 12px',
                      borderRadius: 9,
                      background: 'var(--card)',
                      border: '1px solid var(--border)',
                      boxShadow: 'var(--shadow)',
                    }}>
                      {/* Badge type (CM, TD...) */}
                      <span style={{
                        fontSize: 9,
                        fontWeight: 800,
                        padding: '2px 6px',
                        borderRadius: 5,
                        background: couleur + '20',
                        color: couleur,
                        flexShrink: 0,
                      }}>
                        {c.type || 'CM'}
                      </span>

                      {/* Nom du cours */}
                      <span style={{
                        flex: 1,
                        fontSize: 12,
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {mat ? mat.nom : c.titre}
                      </span>

                      {/* Salle */}
                      {c.salle && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10, color: 'var(--text-secondary)', flexShrink: 0 }}>
                          <MapPin size={9} />{c.salle}
                        </span>
                      )}

                      {/* Horaire */}
                      <span style={{ fontSize: 11, color: 'var(--text-secondary)', flexShrink: 0 }}>
                        {format(parseISO(c.debut), 'HH:mm')} – {format(parseISO(c.fin), 'HH:mm')}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Séances du jour sélectionné */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span className="label-upper">
                {isToday(jourSelectionne)
                  ? "Séances — Aujourd'hui"
                  : format(jourSelectionne, 'EEEE d MMMM', { locale: fr })
                }
              </span>
              <span style={{
                fontSize: 10,
                padding: '2px 9px',
                borderRadius: 20,
                background: 'var(--primary-glow)',
                color: 'var(--primary)',
                fontWeight: 800,
              }}>
                {sessionsDuJour.length} prévues
              </span>
            </div>

            {/* Liste des séances ou état vide */}
            {sessionsDuJour.length === 0 ? (
              <EmptyState
                titre="Aucune séance prévue"
                soustitre="Générez votre planning dans la section Planning"
                ctaLabel="Aller au planning"
                onCta={function() { window.location.href = '/planning' }}
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {sessionsDuJour.map(function(session) {
                  const matiere = matieres.find(function(m) { return m.id === session.matiereId })
                  return (
                    <SessionCard
                      key={session.id}
                      session={session}
                      matiere={matiere}
                      onMarquerFaite={marquerFaite}
                    />
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── Colonne droite : matières, examens, devoirs ── */}
        <div style={{
          overflowY: 'auto',
          padding: '16px',
          borderLeft: '1px solid var(--border)',
          background: 'var(--card-elevated)',
        }}>

          {/* Mes matières avec anneaux de progression */}
          {matieres.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span className="label-upper">Mes matières</span>
                <a href="/matieres" style={{ fontSize: 11, color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
                  Tout voir →
                </a>
              </div>

              {/* Grille 2x2 pour les 4 premières matières */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {matieres.slice(0, 4).map(function(mat) {
                  // Calculer la progression de cette matière
                  const sessionsMatiere = sessions.filter(function(s) { return s.matiereId === mat.id })
                  let pct = 0
                  if (sessionsMatiere.length > 0) {
                    const terminees = sessionsMatiere.filter(function(s) { return s.terminee }).length
                    pct = Math.round((terminees / sessionsMatiere.length) * 100)
                  }

                  // Trouver l'examen de cette matière
                  const examenMat = examens.find(function(e) { return e.matiereId === mat.id })
                  let joursAvantExam = null
                  if (examenMat) {
                    joursAvantExam = differenceInDays(parseISO(examenMat.date), aujourd)
                  }

                  return (
                    <div key={mat.id} style={{
                      background: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: 13,
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      boxShadow: 'var(--shadow)',
                      cursor: 'pointer',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    }}>
                      {/* Anneau SVG centré */}
                      <div style={{ position: 'relative', width: 56, height: 56, margin: '0 auto' }}>
                        <ProgressRing valeur={pct} taille={56} epaisseur={4.5} couleur={mat.couleur} />
                        {/* Pourcentage au centre */}
                        <div style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 12,
                          fontWeight: 900,
                          color: mat.couleur,
                        }}>
                          {pct}%
                        </div>
                      </div>

                      {/* Nom de la matière */}
                      <div style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        textAlign: 'center',
                        lineHeight: 1.2,
                      }}>
                        {mat.nom}
                      </div>

                      {/* Compte à rebours de l'examen */}
                      {joursAvantExam !== null && joursAvantExam >= 0 && (
                        <div style={{
                          fontSize: 10,
                          fontWeight: 800,
                          textAlign: 'center',
                          color: getCouleurExamen(joursAvantExam),
                        }}>
                          J-{joursAvantExam}
                        </div>
                      )}
                    </div>
                  )
                })}

                {/* Matières supplémentaires (5ème, 6ème...) en ligne complète */}
                {matieres.slice(4).map(function(mat) {
                  const sessionsMatiere = sessions.filter(function(s) { return s.matiereId === mat.id })
                  let pct = 0
                  if (sessionsMatiere.length > 0) {
                    const terminees = sessionsMatiere.filter(function(s) { return s.terminee }).length
                    pct = Math.round((terminees / sessionsMatiere.length) * 100)
                  }
                  const examenMat = examens.find(function(e) { return e.matiereId === mat.id })
                  let joursAvantExam = null
                  if (examenMat) {
                    joursAvantExam = differenceInDays(parseISO(examenMat.date), aujourd)
                  }

                  return (
                    <div key={mat.id} style={{
                      gridColumn: 'span 2',
                      background: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: 13,
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      boxShadow: 'var(--shadow)',
                    }}>
                      {/* Petit anneau */}
                      <div style={{ position: 'relative', width: 40, height: 40, flexShrink: 0 }}>
                        <ProgressRing valeur={pct} taille={40} epaisseur={4} couleur={mat.couleur} />
                        <div style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 9,
                          fontWeight: 900,
                          color: mat.couleur,
                        }}>
                          {pct}%
                        </div>
                      </div>

                      {/* Nom + examen */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)' }}>
                          {mat.nom}
                        </div>
                        {joursAvantExam !== null && joursAvantExam >= 0 && (
                          <div style={{ fontSize: 10, fontWeight: 800, color: getCouleurExamen(joursAvantExam), marginTop: 1 }}>
                            J-{joursAvantExam}
                          </div>
                        )}
                      </div>

                      <button className="rf-btn rf-btn-secondary rf-btn-sm" style={{ fontSize: 11, padding: '4px 10px' }}>
                        Réviser
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Prochains examens */}
          <div style={{ marginBottom: 20 }}>
            <div className="label-upper" style={{ marginBottom: 10 }}>Examens à venir</div>
            {examensProches.length === 0 ? (
              <EmptyState titre="Aucun examen" soustitre="Ajoutez vos examens dans Mes matières" />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {examensProches.map(function(examen) {
                  const mat = matieres.find(function(m) { return m.id === examen.matiereId })
                  if (!mat) return null

                  const couleur = getCouleurExamen(examen.jours)

                  // Progression des révisions pour cet examen
                  const sessMat = sessions.filter(function(s) { return s.matiereId === mat.id })
                  let pct = 0
                  if (sessMat.length > 0) {
                    const terminees = sessMat.filter(function(s) { return s.terminee }).length
                    pct = Math.round((terminees / sessMat.length) * 100)
                  }

                  return (
                    <div key={examen.id} style={{
                      background: 'var(--card)',
                      border: '1px solid ' + couleur + '30',
                      borderRadius: 12,
                      padding: '13px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 9,
                      boxShadow: 'var(--shadow)',
                    }}>
                      {/* Nom de la matière + compte à rebours */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                            {mat.nom}
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>
                            {format(parseISO(examen.date), "EEE d MMM", { locale: fr })}
                            {examen.lieu ? ' · ' + examen.lieu : ''}
                          </div>
                        </div>
                        {/* Grand chiffre J-X */}
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <div style={{ fontSize: 28, fontWeight: 900, lineHeight: 1, color: couleur }}>
                            {examen.jours}
                          </div>
                          <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                            jours
                          </div>
                        </div>
                      </div>

                      {/* Barre de progression des révisions */}
                      <div>
                        <div style={{
                          height: 6,
                          background: 'var(--card-elevated)',
                          borderRadius: 3,
                          overflow: 'hidden',
                          border: '1px solid var(--border)',
                        }}>
                          <div style={{
                            height: '100%',
                            width: pct + '%',
                            borderRadius: 3,
                            background: couleur,
                            transition: 'width 1s ease',
                          }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                          <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>Révisions</span>
                          <span style={{ fontSize: 9, fontWeight: 700, color: couleur }}>{pct}%</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Devoirs à rendre */}
          <div>
            <div className="label-upper" style={{ marginBottom: 10 }}>Devoirs à rendre</div>
            {devoirsProches.length === 0 ? (
              <EmptyState titre="Aucun devoir" soustitre="Importez votre calendrier" />
            ) : (
              <div>
                {devoirsProches.map(function(devoir, i) {
                  const mat = matieres.find(function(m) { return m.id === devoir.matiereId })
                  const enRetard = isBefore(parseISO(devoir.dateRendu), aujourd)

                  return (
                    <div key={devoir.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      padding: '8px 2px',
                      borderBottom: i < devoirsProches.length - 1 ? '1px solid var(--border)' : 'none',
                    }}>
                      {/* Checkbox personnalisée */}
                      <div
                        onClick={function() { marquerDevoirFait(devoir.id) }}
                        style={{
                          width: 16,
                          height: 16,
                          borderRadius: 5,
                          border: '1.5px solid var(--text-muted)',
                          flexShrink: 0,
                          cursor: 'pointer',
                        }}
                      />

                      {/* Titre du devoir */}
                      <span style={{
                        flex: 1,
                        fontSize: 12,
                        fontWeight: 500,
                        color: enRetard ? 'var(--danger)' : 'var(--text-primary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {devoir.titre}
                      </span>

                      {/* Badge matière */}
                      {mat && (
                        <span style={{
                          fontSize: 9,
                          fontWeight: 800,
                          padding: '1px 7px',
                          borderRadius: 20,
                          background: mat.couleur + '20',
                          color: mat.couleur,
                          flexShrink: 0,
                        }}>
                          {mat.nom}
                        </span>
                      )}

                      {/* Date ou "En retard" */}
                      <span style={{
                        fontSize: 10,
                        color: enRetard ? 'var(--danger)' : 'var(--text-muted)',
                        fontWeight: enRetard ? 800 : 400,
                        flexShrink: 0,
                      }}>
                        {enRetard ? 'En retard' : format(parseISO(devoir.dateRendu), 'dd MMM', { locale: fr })}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
