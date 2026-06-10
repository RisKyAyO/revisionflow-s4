// ============================================================
// App.jsx — Point d'entrée de l'application React
//
// Gère :
//   - L'authentification Supabase (connexion / déconnexion)
//   - Le chargement des données depuis le cloud au démarrage
//   - La navigation entre les pages (React Router)
//   - La mise en page générale (sidebar + contenu)
// ============================================================

import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { supabase } from './supabase'
import { definirUtilisateur, chargerDepuisCloud, viderDonneesLocales } from './utils/cloud'

// Importation des composants de mise en page
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import BottomNav from './components/BottomNav'
import Landing from './pages/Landing'

// Importation de toutes les pages
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Planning from './pages/Planning'
import Import from './pages/Import'
import Matieres from './pages/Matieres'
import Devoirs from './pages/Devoirs'
import Statistiques from './pages/Statistiques'
import Parametres from './pages/Parametres'

// Importation des utilitaires
import { initialiserDemoData, getSessions, getCours, getSyncConfig, saveSyncConfig } from './utils/storage'
import { syncCalendarFromUrl } from './utils/syncCalendar'
import { startOfWeek, addDays, isSameDay, parseISO } from 'date-fns'

// Styles globaux
import './styles/global.css'
import './styles/animations.css'

// ============================================================
// Composant Layout — Structure principale avec sidebar
// ============================================================
function Layout({ utilisateur, syncEnCours, onLogout }) {
  const location = useLocation()
  const [sessions, setSessions] = useState([])
  const [cours, setCours] = useState([])

  // Recharger les sessions à chaque changement de page
  useEffect(function() {
    setSessions(getSessions())
    setCours(getCours())
  }, [location.pathname])

  // Calculer les stats de la semaine pour la sidebar
  const debutSemaine = startOfWeek(new Date(), { weekStartsOn: 1 })
  const jours7 = []
  for (let i = 0; i < 7; i++) {
    jours7.push(addDays(debutSemaine, i))
  }

  // Nombre de séances prévues cette semaine
  let sessionsSemaine = 0
  for (let i = 0; i < sessions.length; i++) {
    const s = sessions[i]
    for (let j = 0; j < jours7.length; j++) {
      if (isSameDay(parseISO(s.date), jours7[j])) {
        sessionsSemaine++
        break
      }
    }
  }

  // Nombre de séances terminées cette semaine
  let sessionsTerminees = 0
  for (let i = 0; i < sessions.length; i++) {
    const s = sessions[i]
    if (!s.terminee) continue
    for (let j = 0; j < jours7.length; j++) {
      if (isSameDay(parseISO(s.date), jours7[j])) {
        sessionsTerminees++
        break
      }
    }
  }

  // Sur le dashboard, on n'affiche pas la topbar (elle est intégrée dans le dashboard)
  const estDashboard = location.pathname === '/' || location.pathname === '/dashboard'

  return (
    <div className="app-layout">
      {/* Sidebar visible uniquement sur desktop */}
      <div className="d-none d-md-block">
        <Sidebar
          sessionsSemaine={sessionsSemaine}
          sessionsTerminees={sessionsTerminees}
          utilisateur={utilisateur}
          onLogout={onLogout}
        />
      </div>

      {/* Contenu principal */}
      <div className={estDashboard ? 'main-content-v3' : 'main-content'}>
        {/* Topbar affichée uniquement hors dashboard */}
        {!estDashboard && (
          <Topbar
            pathname={location.pathname}
            utilisateur={utilisateur}
            syncEnCours={syncEnCours}
          />
        )}

        {/* Routes de l'application */}
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard"    element={<Dashboard utilisateur={utilisateur} />} />
          <Route path="/planning"     element={<Planning />} />
          <Route path="/import"       element={<Import />} />
          <Route path="/matieres"     element={<Matieres />} />
          <Route path="/devoirs"      element={<Devoirs />} />
          <Route path="/statistiques" element={<Statistiques />} />
          <Route path="/parametres"   element={<Parametres />} />
        </Routes>
      </div>

      {/* Navigation du bas visible uniquement sur mobile */}
      <div className="d-md-none">
        <BottomNav />
      </div>
    </div>
  )
}

// ============================================================
// Composant App — Racine de l'application
// ============================================================
export default function App() {
  const [utilisateur, setUtilisateur] = useState(null)
  const [chargement, setChargement]   = useState(true)
  const [syncEnCours, setSyncEnCours] = useState(false)
  // Contrôle l'affichage : landing (false) ou formulaire login (true)
  const [voirLogin, setVoirLogin]     = useState(false)

  useEffect(function() {
    // Vérifier si l'utilisateur a déjà une session active
    supabase.auth.getSession().then(async function({ data }) {
      const session = data.session
      if (session?.user) {
        await connecterUtilisateur(session.user)
      }
      setChargement(false)
    })

    // Écouter les événements de connexion et déconnexion
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async function(event, session) {
      if (event === 'SIGNED_IN' && session?.user) {
        await connecterUtilisateur(session.user)
        setChargement(false)
      } else if (event === 'SIGNED_OUT') {
        viderDonneesLocales()
        setUtilisateur(null)
        setChargement(false)
      }
    })

    // Nettoyer l'abonnement à la déconnexion du composant
    return function() {
      subscription.unsubscribe()
    }
  }, [])

  // Fonction appelée quand l'utilisateur se connecte
  async function connecterUtilisateur(user) {
    definirUtilisateur(user.id)
    setSyncEnCours(true)

    try {
      // Essayer de charger les données depuis Supabase
      const aDesDonnees = await chargerDepuisCloud(user.id)
      if (!aDesDonnees) {
        // Nouvel utilisateur → charger les données de démonstration
        initialiserDemoData()
      }
    } catch (err) {
      console.error('Erreur chargement cloud:', err)
      // En cas d'erreur réseau → utiliser les données locales
      initialiserDemoData()
    }

    setSyncEnCours(false)
    setUtilisateur(user)

    // Synchronisation automatique de l'emploi du temps si une URL est configurée
    const cfg = getSyncConfig()
    if (cfg?.url) {
      syncCalendarFromUrl(cfg.url)
        .then(function(nb) {
          saveSyncConfig({ ...cfg, lastSync: new Date().toISOString() })
          if (nb > 0) {
            console.info('Emploi du temps synchronisé — ' + nb + ' créneaux')
          }
        })
        .catch(function(e) {
          console.warn('Sync échouée :', e.message)
        })
    }
  }

  // ── Écran de chargement ──
  if (chargement) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'var(--background)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 16,
      }}>
        <div style={{ fontSize: 48 }}>📚</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Chargement de RevisionFlow...
        </p>
      </div>
    )
  }

  // ── Page de présentation ou formulaire de connexion ──
  if (!utilisateur) {
    // Afficher le formulaire de connexion si l'utilisateur a cliqué sur "Commencer"
    if (voirLogin) {
      return (
        <>
          <style>{`body { background: var(--background) }`}</style>
          <Login onRetour={function() { setVoirLogin(false) }} />
        </>
      )
    }
    // Sinon afficher la landing page de présentation
    return <Landing onCommencer={function() { setVoirLogin(true) }} />
  }

  // ── Application principale ──
  return (
    <BrowserRouter>
      {/* Notifications toast (en haut à droite) */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--card-elevated)',
            border: '1px solid var(--border)',
            color: 'var(--text-primary)',
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
          },
        }}
      />
      <Layout
        utilisateur={utilisateur}
        syncEnCours={syncEnCours}
        onLogout={async function() {
          await supabase.auth.signOut()
        }}
      />
    </BrowserRouter>
  )
}
