import { useState } from 'react'
import { Zap, AlertCircle, CheckCircle, Loader, ArrowLeft } from 'lucide-react'
import { supabase } from '../supabase'

// onRetour (optionnel) : rappelé quand l'utilisateur clique "← Retour à l'accueil"
export default function Login({ onRetour }) {
  const [mode, setMode]                 = useState('connexion')
  const [prenom, setPrenom]             = useState('')
  const [email, setEmail]               = useState('')
  const [motDePasse, setMotDePasse]     = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [erreur, setErreur]             = useState('')
  const [succes, setSucces]             = useState('')
  const [chargement, setChargement]     = useState(false)

  function traduireErreur(message) {
    if (!message) return 'Une erreur est survenue.'
    if (message.includes('Invalid login credentials'))  return 'Email ou mot de passe incorrect.'
    if (message.includes('Email not confirmed'))         return 'Confirme ton email avant de te connecter.'
    if (message.includes('User already registered'))     return 'Un compte existe déjà avec cet email.'
    if (message.includes('Password should be at least')) return 'Le mot de passe doit contenir au moins 6 caractères.'
    if (message.includes('Unable to validate email'))    return 'Adresse email invalide.'
    if (message.includes('Email rate limit exceeded'))   return 'Trop de tentatives. Réessaie dans quelques minutes.'
    return 'Une erreur est survenue. Réessaie.'
  }

  async function handleSoumettre(e) {
    e.preventDefault()
    setErreur('')
    setSucces('')

    if (mode === 'inscription') {
      if (!prenom.trim())              { setErreur('Veuillez entrer votre prénom.'); return }
      if (motDePasse !== confirmation) { setErreur('Les mots de passe ne correspondent pas.'); return }
      if (motDePasse.length < 6)       { setErreur('Le mot de passe doit contenir au moins 6 caractères.'); return }
    }

    setChargement(true)
    try {
      if (mode === 'connexion') {
        const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password: motDePasse,
          options: { data: { display_name: prenom } },
        })
        if (error) throw error
        setSucces('Compte créé. Vérifie ton email si tu n\'es pas connecté automatiquement.')
      }
    } catch (err) {
      setErreur(traduireErreur(err.message))
    } finally {
      setChargement(false)
    }
  }

  const labelStyle = {
    display: 'block',
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: '0.4px',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    marginBottom: 7,
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--background)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Bouton retour vers la landing page */}
      {onRetour && (
        <button
          onClick={onRetour}
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-secondary)',
            fontSize: 13,
            fontWeight: 600,
            padding: '8px 12px',
            borderRadius: 8,
            transition: 'color 0.15s ease, background 0.15s ease',
          }}
          onMouseEnter={function(e) { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.color = 'var(--primary)' }}
          onMouseLeave={function(e) { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-secondary)' }}
          aria-label="Retour à la page d'accueil"
        >
          <ArrowLeft size={15} />
          Retour à l'accueil
        </button>
      )}

      {/* Décoration background */}
      <div style={{
        position: 'absolute', top: -120, right: -120,
        width: 380, height: 380, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.09) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: -80, left: -80,
        width: 280, height: 280, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(167,139,250,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        width: '100%',
        maxWidth: 400,
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 14,
        padding: '36px 32px',
        boxShadow: 'var(--shadow-l)',
        position: 'relative',
        animation: 'fadeSlideUp 0.3s cubic-bezier(0.16,1,0.3,1) both',
      }}>

        {/* Logo + titre */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              background: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Zap size={14} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.2px' }}>
              RevisionFlow
            </span>
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.3px' }}>
            {mode === 'connexion' ? 'Bon retour.' : 'Créer un compte.'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4, marginBottom: 0 }}>
            {mode === 'connexion'
              ? 'Connecte-toi pour accéder à ton planning.'
              : 'Quelques secondes pour commencer.'}
          </p>
        </div>

        {/* Onglets */}
        <div style={{
          display: 'flex',
          background: 'var(--card-elevated)',
          borderRadius: 8,
          padding: 3,
          marginBottom: 24,
          gap: 3,
        }}>
          {[
            { id: 'connexion',  label: 'Connexion' },
            { id: 'inscription', label: 'Inscription' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => { setMode(m.id); setErreur(''); setSucces('') }}
              style={{
                flex: 1,
                padding: '7px 0',
                borderRadius: 6,
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 500,
                fontFamily: 'Inter, sans-serif',
                transition: 'all 0.15s ease',
                background: mode === m.id ? 'var(--primary)' : 'transparent',
                color: mode === m.id ? '#fff' : 'var(--text-muted)',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSoumettre} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {mode === 'inscription' && (
            <div>
              <label style={labelStyle}>Prénom</label>
              <input
                type="text"
                className="rf-input"
                placeholder="Ton prénom"
                value={prenom}
                onChange={e => setPrenom(e.target.value)}
                required
              />
            </div>
          )}

          <div>
            <label style={labelStyle}>Adresse email</label>
            <input
              type="email"
              className="rf-input"
              placeholder="exemple@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Mot de passe</label>
            <input
              type="password"
              className="rf-input"
              placeholder={mode === 'inscription' ? 'Minimum 6 caractères' : '••••••••'}
              value={motDePasse}
              onChange={e => setMotDePasse(e.target.value)}
              required
            />
          </div>

          {mode === 'inscription' && (
            <div>
              <label style={labelStyle}>Confirmer le mot de passe</label>
              <input
                type="password"
                className="rf-input"
                placeholder="Répète le mot de passe"
                value={confirmation}
                onChange={e => setConfirmation(e.target.value)}
                required
              />
            </div>
          )}

          {erreur && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              background: 'rgba(255, 101, 132, 0.08)',
              border: '1px solid rgba(255, 101, 132, 0.25)',
              borderRadius: 8,
              padding: '10px 12px',
              fontSize: 13,
              color: 'var(--accent)',
            }}>
              <AlertCircle size={14} style={{ marginTop: 1, flexShrink: 0 }} />
              {erreur}
            </div>
          )}

          {succes && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              background: 'rgba(74, 222, 128, 0.08)',
              border: '1px solid rgba(74, 222, 128, 0.25)',
              borderRadius: 8,
              padding: '10px 12px',
              fontSize: 13,
              color: 'var(--success)',
            }}>
              <CheckCircle size={14} style={{ marginTop: 1, flexShrink: 0 }} />
              {succes}
            </div>
          )}

          <button
            type="submit"
            className="rf-btn rf-btn-primary"
            disabled={chargement}
            style={{ width: '100%', padding: '11px 0', fontSize: 14, marginTop: 2, justifyContent: 'center' }}
          >
            {chargement ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Loader size={14} style={{ animation: 'spin 0.8s linear infinite' }} />
                Chargement...
              </span>
            ) : (
              mode === 'connexion' ? 'Se connecter' : 'Créer mon compte'
            )}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: 13, color: 'var(--text-muted)' }}>
          {mode === 'connexion' ? 'Pas encore de compte ? ' : 'Déjà un compte ? '}
          <button
            onClick={() => { setMode(mode === 'connexion' ? 'inscription' : 'connexion'); setErreur(''); setSucces('') }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, fontSize: 13, fontFamily: 'Inter, sans-serif' }}
          >
            {mode === 'connexion' ? 'Créer un compte' : 'Se connecter'}
          </button>
        </p>
      </div>
    </div>
  )
}
