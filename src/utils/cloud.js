// ============================================================
// cloud.js — Synchronisation des données avec Supabase
//
// Chaque utilisateur connecté a une ligne dans la table "user_data" :
//   { id: uuid, data: jsonb, updated_at: timestamp }
//
// Fonctionnement :
//   1. À la connexion → chargerDepuisCloud() récupère les données
//   2. À chaque modification → planifierSync() attend 2s puis sauvegarde
//      (pour ne pas envoyer une requête à chaque frappe de touche)
// ============================================================

import { supabase } from '../supabase'

// Clés du localStorage utilisées par l'application
const CLES_LOCALES = {
  matieres:       'rf_matieres',
  examens:        'rf_examens',
  sessions:       'rf_sessions',
  devoirs:        'rf_devoirs',
  cours:          'rf_cours',
  disponibilites: 'rf_disponibilites',
  preferences:    'rf_preferences',
  sync:           'rf_sync',
  mapping:        'rf_mapping_cours',
  initialise:     'rf_initialise',
}

// Identifiant de l'utilisateur connecté (null si non connecté)
let utilisateurId = null

// Timer pour le debounce de synchronisation (évite trop de requêtes)
let timerSync = null

// Définir l'utilisateur courant (appelé à la connexion)
export function definirUtilisateur(uid) {
  utilisateurId = uid
}

// Annule le timer de sync en cours (utile avant une réinitialisation)
export function annulerSync() {
  if (timerSync) {
    clearTimeout(timerSync)
    timerSync = null
  }
}

// Planifie une synchronisation dans 2 secondes
// Si appelé plusieurs fois rapidement, remet le timer à zéro (debounce)
export function planifierSync() {
  if (!utilisateurId) return

  if (timerSync) {
    clearTimeout(timerSync)
  }

  timerSync = setTimeout(function() {
    sauvegarderTout().catch(function(err) {
      console.error('Erreur sync cloud:', err)
    })
  }, 2000)
}

// Sauvegarde toutes les données locales vers Supabase
export async function sauvegarderTout() {
  if (!utilisateurId) return

  // Lire toutes les données depuis le localStorage
  const donnees = {}
  for (const nom in CLES_LOCALES) {
    const cle = CLES_LOCALES[nom]
    const valeur = localStorage.getItem(cle)
    if (valeur) {
      donnees[nom] = JSON.parse(valeur)
    } else {
      donnees[nom] = null
    }
  }

  // Envoyer vers Supabase (upsert = créer ou mettre à jour)
  const { error } = await supabase
    .from('user_data')
    .upsert({
      id: utilisateurId,
      data: donnees,
      updated_at: new Date().toISOString(),
    })

  if (error) throw error
}

// Charge les données depuis Supabase vers le localStorage
// Retourne true si des données ont été trouvées, false sinon
export async function chargerDepuisCloud(uid) {
  const { data, error } = await supabase
    .from('user_data')
    .select('data')
    .eq('id', uid)
    .single()

  // Si erreur ou pas de données → retourner false (nouvel utilisateur)
  if (error || !data) return false

  const donnees = data.data || {}

  // Écrire chaque donnée dans le localStorage
  for (const nom in CLES_LOCALES) {
    const cle = CLES_LOCALES[nom]
    if (donnees[nom] !== undefined && donnees[nom] !== null) {
      localStorage.setItem(cle, JSON.stringify(donnees[nom]))
    }
  }

  return true
}

// Vider toutes les données locales (à la déconnexion)
export function viderDonneesLocales() {
  for (const nom in CLES_LOCALES) {
    const cle = CLES_LOCALES[nom]
    localStorage.removeItem(cle)
  }
  utilisateurId = null
}
