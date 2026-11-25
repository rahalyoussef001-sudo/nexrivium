# Nexrivium MCP Server (Model Context Protocol)

Nexrivium intègre un serveur MCP natif déployé directement sur **Cloudflare Workers**. Il permet à n'importe quel assistant IA (Antigravity, Claude Desktop, Cursor, custom agents) d'interagir en temps réel avec la base de données D1 du site.

---

## 🌐 Endpoints Cloudflare Déployés

- **Direct JSON-RPC 2.0 (Recommandé)** : `POST https://nexrivium.com/api/mcp`
- Les anciens endpoints SSE `/api/mcp/sse` et `/api/mcp/messages` renvoient HTTP 410. Utilisez JSON-RPC direct ou le bridge stdio ci-dessous ; le transport SSE incomplet a été retiré.

### Authentification
Toutes les requêtes d'écriture et d'appel d'outils doivent inclure le token d'accès :
- Header : `Authorization: Bearer <VOTRE_TOKEN_ADMIN_OU_CLE_MCP>` ou `X-MCP-Key: <VOTRE_TOKEN_ADMIN_OU_CLE_MCP>`
- Les tokens dans l'URL ne sont pas acceptés. Utilisez les en-têtes.

---

## 🛠️ Outils MCP Disponibles (10 Tools)

| Outil | Description |
| :--- | :--- |
| `search_articles` | Recherche plein texte d'articles, guides et benchmarks dans D1 |
| `get_article` | Récupère le contenu Markdown complet et les métadonnées d'un article |
| `list_articles` | Liste paginée des articles avec filtres (catégorie, brouillons) |
| `create_article` | Insère un nouvel article ou test directement dans la base D1 |
| `update_article` | Met à jour le markdown, le titre, la note ou le statut d'un article |
| `delete_article` | Supprime un article et ses associations de tags |
| `list_categories` | Liste les 4 silos éditoriaux (`guides`, `hardware`, `reviews`, `news`) |
| `list_games` | Liste les jeux et sujets hardware avec leur nombre d'articles |
| `add_game` | Ajoute un jeu PC ou sujet hardware au catalogue |
| `get_site_stats` | Télémétrie en temps réel (nombre d'articles, brouillons, jeux, vues) |

---

## 🔌 Configuration dans vos Assistants IA

### 1. Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "nexrivium": {
      "command": "node",
      "args": [
        "c:/Users/HP/.gemini/antigravity/scratch/nexrivium/mcp/nexrivium-mcp-bridge.cjs"
      ],
      "env": {
        "NEXRIVIUM_MCP_URL": "https://nexrivium.com/api/mcp",
        "NEXRIVIUM_MCP_TOKEN": "<VOTRE_TOKEN_ADMIN_OU_CLE_MCP>"
      }
    }
  }
}
```

### 2. Antigravity MCP Config (`mcp_config.json`)

```json
{
  "mcpServers": {
    "nexrivium": {
      "command": "node",
      "args": [
        "c:/Users/HP/.gemini/antigravity/scratch/nexrivium/mcp/nexrivium-mcp-bridge.cjs"
      ],
      "env": {
        "NEXRIVIUM_MCP_URL": "https://nexrivium.com/api/mcp",
        "NEXRIVIUM_MCP_TOKEN": "<VOTRE_TOKEN_ADMIN_OU_CLE_MCP>"
      }
    }
  }
}
```

### 3. Utilisation directe via cURL / HTTP

```bash
# Initialisation
curl -X POST https://nexrivium.com/api/mcp \
  -H "Authorization: Bearer <VOTRE_TOKEN_ADMIN_OU_CLE_MCP>" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}'

# Recherche d'articles
curl -X POST https://nexrivium.com/api/mcp \
  -H "Authorization: Bearer <VOTRE_TOKEN_ADMIN_OU_CLE_MCP>" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"search_articles","arguments":{"query":"RTX"}}}'
```

---

## Catalog MCP refs (aitmpl)

Optional marketing MCP configs from [claude-code-templates](https://github.com/davila7/claude-code-templates) live in `mcp/catalog/`. They are **not** the Nexrivium D1 editorial MCP.

| File | Purpose |
| :--- | :--- |
| `seo-aeo-geo.json` | HTTP MCP `https://seoaeogeo.app/mcp` |
| `google-search-console-crakseo.json` | HTTP MCP Search Console / Bing via CrakSEO |
| `google-ads-mcp-server.NOTE.md` | Catalog placeholder — not usable without a local FastMCP server |

Root `.mcp.json` (Claude Code) currently merges the two HTTP servers above. Enable them in your client only after reviewing vendor auth/privacy.
