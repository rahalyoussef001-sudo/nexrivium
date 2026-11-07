# Développement et vérification

Le projet utilise Node 22.22.2 (`.nvmrc`). Activez cette version avec votre gestionnaire Node avant `npm install`, `npm run check`, `npm test` et `npm run build`. Les commandes de développement vérifient la version pour éviter une validation accidentelle avec Node 24.

Sur Windows sans gestionnaire Node, utilisez `./scripts/node22.ps1 check`, `./scripts/node22.ps1 test` ou `./scripts/node22.ps1 build`. Le script prépare Node 22.22.2 via npm, puis utilise cette version pour la commande choisie sans modifier le Node global.

Après changement du code : `graphify update .`. L'index ignore les audits, archives et déclarations générées ; le CLI Graphify est installé via uv avec l'extraction SQL. Le MCP du site utilise `/api/mcp` et le bridge stdio ; les anciens endpoints SSE ont été retirés.
