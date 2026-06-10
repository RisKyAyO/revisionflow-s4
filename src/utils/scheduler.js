// ============================================================
// scheduler.js — Algorithme de planification des révisions
//
// Principe : répétition espacée
//   - Plus l'examen est proche → plus c'est urgent
//   - Plus la maîtrise est faible → plus c'est urgent
//   - Les matières les plus urgentes passent en premier
// ============================================================

import { addDays, differenceInDays, startOfDay, getDay, isBefore, isAfter, parseISO } from 'date-fns'

// Correspondance index getDay() → nom du jour (pour lire les disponibilités)
const JOURS_SEMAINE = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']

// Intervalle de révision selon le niveau de maîtrise (en jours)
//   Maîtrise 1 → réviser dans 1 jour
//   Maîtrise 5 → réviser dans 7 jours
const INTERVALLES = {
  1: 1,
  2: 2,
  3: 3,
  4: 5,
  5: 7,
}

// Génère un identifiant unique pour chaque séance
function genId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36)
}

// Convertit "09:00" en nombre de minutes → 540
function heureEnMinutes(heure) {
  const parties = heure.split(':')
  const h = parseInt(parties[0])
  const m = parseInt(parties[1])
  return h * 60 + m
}

// Calcule l'urgence d'une matière
//   Formule : urgence = (1 / joursAvantExam) × (1 / maîtrise)
//   Résultat : plus l'examen est proche ET la maîtrise basse → plus l'urgence est haute
function calculerUrgence(matiere, examens) {
  const maintenant = new Date()

  // Chercher l'examen lié à cette matière
  const examen = examens.find(function(e) { return e.matiereId === matiere.id })

  if (!examen) {
    // Pas d'examen enregistré → urgence de base = 1 / maîtrise
    return 1 / matiere.maitrise
  }

  const joursRestants = differenceInDays(parseISO(examen.date), maintenant)

  if (joursRestants <= 0) {
    return 0 // Examen déjà passé → plus besoin de réviser
  }

  return (1 / joursRestants) * (1 / matiere.maitrise)
}

// Génère automatiquement les séances de révision sur les 14 prochains jours
export function generatePlanning(matieres, examens, disponibilites, preferences, cours) {
  const sessions = []
  const maintenant = new Date()
  const dateFin = addDays(maintenant, 14)

  // Si aucune matière, rien à générer
  if (matieres.length === 0) return sessions

  // Récupérer les préférences utilisateur
  const dureeSceance = preferences.dureeSceance || 45
  const pauseEntre = preferences.pauseEntre || 10
  const maxParJour = preferences.maxSceancesParJour || 4

  // --- Étape 1 : calculer l'urgence de chaque matière et trier ---
  const matieresTriees = matieres.map(function(matiere) {
    return {
      matiere: matiere,
      urgence: calculerUrgence(matiere, examens),
    }
  })
  // Trier par urgence décroissante (le plus urgent en premier)
  matieresTriees.sort(function(a, b) { return b.urgence - a.urgence })

  // --- Étape 2 : mémoriser la prochaine date de révision pour chaque matière ---
  const prochainRevision = {}
  for (let i = 0; i < matieresTriees.length; i++) {
    const id = matieresTriees[i].matiere.id
    prochainRevision[id] = startOfDay(maintenant)
  }

  // --- Étape 3 : parcourir chaque jour et placer les séances ---
  let jourActuel = startOfDay(maintenant)

  while (isBefore(jourActuel, dateFin)) {
    // Vérifier si ce jour est disponible dans les préférences
    const indexJour = getDay(jourActuel)
    const nomJour = JOURS_SEMAINE[indexJour]
    const dispo = disponibilites[nomJour]

    if (!dispo || !dispo.actif) {
      // Ce jour n'est pas disponible → passer au suivant
      jourActuel = addDays(jourActuel, 1)
      continue
    }

    const heureDebutMin = heureEnMinutes(dispo.debut)
    const heureFinMin = heureEnMinutes(dispo.fin)

    // Récupérer les cours du jour pour éviter les conflits d'horaire
    const coursAujourdhui = []
    if (cours) {
      for (let i = 0; i < cours.length; i++) {
        const c = cours[i]
        if (!c.debut) continue
        const dateC = new Date(c.debut)
        if (dateC.toDateString() === jourActuel.toDateString()) {
          coursAujourdhui.push(c)
        }
      }
    }

    let minuteCurseur = heureDebutMin // Curseur horaire : où on peut placer la prochaine séance
    let sessionsPlaceesAujourdhui = 0

    // Essayer de placer une séance pour chaque matière
    for (let i = 0; i < matieresTriees.length; i++) {
      // Arrêter si on a atteint le max de séances par jour
      if (sessionsPlaceesAujourdhui >= maxParJour) break

      const matiere = matieresTriees[i].matiere

      // Cette matière n'est pas encore prête à être révisée aujourd'hui
      if (isBefore(jourActuel, prochainRevision[matiere.id])) continue

      // Ne pas planifier si l'examen est déjà passé
      const examen = examens.find(function(e) { return e.matiereId === matiere.id })
      if (examen) {
        const joursAvant = differenceInDays(parseISO(examen.date), jourActuel)
        if (joursAvant <= 0) continue
      }

      // Chercher un créneau libre (pas en conflit avec un cours)
      let debutSceance = minuteCurseur
      let creneauTrouve = false

      while (debutSceance + dureeSceance <= heureFinMin) {
        // Calculer l'heure de début et de fin de la séance candidate
        const debutDate = new Date(jourActuel)
        debutDate.setHours(Math.floor(debutSceance / 60), debutSceance % 60, 0, 0)
        const finDate = new Date(debutDate.getTime() + dureeSceance * 60 * 1000)

        // Vérifier s'il y a un conflit avec un cours
        let conflit = false
        for (let j = 0; j < coursAujourdhui.length; j++) {
          const c = coursAujourdhui[j]
          const debutCours = new Date(c.debut)
          const finCours = new Date(c.fin)

          // Il y a conflit si les plages se chevauchent
          const seChevauche = !(finDate <= debutCours || debutDate >= finCours)
          if (seChevauche) {
            conflit = true
            // Sauter à la fin du cours + pause
            const finCoursMinutes = finCours.getHours() * 60 + finCours.getMinutes()
            debutSceance = finCoursMinutes + pauseEntre
            break
          }
        }

        if (!conflit) {
          creneauTrouve = true
          break
        }
      }

      // Si pas de créneau libre pour cette matière, passer à la suivante
      if (!creneauTrouve) continue

      // Créer la séance et l'ajouter à la liste
      const dateDebutSceance = new Date(jourActuel)
      dateDebutSceance.setHours(Math.floor(debutSceance / 60), debutSceance % 60, 0, 0)

      sessions.push({
        id: genId(),
        matiereId: matiere.id,
        date: dateDebutSceance.toISOString(),
        duree: dureeSceance,
        terminee: false,
        note: 0,
      })

      // Planifier la prochaine révision de cette matière selon son niveau
      const intervalle = INTERVALLES[Math.round(matiere.maitrise)] || 3
      prochainRevision[matiere.id] = addDays(jourActuel, intervalle)

      // Avancer le curseur horaire après cette séance
      minuteCurseur = debutSceance + dureeSceance + pauseEntre
      sessionsPlaceesAujourdhui++
    }

    // Passer au jour suivant
    jourActuel = addDays(jourActuel, 1)
  }

  return sessions
}

// Met à jour la maîtrise d'une matière selon la note obtenue à la séance
//   Note ≥ 4 → bonne séance, la maîtrise augmente de 0.5
//   Note ≤ 2 → séance difficile, la maîtrise diminue de 0.5
//   Note = 3 → séance correcte, pas de changement
export function mettreAJourMaistrise(matiere, note) {
  let nouvelleMaitrise = matiere.maitrise

  if (note >= 4) {
    // Bonne note : augmenter la maîtrise (max 5)
    nouvelleMaitrise = Math.min(5, matiere.maitrise + 0.5)
  } else if (note <= 2) {
    // Mauvaise note : diminuer la maîtrise (min 1)
    nouvelleMaitrise = Math.max(1, matiere.maitrise - 0.5)
  }

  return { ...matiere, maitrise: nouvelleMaitrise }
}

// Retourne l'intervalle en jours selon le niveau de maîtrise
export function getIntervalleParMaitrise(maitrise) {
  return INTERVALLES[Math.round(maitrise)] || 3
}

// Estime le nombre de séances nécessaires pour préparer un événement
//   Utilisé dans la page Import pour prévisualiser le nombre de séances
export function estimerNbSessions(event, matieres) {
  // Les cours n'ont pas besoin de séances de révision
  if (event.type === 'cours') return null

  // Pour un devoir ou autre, 1 ou 2 séances selon le délai
  if (event.type === 'devoir' || event.type === 'autre') {
    const jours = differenceInDays(new Date(event.debut), new Date())
    return jours > 7 ? 2 : 1
  }

  // Pour un examen, estimer selon la maîtrise et le délai
  const matiere = matieres.find(function(m) { return m.id === event.matiereId })
  const maitrise = matiere ? matiere.maitrise : 2
  const jours = differenceInDays(new Date(event.debut), new Date())

  if (maitrise <= 1) return jours > 14 ? 9 : jours > 7 ? 6 : 4
  if (maitrise <= 2) return jours > 14 ? 7 : jours > 7 ? 5 : 3
  if (maitrise <= 3) return jours > 14 ? 5 : jours > 7 ? 3 : 2
  return 2
}

// Génère les séances de révision pour un événement importé (examen, devoir...)
//   Utilisé dans la page Import pour créer les séances automatiquement
export function generateSessionsForEvent(event, matieres, occupiedSlots, disponibilites, preferences) {
  const sessions = []

  // Les cours n'ont pas de séances de révision
  if (event.type === 'cours') return sessions

  const nbSessions = estimerNbSessions(event, matieres)
  if (!nbSessions || nbSessions <= 0) return sessions

  const dateEvenement = new Date(event.debut)
  const duree = preferences.dureeSceance || 45
  let dateDepart = new Date()

  // Essayer de placer chaque séance avant la date de l'événement
  for (let i = 0; i < nbSessions; i++) {
    // Chercher un créneau libre dans les 30 prochains jours
    let creneauTrouve = null
    let jourTest = startOfDay(dateDepart)
    const limite = addDays(dateEvenement, -1)

    while (isBefore(jourTest, limite)) {
      const indexJour = getDay(jourTest)
      const nomJour = JOURS_SEMAINE[indexJour]
      const dispo = disponibilites[nomJour]

      if (dispo && dispo.actif) {
        const heureDebutMin = heureEnMinutes(dispo.debut)
        const heureFinMin = heureEnMinutes(dispo.fin)

        // Chercher un créneau libre ce jour
        let debutTest = heureDebutMin
        while (debutTest + duree <= heureFinMin) {
          const debutDate = new Date(jourTest)
          debutDate.setHours(Math.floor(debutTest / 60), debutTest % 60, 0, 0)
          const finDate = new Date(debutDate.getTime() + duree * 60 * 1000)

          // Vérifier les conflits avec les slots déjà occupés
          let conflit = false
          for (let j = 0; j < occupiedSlots.length; j++) {
            const debut = new Date(occupiedSlots[j].debut)
            const fin = new Date(occupiedSlots[j].fin)
            if (!(finDate <= debut || debutDate >= fin)) {
              conflit = true
              break
            }
          }

          if (!conflit) {
            creneauTrouve = debutDate
            break
          }
          debutTest += 15
        }
      }

      if (creneauTrouve) break
      jourTest = addDays(jourTest, 1)
    }

    if (!creneauTrouve) break

    // Créer la séance
    sessions.push({
      id: genId(),
      matiereId: event.matiereId,
      date: creneauTrouve.toISOString(),
      duree: duree,
      terminee: false,
      note: 0,
      linkedEventId: event.id,
      linkedEventType: event.type,
      ordre: i + 1,
    })

    // Marquer ce créneau comme occupé
    occupiedSlots.push({
      debut: creneauTrouve.toISOString(),
      fin: new Date(creneauTrouve.getTime() + duree * 60 * 1000).toISOString(),
    })

    // Partir du lendemain pour la prochaine séance
    dateDepart = addDays(creneauTrouve, 1)
  }

  return sessions
}

// Vérifie si un créneau entre en conflit avec les créneaux occupés
export function hasCollision(slotStart, slotEnd, occupiedSlots) {
  for (let i = 0; i < occupiedSlots.length; i++) {
    const start = new Date(occupiedSlots[i].debut)
    const end = new Date(occupiedSlots[i].fin)
    if (!(slotEnd <= start || slotStart >= end)) {
      return true
    }
  }
  return false
}
