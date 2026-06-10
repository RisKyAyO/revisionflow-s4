// ============================================================
// Landing.jsx — Page de présentation pour les nouveaux utilisateurs
//
// Affichée quand l'utilisateur n'est pas connecté.
// Présente les fonctionnalités de RevisionFlow avec un design
// moderne et invite l'utilisateur à s'inscrire ou se connecter.
// ============================================================

import { useEffect, useRef } from 'react'
import { Zap, Calendar, BookOpen, BarChart3, ArrowRight, CheckCircle, Upload, Brain, Target, Clock } from 'lucide-react'

// ── Police Plus Jakarta Sans depuis Google Fonts ──
const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');`

// ── Styles CSS globaux pour la landing ──
const STYLES_LANDING = `
  .landing-page {
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
    background: #fff;
    color: #1E1B4B;
    overflow-x: hidden;
  }

  /* Animation d'entrée au scroll */
  .fade-in {
    opacity: 0;
    transform: translateY(24px);
    transition: opacity 0.55s ease, transform 0.55s ease;
  }
  .fade-in.visible {
    opacity: 1;
    transform: translateY(0);
  }
  .fade-in-delay-1 { transition-delay: 0.1s; }
  .fade-in-delay-2 { transition-delay: 0.2s; }
  .fade-in-delay-3 { transition-delay: 0.3s; }
  .fade-in-delay-4 { transition-delay: 0.4s; }

  /* Bouton principal */
  .btn-primary-landing {
    background: #6366F1;
    color: #fff;
    border: none;
    padding: 14px 28px;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: inherit;
    text-decoration: none;
    touch-action: manipulation;
  }
  .btn-primary-landing:hover {
    background: #4F46E5;
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(99,102,241,0.35);
  }
  .btn-primary-landing:active { transform: translateY(0); }
  .btn-primary-landing:focus-visible {
    outline: 3px solid #6366F1;
    outline-offset: 3px;
  }

  /* Bouton secondaire */
  .btn-ghost-landing {
    background: transparent;
    color: #6366F1;
    border: 2px solid #6366F1;
    padding: 13px 28px;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.18s ease, transform 0.18s ease;
    font-family: inherit;
    touch-action: manipulation;
  }
  .btn-ghost-landing:hover {
    background: #EEF2FF;
    transform: translateY(-2px);
  }
  .btn-ghost-landing:focus-visible {
    outline: 3px solid #6366F1;
    outline-offset: 3px;
  }

  /* Carte feature */
  .feature-card {
    background: #fff;
    border: 1.5px solid #E2E8F0;
    border-radius: 18px;
    padding: 28px 24px;
    transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  }
  .feature-card:hover {
    border-color: #6366F1;
    box-shadow: 0 8px 32px rgba(99,102,241,0.12);
    transform: translateY(-4px);
  }

  /* Étape "comment ça marche" */
  .step-card {
    background: #F8F9FE;
    border-radius: 18px;
    padding: 28px 24px;
    position: relative;
    transition: box-shadow 0.2s ease;
  }
  .step-card:hover {
    box-shadow: 0 6px 24px rgba(99,102,241,0.1);
  }

  /* Badge de stat */
  .stat-badge {
    background: #fff;
    border: 1.5px solid #E2E8F0;
    border-radius: 14px;
    padding: 16px 24px;
    text-align: center;
    flex: 1;
    min-width: 120px;
  }

  /* Lien nav */
  .nav-link-landing {
    color: #64748B;
    text-decoration: none;
    font-size: 14px;
    font-weight: 500;
    transition: color 0.15s ease;
    cursor: pointer;
    background: none;
    border: none;
    font-family: inherit;
  }
  .nav-link-landing:hover { color: #6366F1; }

  /* Mockup dashboard fake */
  .mockup-card {
    background: #fff;
    border: 1.5px solid #E2E8F0;
    border-radius: 14px;
    padding: 14px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.06);
  }
  .mockup-bar {
    height: 8px;
    border-radius: 4px;
    background: linear-gradient(90deg, #6366F1, #A78BFA);
  }

  /* Animation hero float */
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50%       { transform: translateY(-8px); }
  }
  .hero-float { animation: float 4s ease-in-out infinite; }

  /* Responsive */
  @media (max-width: 768px) {
    .hero-grid   { flex-direction: column !important; }
    .hero-visual { display: none !important; }
    .features-grid { flex-direction: column !important; }
    .steps-grid    { flex-direction: column !important; }
    .stats-grid    { flex-wrap: wrap !important; gap: 12px !important; }
    .algo-grid     { flex-direction: column !important; }
    .cta-btns      { flex-direction: column !important; align-items: stretch !important; }
    .nav-actions   { gap: 8px !important; }
  }

  @media (prefers-reduced-motion: reduce) {
    .fade-in { transition: none !important; opacity: 1 !important; transform: none !important; }
    .hero-float { animation: none !important; }
    .btn-primary-landing:hover,
    .btn-ghost-landing:hover { transform: none !important; }
  }
`

// ── Composant : icône dans un cercle coloré ──
function IconBubble({ children, couleur = '#EEF2FF', taille = 48 }) {
  return (
    <div style={{
      width: taille,
      height: taille,
      borderRadius: 14,
      background: couleur,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}>
      {children}
    </div>
  )
}

// ── Composant : anneau de progression SVG ──
function MiniRing({ valeur = 70, couleur = '#6366F1', taille = 44 }) {
  const epaisseur = 5
  const rayon = (taille - epaisseur) / 2
  const circonference = 2 * Math.PI * rayon
  const offset = circonference - (valeur / 100) * circonference
  return (
    <svg width={taille} height={taille} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={taille/2} cy={taille/2} r={rayon} fill="none" stroke="#E2E8F0" strokeWidth={epaisseur} />
      <circle
        cx={taille/2} cy={taille/2} r={rayon} fill="none"
        stroke={couleur} strokeWidth={epaisseur}
        strokeDasharray={`${circonference} ${circonference}`}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
    </svg>
  )
}

// ── Composant : faux aperçu du dashboard ──
function DashboardMockup() {
  const matieres = [
    { nom: 'Mathématiques', pourcent: 75, couleur: '#6366F1' },
    { nom: 'Physique',       pourcent: 45, couleur: '#8B5CF6' },
    { nom: 'Informatique',   pourcent: 90, couleur: '#06B6D4' },
    { nom: 'Anglais',        pourcent: 60, couleur: '#10B981' },
  ]

  return (
    <div style={{
      background: '#F8F9FE',
      borderRadius: 20,
      padding: 20,
      width: '100%',
      maxWidth: 400,
      boxShadow: '0 24px 64px rgba(99,102,241,0.18)',
    }}>
      {/* Header mockup */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <div style={{ width: 32, height: 32, borderRadius: 9, background: '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Zap size={14} color="#fff" fill="#fff" />
        </div>
        <span style={{ fontWeight: 800, fontSize: 13, color: '#1E1B4B' }}>Revision<span style={{ color: '#6366F1' }}>Flow</span></span>
        <div style={{ marginLeft: 'auto', background: '#EEF2FF', borderRadius: 8, padding: '4px 10px' }}>
          <span style={{ fontSize: 11, color: '#6366F1', fontWeight: 700 }}>Bonjour, Yahia !</span>
        </div>
      </div>

      {/* Stats cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
        {[
          { label: "Aujourd'hui", val: '3', emoji: '📚' },
          { label: 'Prochain exam', val: 'J-8', emoji: '🎯' },
          { label: 'Matières', val: '5',   emoji: '📖' },
          { label: 'Progression', val: '68%', emoji: '⚡' },
        ].map(function(s, i) {
          return (
            <div key={i} className="mockup-card" style={{ padding: '10px 12px' }}>
              <div style={{ fontSize: 16 }}>{s.emoji}</div>
              <div style={{ fontSize: 17, fontWeight: 800, color: '#1E1B4B' }}>{s.val}</div>
              <div style={{ fontSize: 10, color: '#94A3B8' }}>{s.label}</div>
            </div>
          )
        })}
      </div>

      {/* Matières avec anneaux */}
      <div style={{ background: '#fff', borderRadius: 14, padding: 14, border: '1.5px solid #E2E8F0' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', marginBottom: 10, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Progression</div>
        {matieres.map(function(m, i) {
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: i < matieres.length - 1 ? 8 : 0 }}>
              <MiniRing valeur={m.pourcent} couleur={m.couleur} taille={36} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#1E1B4B' }}>{m.nom}</div>
                <div className="mockup-bar" style={{ width: `${m.pourcent}%`, marginTop: 3, height: 4, background: m.couleur + '33', borderRadius: 2 }}>
                  <div style={{ width: `${m.pourcent}%`, height: '100%', background: m.couleur, borderRadius: 2 }} />
                </div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: m.couleur }}>{m.pourcent}%</span>
            </div>
          )
        })}
      </div>

      {/* Badge séance */}
      <div style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', borderRadius: 12, padding: '10px 14px', marginTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ADE80' }} />
        <span style={{ fontSize: 12, color: '#fff', fontWeight: 600 }}>Séance Maths — 14h00 · 45 min</span>
        <span style={{ marginLeft: 'auto', fontSize: 10, color: 'rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.15)', padding: '3px 8px', borderRadius: 6 }}>Maintenant</span>
      </div>
    </div>
  )
}

// ============================================================
// Composant principal Landing
// ============================================================
export default function Landing({ onCommencer }) {
  // Référence pour observer les éléments au scroll
  const observerRef = useRef(null)

  // ── Activation des animations fade-in au scroll ──
  useEffect(function() {
    observerRef.current = new IntersectionObserver(
      function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.12 }
    )

    // Observer tous les éléments avec la classe fade-in
    const elements = document.querySelectorAll('.fade-in')
    elements.forEach(function(el) {
      observerRef.current.observe(el)
    })

    return function() {
      if (observerRef.current) observerRef.current.disconnect()
    }
  }, [])

  return (
    <div className="landing-page" role="main">
      {/* Injection des styles */}
      <style>{FONT_IMPORT + STYLES_LANDING}</style>

      {/* ══════════════════════════════════════════
          NAVBAR
      ══════════════════════════════════════════ */}
      <nav style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(255,255,255,0.9)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #E2E8F0',
        padding: '0 24px',
      }}>
        <div style={{
          maxWidth: 1100,
          margin: '0 auto',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={16} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
              Revision<span style={{ color: '#6366F1' }}>Flow</span>
            </span>
          </div>

          {/* Liens de navigation */}
          <div style={{ display: 'flex', gap: 28, marginLeft: 16, alignItems: 'center' }} className="d-none d-md-flex">
            <a href="#fonctionnalites" className="nav-link-landing">Fonctionnalités</a>
            <a href="#algorithme"      className="nav-link-landing">Algorithme</a>
            <a href="#comment"         className="nav-link-landing">Comment ça marche</a>
          </div>

          {/* Boutons d'action */}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }} className="nav-actions">
            <button onClick={onCommencer} className="nav-link-landing" style={{ padding: '8px 16px' }}>
              Se connecter
            </button>
            <button onClick={onCommencer} className="btn-primary-landing" style={{ padding: '10px 18px', fontSize: 13 }}>
              Commencer
            </button>
          </div>
        </div>
      </nav>

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section style={{
        background: 'linear-gradient(160deg, #EEF0FB 0%, #F5F3FF 40%, #ffffff 100%)',
        padding: '80px 24px 100px',
        overflow: 'hidden',
      }}>
        <div style={{
          maxWidth: 1100,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          gap: 60,
        }} className="hero-grid">

          {/* Texte gauche */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Badge */}
            <div className="fade-in" style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              background: '#EEF2FF',
              border: '1px solid #C7D2FE',
              borderRadius: 100,
              padding: '6px 14px',
              marginBottom: 24,
            }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#6366F1' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#6366F1' }}>Projet Web S4 · ISEP 2026</span>
            </div>

            {/* Titre principal */}
            <h1 className="fade-in fade-in-delay-1" style={{
              fontSize: 'clamp(36px, 5vw, 58px)',
              fontWeight: 800,
              lineHeight: 1.12,
              color: '#1E1B4B',
              margin: '0 0 20px',
            }}>
              Révisez mieux,{' '}
              <span style={{
                background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                réussissez plus
              </span>
            </h1>

            {/* Sous-titre */}
            <p className="fade-in fade-in-delay-2" style={{
              fontSize: 18,
              lineHeight: 1.65,
              color: '#64748B',
              margin: '0 0 36px',
              maxWidth: 480,
            }}>
              RevisionFlow planifie automatiquement tes révisions selon ton emploi du temps et ton niveau,
              grâce à l'algorithme de <strong style={{ color: '#6366F1' }}>répétition espacée</strong>.
            </p>

            {/* CTA buttons */}
            <div className="fade-in fade-in-delay-3 cta-btns" style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <button onClick={onCommencer} className="btn-primary-landing" aria-label="Commencer gratuitement avec RevisionFlow">
                Commencer gratuitement
                <ArrowRight size={16} />
              </button>
              <button onClick={onCommencer} className="btn-ghost-landing">
                Se connecter
              </button>
            </div>

            {/* Petite mention */}
            <p className="fade-in fade-in-delay-4" style={{ fontSize: 13, color: '#94A3B8', margin: '16px 0 0', display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle size={14} color="#10B981" />
              Gratuit · Aucune carte bancaire · Données synchronisées sur tous tes appareils
            </p>
          </div>

          {/* Visuel droite — Mockup du dashboard */}
          <div className="hero-visual hero-float fade-in fade-in-delay-2" style={{ flex: '0 0 auto', width: 400 }}>
            <DashboardMockup />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          BARRE DE STATS
      ══════════════════════════════════════════ */}
      <section style={{ background: '#fff', padding: '40px 24px', borderBottom: '1px solid #F1F5F9' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div className="stats-grid" style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
            {[
              { val: '70%',       label: "d'oubli en 24h sans révision",  couleur: '#EF4444' },
              { val: '3×',        label: 'plus efficace avec la répétition espacée', couleur: '#6366F1' },
              { val: '< 2 min',   label: 'pour configurer RevisionFlow',   couleur: '#10B981' },
              { val: '14 jours',  label: 'de planning générés automatiquement',      couleur: '#8B5CF6' },
            ].map(function(s, i) {
              return (
                <div key={i} className="stat-badge fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div style={{ fontSize: 26, fontWeight: 800, color: s.couleur, lineHeight: 1.1 }}>{s.val}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 4, lineHeight: 1.4 }}>{s.label}</div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FONCTIONNALITÉS
      ══════════════════════════════════════════ */}
      <section id="fonctionnalites" style={{ padding: '80px 24px', background: '#FAFBFF' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          {/* Titre section */}
          <div className="fade-in" style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6366F1', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: 12 }}>
              Fonctionnalités
            </div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 800, color: '#1E1B4B', margin: 0 }}>
              Tout ce dont tu as besoin pour réussir
            </h2>
            <p style={{ fontSize: 16, color: '#64748B', marginTop: 12 }}>
              Un outil complet, pensé pour les étudiants ISEP.
            </p>
          </div>

          {/* Grille de features */}
          <div className="features-grid" style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            {[
              {
                icon: <Upload size={22} color="#6366F1" />,
                couleurBg: '#EEF2FF',
                titre: 'Import de l\'emploi du temps',
                desc: 'Importe ton calendrier ISEP en .ics en un clic. Les cours sont automatiquement pris en compte pour éviter les conflits dans ton planning.',
                tag: 'Intégration .ics',
              },
              {
                icon: <Brain size={22} color="#8B5CF6" />,
                couleurBg: '#F5F3FF',
                titre: 'Algorithme de répétition espacée',
                desc: 'RevisionFlow calcule l\'urgence de chaque matière selon la date d\'examen et ton niveau de maîtrise pour optimiser tes révisions.',
                tag: 'Inspiré de la méthode Anki',
              },
              {
                icon: <Calendar size={22} color="#06B6D4" />,
                couleurBg: '#ECFEFF',
                titre: 'Planning automatique',
                desc: 'Un planning de 14 jours généré en un clic, adapté à tes disponibilités, tes cours et tes objectifs. Recalculé après chaque séance.',
                tag: 'Mis à jour en temps réel',
              },
              {
                icon: <Target size={22} color="#10B981" />,
                couleurBg: '#ECFDF5',
                titre: 'Suivi de progression',
                desc: 'Note chaque séance de 1 à 5. La maîtrise est mise à jour automatiquement et les statistiques reflètent ta progression réelle.',
                tag: 'Notes adaptatives',
              },
              {
                icon: <BookOpen size={22} color="#F59E0B" />,
                couleurBg: '#FFFBEB',
                titre: 'Gestion des matières',
                desc: 'Ajoute tes matières avec couleur et emoji, définis ton niveau de maîtrise initial et associe-les à leurs examens.',
                tag: 'Personnalisable',
              },
              {
                icon: <BarChart3 size={22} color="#EF4444" />,
                couleurBg: '#FEF2F2',
                titre: 'Statistiques détaillées',
                desc: 'Visualise tes heures de révision, ta progression par matière et ton taux de completion pour rester motivé.',
                tag: 'Tableaux de bord',
              },
            ].map(function(f, i) {
              return (
                <div key={i} className="feature-card fade-in" style={{ flex: '1 1 280px', animationDelay: `${(i % 3) * 0.1}s` }}>
                  <IconBubble couleur={f.couleurBg} taille={48}>{f.icon}</IconBubble>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.8px', textTransform: 'uppercase', margin: '14px 0 8px' }}>
                    {f.tag}
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1E1B4B', margin: '0 0 10px' }}>{f.titre}</h3>
                  <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          ALGORITHME — Section sombre
      ══════════════════════════════════════════ */}
      <section id="algorithme" style={{
        background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 60%, #4C1D95 100%)',
        padding: '80px 24px',
        color: '#fff',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div className="algo-grid" style={{ display: 'flex', gap: 60, alignItems: 'center' }}>

            {/* Texte gauche */}
            <div style={{ flex: 1 }}>
              <div className="fade-in" style={{ fontSize: 12, fontWeight: 700, color: '#A78BFA', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: 12 }}>
                Le cœur de RevisionFlow
              </div>
              <h2 className="fade-in" style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', fontWeight: 800, lineHeight: 1.2, margin: '0 0 20px' }}>
                L'algorithme de répétition espacée
              </h2>
              <p className="fade-in" style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', lineHeight: 1.7, margin: '0 0 32px' }}>
                Basé sur la courbe de l'oubli d'Ebbinghaus et la méthode SM-2 (Anki), RevisionFlow
                calcule l'<strong style={{ color: '#A78BFA' }}>urgence</strong> de chaque matière pour
                décider quand et combien de fois tu dois la réviser.
              </p>

              {/* Formule */}
              <div className="fade-in" style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: 14,
                padding: '18px 22px',
                marginBottom: 24,
              }}>
                <div style={{ fontSize: 11, color: '#A78BFA', fontWeight: 700, marginBottom: 8, letterSpacing: '0.5px' }}>FORMULE D'URGENCE</div>
                <div style={{ fontFamily: 'monospace', fontSize: 16, color: '#E0E7FF', fontWeight: 600 }}>
                  urgence = (1 / jours avant exam) × (1 / maîtrise)
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 8 }}>
                  Plus l'examen est proche ET la maîtrise faible → priorité maximale
                </div>
              </div>

              <button onClick={onCommencer} className="btn-primary-landing fade-in" style={{ background: '#A78BFA', color: '#1E1B4B' }}>
                Essayer gratuitement
                <ArrowRight size={16} />
              </button>
            </div>

            {/* Tableau des intervalles */}
            <div className="fade-in" style={{ flex: '0 0 auto', width: 280 }}>
              <div style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 18,
                padding: 24,
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#A78BFA', marginBottom: 18 }}>Intervalles de révision</div>
                {[
                  { maitrise: '1/5 — Très faible', jours: '1 jour',  barre: 10, couleur: '#EF4444' },
                  { maitrise: '2/5 — Faible',       jours: '2 jours', barre: 25, couleur: '#F97316' },
                  { maitrise: '3/5 — Moyen',         jours: '3 jours', barre: 45, couleur: '#F59E0B' },
                  { maitrise: '4/5 — Bon',           jours: '5 jours', barre: 65, couleur: '#10B981' },
                  { maitrise: '5/5 — Maîtrisé',      jours: '7 jours', barre: 90, couleur: '#6366F1' },
                ].map(function(r, i) {
                  return (
                    <div key={i} style={{ marginBottom: i < 4 ? 14 : 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{r.maitrise}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: r.couleur }}>{r.jours}</span>
                      </div>
                      <div style={{ height: 5, background: 'rgba(255,255,255,0.1)', borderRadius: 3 }}>
                        <div style={{ width: `${r.barre}%`, height: '100%', background: r.couleur, borderRadius: 3, transition: 'width 0.8s ease' }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          COMMENT ÇA MARCHE
      ══════════════════════════════════════════ */}
      <section id="comment" style={{ padding: '80px 24px', background: '#fff' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div className="fade-in" style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6366F1', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: 12 }}>
              En 3 étapes
            </div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 800, color: '#1E1B4B', margin: 0 }}>
              Prêt en moins de 2 minutes
            </h2>
          </div>

          <div className="steps-grid" style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
            {[
              {
                num: '01',
                icon: <Upload size={26} color="#6366F1" />,
                titre: 'Configure tes matières',
                desc: 'Inscris-toi, ajoute tes matières avec leur niveau de maîtrise initial et les dates de tes examens.',
                detail: '~30 secondes',
              },
              {
                num: '02',
                icon: <Calendar size={26} color="#8B5CF6" />,
                titre: 'Importe ton emploi du temps',
                desc: 'Importe ton fichier .ics depuis le portail ISEP ou colle une URL iCalendar pour la synchronisation automatique.',
                detail: '~1 minute',
              },
              {
                num: '03',
                icon: <CheckCircle size={26} color="#10B981" />,
                titre: 'Révise et progresse',
                desc: 'Ton planning est prêt. Note chaque séance, vois ta progression et laisse l\'algorithme optimiser ton planning.',
                detail: 'Adaptatif',
              },
            ].map(function(s, i) {
              return (
                <div key={i} className="step-card fade-in" style={{ flex: 1, animationDelay: `${i * 0.15}s` }}>
                  {/* Numéro + Icône */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <span style={{ fontSize: 36, fontWeight: 900, color: '#EEF2FF', lineHeight: 1, letterSpacing: '-2px' }}>{s.num}</span>
                    <div style={{ width: 48, height: 48, background: '#fff', borderRadius: 14, border: '1.5px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                      {s.icon}
                    </div>
                  </div>

                  <div style={{ display: 'inline-block', background: '#EEF2FF', color: '#6366F1', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 100, marginBottom: 10 }}>
                    {s.detail}
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: '#1E1B4B', margin: '0 0 10px' }}>{s.titre}</h3>
                  <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.65, margin: 0 }}>{s.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CTA FINAL
      ══════════════════════════════════════════ */}
      <section style={{
        background: 'linear-gradient(135deg, #EEF0FB 0%, #E0E7FF 100%)',
        padding: '80px 24px',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <div className="fade-in" style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            background: '#6366F1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
          }}>
            <Zap size={28} color="#fff" fill="#fff" />
          </div>

          <h2 className="fade-in" style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 800, color: '#1E1B4B', margin: '0 0 16px' }}>
            Prêt à mieux réviser ?
          </h2>
          <p className="fade-in" style={{ fontSize: 17, color: '#64748B', lineHeight: 1.65, margin: '0 0 36px' }}>
            Rejoins RevisionFlow et arrête de réviser au hasard.
            Laisse l'algorithme construire le planning parfait pour toi.
          </p>

          <div className="fade-in cta-btns" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={onCommencer} className="btn-primary-landing" style={{ fontSize: 16, padding: '16px 32px' }}>
              Commencer gratuitement
              <ArrowRight size={18} />
            </button>
            <button onClick={onCommencer} className="btn-ghost-landing" style={{ fontSize: 15, padding: '15px 28px' }}>
              Se connecter
            </button>
          </div>

          <p className="fade-in" style={{ fontSize: 13, color: '#94A3B8', marginTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><CheckCircle size={13} color="#10B981" /> Gratuit</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><CheckCircle size={13} color="#10B981" /> Sans carte bancaire</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><CheckCircle size={13} color="#10B981" /> Données sécurisées</span>
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FOOTER MINIMAL
      ══════════════════════════════════════════ */}
      <footer style={{ background: '#1E1B4B', padding: '24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 8 }}>
          <div style={{ width: 26, height: 26, borderRadius: 7, background: '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={12} color="#fff" fill="#fff" />
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Revision<span style={{ color: '#A78BFA' }}>Flow</span></span>
        </div>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', margin: 0 }}>
          Projet Web S4 · ISEP 2026 · Yahia Mounim
        </p>
      </footer>
    </div>
  )
}
