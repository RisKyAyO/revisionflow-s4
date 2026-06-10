# RevisionFlow

Application web de planification de révisions pour étudiants.

## Fonctionnalités

- Importation de l'emploi du temps via fichier ICS ou lien de synchronisation
- Gestion des matières avec niveau de maîtrise et dates d'examens
- Génération automatique d'un planning de révisions (répétition espacée)
- Tableau de bord avec suivi quotidien et progression par matière
- Suivi des devoirs avec alertes d'urgence
- Statistiques : graphiques d'activité, heatmap, temps par matière
- Paramètres de disponibilité et préférences de sessions
- Synchronisation cloud via Supabase (données accessibles sur tous les appareils)

## Stack technique

- React 19 + Vite 8
- Bootstrap 5.3
- Supabase (authentification + stockage cloud)
- React Router v7
- Recharts (graphiques)
- date-fns + ical.js (parsing calendrier)
- Lucide React (icônes)
- Sonner (notifications)

## Lancer le projet

```bash
npm install
npm run dev
```

L'application est accessible sur `http://localhost:5173`.

## Auteur

Yahia Mounim — Projet Web S4, ISEP 2025-2026
