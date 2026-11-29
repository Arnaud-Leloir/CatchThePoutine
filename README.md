# AmauryGame
Game project in which a player can control Amaury's head to reach for poutines while avoiding Justin Trudeau's heads movin around in the screen

## Base de données partagée

Les joueurs et leurs meilleurs scores sont stockés sur Supabase, et non dans une base IndexedDB locale. Le classement partagé est visible par tous. Chaque navigateur reçoit une identité anonyme : un joueur ne peut créer ou modifier que son propre profil et son score.

Pour configurer le projet :

1. Crée un projet sur [Supabase](https://supabase.com/).
2. Dans **Authentication > Sign In / Providers**, active la connexion anonyme.
3. Dans **SQL Editor**, exécute le contenu de [`supabase.sql`](./supabase.sql).
4. Dans **Project Settings > API**, récupère l'URL du projet et sa clé publique `anon`/publishable. Remplace les deux valeurs de configuration au début de [`database.js`](./database.js).
   N'utilise jamais la clé `service_role` dans le code du navigateur.
5. Ouvre le jeu depuis un serveur web local ou un site hébergé en HTTPS. Les profils et les records seront ensuite partagés entre les joueurs.

L'identité anonyme est conservée dans les données du navigateur. Si un joueur efface ces données ou change d'appareil, il perd l'accès à son profil; une connexion avec compte serait nécessaire pour retrouver son profil dans ces cas.
