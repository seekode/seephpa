# Visualiseur Interactif — Architecture PHP MVC (`seekode/training-skeleton`)

Application web pédagogique destinée aux apprenants débutants et intermédiaires en PHP afin de visualiser le cycle d'une requête HTTP et les responsabilités de chaque couche dans le projet [`seekode/training-skeleton`](https://github.com/seekode/training-skeleton.git).

## Lancer l'application

```bash
npm install
npm run dev
```

Puis ouvrez l'URL locale affichée dans le terminal (par défaut `http://localhost:5173`).

## Fonctionnalités pédagogiques

- **Vue d'ensemble interactive espacée (9 nœuds & flux animés)** :
  - `Utilisateur` → `.htaccess` → `router.php` → `Controller` → `Utilisateur` (réponse HTTP)
  - `Controller` ↔ `Model` ↔ `BDD` (PDO / MySQL)
  - `Template` (`src/templates/`) → `Views` (`src/views/`) → `Controller` (intégration par `require` via `render()`)
  - `Utils` → `router.php` (portée globale dans toute l'application : `render()`, `redirectTo()`, `splAutoload`)
- **Exploration par clic sur chaque bulle** : zoom fluide sur le nœud, mise en évidence de ses connexions actives, analogie concrète, fichiers associés et large aperçu de code réel.
- **4 scénarios CRUD animés (`CREATE`, `READ`, `UPDATE`, `DELETE`)** : mode présentation étape par étape (contrôles *Précédent*, *Suivant*, *Rejouer*, *Quitter* et flèches clavier `←` / `→` / `Échap`) avec exemples de code PHP/SQL colorés et copiables en un clic.
- **Mode Sombre / Mode Clair** adapté à la projection en salle de cours ou au travail en TP.
