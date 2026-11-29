// Nexrivium Native MCP (Model Context Protocol) Handler
import { constantTimeEqual, encodeStoredApiKey } from './server/security';
import { marked } from 'marked';
import { estimateReadingMinutes, sanitizeEditorialHtml } from './util';
import { reconcileAfboosterCatalog } from './offer-geo';
import { editorialRoute } from './editorial-route';

export interface Env {
  DB: D1Database;
  SESSION?: any;
  MEDIA?: any;
  MCP_API_KEY?: string;
  ADMIN_PASSWORD?: string;
  AFBOOSTER_TOKEN?: string;
}

export interface AuthResult {
  authenticated: boolean;
  permissions: 'all' | 'read_only';
  name: string;
}

export async function verifyMcpAuth(req: Request, env: Env): Promise<AuthResult> {
  const expectedMasterKey = env.MCP_API_KEY || env.ADMIN_PASSWORD;
  
  let token = '';
  const authHeader = req.headers.get('authorization') || '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else {
    const customHeader = req.headers.get('x-mcp-key') || req.headers.get('x-api-key') || req.headers.get('x-admin-token');
    if (customHeader) {
      token = customHeader.trim();
    }
  }

  if (!token) return { authenticated: false, permissions: 'read_only', name: '' };

  // Master key check
  if (expectedMasterKey && await constantTimeEqual(token, expectedMasterKey)) {
    return { authenticated: true, permissions: 'all', name: 'Master Admin' };
  }

  // Database key check in mcp_api_keys
  if (env.DB) {
    try {
      const encodedToken = await encodeStoredApiKey(token);
      const keyRecord = await env.DB
        .prepare('SELECT id, name, permissions, status FROM mcp_api_keys WHERE key = ? AND status = ?')
        .bind(encodedToken, 'active')
        .first();

      if (keyRecord) {
        // Asynchronously update last_used_at
        env.DB.prepare("UPDATE mcp_api_keys SET last_used_at = datetime('now') WHERE id = ?")
          .bind(keyRecord.id)
          .run()
          .catch(() => {});

        return {
          authenticated: true,
          permissions: (keyRecord.permissions as any) === 'read_only' ? 'read_only' : 'all',
          name: keyRecord.name as string
        };
      }

      // One-release compatibility path for plaintext legacy keys. Upgrade on successful use.
      const legacyRecord = await env.DB
        .prepare('SELECT id, name, permissions, status FROM mcp_api_keys WHERE key = ? AND status = ?')
        .bind(token, 'active')
        .first();
      if (legacyRecord) {
        await env.DB.prepare('UPDATE mcp_api_keys SET key = ?, last_used_at = datetime(\'now\') WHERE id = ?')
          .bind(encodedToken, legacyRecord.id)
          .run();
        return {
          authenticated: true,
          permissions: (legacyRecord.permissions as any) === 'read_only' ? 'read_only' : 'all',
          name: legacyRecord.name as string
        };
      }
    } catch (e) {
      console.error('Error verifying DB key:', e);
    }
  }

  return { authenticated: false, permissions: 'read_only', name: '' };
}

// MCP 2024-11-05 Tool Definitions (14 Tools)
export const MCP_TOOLS = [
  {
    name: 'search_articles',
    description: 'Rechercher des articles, guides et benchmarks dans la base de données D1 de Nexrivium.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Mots-clés de recherche (titre, sous-titre ou contenu)' },
        category: { type: 'string', enum: ['guides', 'hardware', 'reviews', 'news'], description: 'Filtrer par catégorie' },
        limit: { type: 'number', description: 'Nombre max de résultats (défaut: 10, max: 50)' }
      },
      required: ['query']
    }
  },
  {
    name: 'get_article',
    description: 'Récupérer le contenu markdown complet et toutes les métadonnées d\'un article par son slug, sa catégorie ou son route_path.',
    inputSchema: {
      type: 'object',
      properties: {
        category: { type: 'string', enum: ['guides', 'hardware', 'reviews', 'news'], description: 'Catégorie de l\'article' },
        slug: { type: 'string', description: 'Identifiant d\'URL unique de l\'article (ou slug--lang)' },
        route_path: { type: 'string', description: 'Chemin de route complet (ex: /fr/guides/endfield-pc-installation)' },
        language: { type: 'string', description: 'Code langue optionnel (ex: fr, ja) si slug public fourni' }
      }
    }
  },
  {
    name: 'list_articles',
    description: 'Lister les articles les plus récents avec pagination et filtres.',
    inputSchema: {
      type: 'object',
      properties: {
        category: { type: 'string', enum: ['guides', 'hardware', 'reviews', 'news'], description: 'Catégorie' },
        limit: { type: 'number', description: 'Nombre d\'articles (défaut: 20)' },
        offset: { type: 'number', description: 'Décalage pour pagination' },
        includeDrafts: { type: 'boolean', description: 'Inclure les brouillons' }
      }
    }
  },
  {
    name: 'create_article',
    description: 'Créer un nouvel article ou guide dans la base de données D1 de Nexrivium.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Titre complet de l\'article' },
        slug: { type: 'string', description: 'Slug URL (ex: rtx-5080-benchmarks)' },
        category_slug: { type: 'string', enum: ['guides', 'hardware', 'reviews', 'news'], description: 'Catégorie cible' },
        dek: { type: 'string', description: 'Sous-titre / accroche éditoriale' },
        body_md: { type: 'string', description: 'Contenu complet au format Markdown' },
        cover: { type: 'string', description: 'URL de l\'image de couverture' },
        cover_alt: { type: 'string', description: 'Texte alternatif de l\'image' },
        game_slug: { type: 'string', description: 'Slug du jeu associé (optionnel)' },
        author_id: { type: 'number', description: 'ID de l\'auteur (1: Mercer, 2: Vance, 3: Rostova, 4: Chen)' },
        rating: { type: 'string', description: 'Note sur 10 (ex: "9.2", sans "/10")' },
        tier: { type: 'string', description: 'Rang de tier list (S, A, B, C)' },
        verdict: { type: 'string', description: 'Verdict éditorial' },
        draft: { type: 'boolean', description: 'Si vrai, enregistré comme brouillon non public' }
        ,language: { type: 'string', description: 'Langue BCP47 ; avec route_path, crée une version localisée D1' }
        ,route_path: { type: 'string', description: 'URL locale /langue/catégorie/slug ; doit correspondre au contenu' }
        ,translation_group: { type: 'string', description: 'Identifiant commun des versions traduites' }
        ,offer_id: { type: 'string', description: 'Identifiant exact de l’offre associée' }
      },
      required: ['title', 'slug', 'category_slug', 'body_md']
    }
  },
  {
    name: 'update_article',
    description: 'Mettre à jour un article existant dans la base D1.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number', description: 'ID unique de l\'article' },
        title: { type: 'string' },
        dek: { type: 'string' },
        body_md: { type: 'string' },
        cover: { type: 'string' },
        rating: { type: 'string' },
        verdict: { type: 'string' },
        tier: { type: 'string' },
        draft: { type: 'boolean' }
      },
      required: ['id']
    }
  },
  {
    name: 'delete_article',
    description: 'Supprimer un article de la base de données D1 par son identifiant.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number', description: 'ID unique de l\'article à supprimer' }
      },
      required: ['id']
    }
  },
  {
    name: 'list_categories',
    description: 'Lister les 4 grands silos éditoriaux de Nexrivium avec le nombre d\'articles publiés.',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'list_games',
    description: 'Lister tous les jeux PC et sujets hardware référencés.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Nombre max de jeux (défaut: 50)' }
      }
    }
  },
  {
    name: 'add_game',
    description: 'Ajouter un nouveau jeu PC au catalogue Nexrivium.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Nom du jeu' },
        slug: { type: 'string', description: 'Slug URL' },
        publisher: { type: 'string', description: 'Éditeur / Développeur' },
        platforms: { type: 'string', description: 'Plateformes (ex: "PC (Steam, Epic)")' }
      },
      required: ['name', 'slug']
    }
  },
  {
    name: 'get_site_stats',
    description: 'Consulter les statistiques complètes de la base D1 (total articles, brouillons, jeux, vues globales).',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  // --- NOUVEAUX OUTILS DE CONTRÔLE GLOBAL DU SITE ---
  {
    name: 'get_homepage_config',
    description: 'Consulter la configuration complète de la page d\'accueil (slides du Hero Spotlight, titres des sections, ticker d\'annonce).',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'update_homepage_config',
    description: 'Modifier la configuration de la page d\'accueil (slides Hero, vidéo de fond, CTA, titres de sections, ticker d\'annonce).',
    inputSchema: {
      type: 'object',
      properties: {
        hero_slides: {
          type: 'array',
          description: 'Liste des slides du carrousel Hero Spotlight',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              tagline: { type: 'string' },
              videoUrl: { type: 'string' },
              posterUrl: { type: 'string' },
              genre: { type: 'string' },
              pillText: { type: 'string' },
              playUrl: { type: 'string' },
              reviewUrl: { type: 'string' },
              badgeText: { type: 'string' },
              badgeType: { type: 'string' }
            }
          }
        },
        announcement_bar: {
          type: 'object',
          properties: {
            active: { type: 'boolean' },
            text: { type: 'string' },
            link: { type: 'string' },
            glow: { type: 'boolean' }
          }
        },
        games_section_title: { type: 'string' },
        guides_section_title: { type: 'string' },
        hardware_section_title: { type: 'string' },
        news_section_title: { type: 'string' }
      }
    }
  },
  {
    name: 'get_theme_settings',
    description: 'Consulter les réglages de thème, de style et de design (couleur néon d\'accent, effet de lueur, CSS custom).',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'update_theme_settings',
    description: 'Mettre à jour les couleurs d\'accent, le mode néon et injecter du CSS personnalisé en direct sur tout le site.',
    inputSchema: {
      type: 'object',
      properties: {
        accent_color: { type: 'string', description: 'Code hex de la couleur d\'accent (ex: "#03A9F4", "#a855f7", "#22c55e", "#f43f5e")' },
        accent_glow: { type: 'boolean', description: 'Activer la lueur néon autour des boutons et titres' },
        theme_mode: { type: 'string', enum: ['dark-cyber', 'ultra-black', 'midnight-blue'] },
        custom_css: { type: 'string', description: 'Règles CSS personnalisées injectées dans le <head>' }
      }
    }
  },
  {
    name: 'execute_sql_query',
    description: 'Exécuter une requête SQL en lecture seule (SELECT / WITH) sur la base Cloudflare D1 nexrivium-db (nécessite accès total ; mcp_api_keys exclu).',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Instruction SQL de lecture uniquement (SELECT ou WITH CTE)' },
        params: { type: 'array', description: 'Paramètres bindés optionnels' }
      },
      required: ['query']
    }
  },
  {
    name: 'get_afbooster_offers',
    description: 'Consulter la liste des offres d\'affiliation gaming depuis l\'MCP AFBooster (pays autorisés/GEOs, payouts, liens de tracking).',
    inputSchema: {
      type: 'object',
      properties: {
        geo: { type: 'string', description: 'Filtrer par code pays ISO (ex: FR, US, DE, JP)' },
        live: { type: 'boolean', description: 'Forcer un appel en direct sur l\'MCP AFBooster au lieu du cache' }
      }
    }
  },
  {
    name: 'sync_afbooster_offers',
    description: 'Déclencher la synchronisation et la réconciliation complète des offres gaming avec l\'MCP AFBooster (détecte les nouvelles offres, modifiées, et en pause/retirées).',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'list_afbooster_capabilities',
    description: 'Lister les outils de lecture disponibles sur le MCP AFBooster sans exposer le jeton de connexion.',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'get_afbooster_clicks',
    description: 'Lire les click logs du MCP AFBooster avec filtres de date et d’offre.',
    inputSchema: {
      type: 'object',
      properties: {
        date_preset: { type: 'string', enum: ['today', 'yesterday', 'last_7_days', 'last_30_days', 'this_month', 'last_month', 'all_time'] },
        date_from: { type: 'string', description: 'Date de début YYYY-MM-DD' },
        date_to: { type: 'string', description: 'Date de fin YYYY-MM-DD' },
        offer_id: { type: 'number', description: 'Identifiant de l’offre AFBooster' },
        limit: { type: 'number', minimum: 1, maximum: 500, default: 50 }
      }
    }
  },
  {
    name: 'get_afbooster_conversions',
    description: 'Lire les conversions enregistrées chez AFBooster avec filtres de date, offre, statut, pays.',
    inputSchema: {
      type: 'object',
      properties: {
        date_preset: { type: 'string', enum: ['today', 'yesterday', 'last_7_days', 'last_30_days', 'this_month', 'last_month', 'all_time'] },
        date_from: { type: 'string', description: 'Date de début YYYY-MM-DD' },
        date_to: { type: 'string', description: 'Date de fin YYYY-MM-DD' },
        offer_id: { type: 'number', description: 'Identifiant de l’offre AFBooster' },
        status: { type: 'string', enum: ['approved', 'pending', 'rejected'] },
        country: { type: 'string', description: 'Code pays ISO' },
        limit: { type: 'number', minimum: 1, maximum: 500, default: 50 }
      }
    }
  },
  {
    name: 'get_afbooster_stats',
    description: 'Consulter les statistiques agrégées AFBooster (clics, conversions, gains/earnings, CR, EPC).',
    inputSchema: {
      type: 'object',
      properties: {
        date_preset: { type: 'string', enum: ['today', 'yesterday', 'last_7_days', 'last_30_days', 'this_month', 'last_month', 'all_time'] },
        date_from: { type: 'string', description: 'Date de début YYYY-MM-DD' },
        date_to: { type: 'string', description: 'Date de fin YYYY-MM-DD' },
        offer_id: { type: 'number', description: 'Identifiant de l’offre AFBooster' },
        group_by: { type: 'string', enum: ['day', 'offer', 'country'] }
      }
    }
  }
];

function normalizeRatingInput(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const cleaned = String(value).trim().replace(/\s*\/\s*10$/i, '').trim();
  return cleaned || null;
}

async function syncAfboosterOffersCatalog(db: D1Database, token: string) {
  const res = await fetch('https://api.afbooster.com/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method: 'tools/call', params: { name: 'get_my_offers', arguments: {} } })
  });
  if (!res.ok) throw new Error(`AFBooster MCP returned HTTP ${res.status}`);
  const data: any = await res.json();
  let rawOffers: any[] = [];
  if (data?.result?.content?.[0]?.text) {
    const parsed = JSON.parse(data.result.content[0].text);
    rawOffers = parsed.data?.offers || parsed.offers || [];
  }
  const previousRow = await db.prepare("SELECT value FROM site_settings WHERE key = 'afbooster_gaming_offers'").first<{ value: string }>();
  let previousOffers: any[] = [];
  try {
    const previousCatalog = previousRow?.value ? JSON.parse(previousRow.value) : null;
    if (Array.isArray(previousCatalog?.offers)) previousOffers = previousCatalog.offers;
  } catch { /* A malformed cache must not prevent a catalog refresh. */ }
  const reconciled = reconcileAfboosterCatalog(rawOffers, previousOffers);
  await db.prepare(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES ('afbooster_gaming_offers', ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).bind(JSON.stringify(reconciled), reconciled.lastSynced).run();
  return reconciled;
}

// Execute MCP Tool
export async function executeMcpTool(
  name: string,
  args: Record<string, any>,
  env: Env,
  authContext?: { permissions: 'all' | 'read_only' }
): Promise<any> {
  const db = env.DB;
  if (!db) {
    throw new Error('D1 Database binding (env.DB) is not available');
  }

  // Check write permissions
  const writeTools = [
    'create_article',
    'update_article',
    'sync_afbooster_offers',
    'delete_article',
    'add_game',
    'update_homepage_config',
    'update_theme_settings',
    'execute_sql_query'
  ];

  if (authContext?.permissions === 'read_only' && writeTools.includes(name)) {
    throw new Error(`Permission refusée : Cette clé API MCP est restreinte en 'lecture seule' (read_only). L'outil '${name}' requiert l'accès total.`);
  }

  switch (name) {
    case 'search_articles': {
      const q = String(args.query || '').trim();
      const cat = args.category ? String(args.category).trim() : null;
      const limit = Math.min(Number(args.limit) || 10, 50);

      let sql = `
        SELECT a.id, a.slug, a.title, a.dek, a.cover, a.reading_time, a.published_at, a.rating, a.tier,
               c.slug AS catSlug, c.name AS catName, au.name AS authorName
        FROM articles a
        JOIN categories c ON c.id = a.category_id
        LEFT JOIN authors au ON au.id = a.author_id
        WHERE a.draft = 0 AND (a.title LIKE ?1 OR a.dek LIKE ?1 OR a.body_md LIKE ?1)
      `;
      const binds: any[] = [`%${q}%`];

      if (cat) {
        sql += ` AND c.slug = ?2`;
        binds.push(cat);
      }

      sql += ` ORDER BY a.published_at DESC LIMIT ?${binds.length + 1}`;
      binds.push(limit);

      const stmt = db.prepare(sql);
      const res = await stmt.bind(...binds).all();
      return { total: res.results?.length || 0, query: q, category: cat, articles: res.results };
    }

    case 'get_article': {
      const routePath = String(args.route_path || '').trim();
      const catSlug = String(args.category || '').trim();
      const slug = String(args.slug || '').trim();
      const lang = args.language ? String(args.language).trim().toLowerCase() : '';

      const baseSelect = `
        SELECT a.*, c.slug AS catSlug, c.name AS catName,
               au.name AS authorName, au.role AS authorRole, au.bio AS authorBio,
               g.name AS gameName, g.slug AS gameSlug
        FROM articles a
        JOIN categories c ON c.id = a.category_id
        LEFT JOIN authors au ON au.id = a.author_id
        LEFT JOIN games g ON g.id = a.game_id
      `;

      let row: Record<string, unknown> | null = null;
      if (routePath) {
        const normalizedRoute = routePath.startsWith('/') ? routePath : `/${routePath}`;
        row = await db.prepare(`${baseSelect} WHERE a.route_path = ?1 LIMIT 1`).bind(normalizedRoute).first();
      } else if (catSlug && slug) {
        const localizedSlug = lang && !slug.includes('--') ? `${slug}--${lang}` : '';
        if (localizedSlug) {
          row = await db.prepare(`${baseSelect} WHERE c.slug = ?1 AND (a.slug = ?2 OR a.slug = ?3) ORDER BY CASE WHEN a.slug = ?2 THEN 0 ELSE 1 END LIMIT 1`).bind(catSlug, localizedSlug, slug).first();
        } else {
          row = await db.prepare(`${baseSelect} WHERE c.slug = ?1 AND (a.slug = ?2 OR a.slug LIKE ?3) ORDER BY CASE WHEN a.slug = ?2 THEN 0 ELSE 1 END LIMIT 1`).bind(catSlug, slug, `${slug}--%`).first();
        }
      } else {
        throw new Error('Paramètres requis : fournissez route_path, ou category et slug.');
      }

      if (!row) throw new Error(`Article non trouvé pour ${routePath || `${catSlug}/${slug}`}`);
      return row;
    }

    case 'list_articles': {
      const cat = args.category ? String(args.category).trim() : null;
      const limit = Math.min(Number(args.limit) || 20, 100);
      const offset = Math.max(Number(args.offset) || 0, 0);
      const includeDrafts = Boolean(args.includeDrafts);

      let sql = `
        SELECT a.id, a.slug, a.route_path, a.language, a.translation_group, a.offer_id, a.title, a.dek, a.reading_time, a.published_at, a.rating, a.tier, a.draft, a.views,
               c.slug AS catSlug, c.name AS catName, au.name AS authorName
        FROM articles a
        JOIN categories c ON c.id = a.category_id
        LEFT JOIN authors au ON au.id = a.author_id
        WHERE 1=1
      `;
      const binds: any[] = [];

      if (!includeDrafts) {
        sql += ` AND a.draft = 0`;
      }
      if (cat) {
        sql += ` AND c.slug = ?${binds.length + 1}`;
        binds.push(cat);
      }

      sql += ` ORDER BY a.published_at DESC LIMIT ?${binds.length + 1} OFFSET ?${binds.length + 2}`;
      binds.push(limit, offset);

      const res = await db.prepare(sql).bind(...binds).all();
      return { count: res.results?.length || 0, limit, offset, articles: res.results };
    }

    case 'create_article': {
      const { title, slug, category_slug, dek, body_md, cover, cover_alt, game_slug, author_id, rating, tier, verdict, draft } = args;
      const language=String(args.language||'en').toLowerCase();
      const route=args.route_path ? editorialRoute(language,String(category_slug),String(slug),String(args.route_path)) : null;
      const storedSlug=route?`${slug}--${language}`:slug;

      const catRow = await db.prepare('SELECT id FROM categories WHERE slug = ?').bind(category_slug).first();
      if (!catRow) throw new Error(`Catégorie invalide: "${category_slug}"`);
      const categoryId = catRow.id;

      let gameId = null;
      if (game_slug) {
        const gameRow = await db.prepare('SELECT id FROM games WHERE slug = ?').bind(game_slug).first();
        if (gameRow) gameId = gameRow.id;
      }

      const bodyHtml = sanitizeEditorialHtml(marked.parse(String(body_md || ''), { async: false }) as string);
      const readingTime = estimateReadingMinutes(bodyHtml);
      const normalizedRating = normalizeRatingInput(rating);
      const now = new Date().toISOString().slice(0, 10);

      const res = await db.prepare(`
        INSERT INTO articles (
          title, slug, category_id, dek, body_md, body_html, cover, cover_alt, game_id, author_id,
          reading_time, rating, tier, verdict, draft, published_at, updated_at, language, route_path, translation_group, offer_id, article_template
        ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?16, ?17, ?18, ?19, ?20, ?21)
      `).bind(
        title, storedSlug, categoryId, dek || null, body_md, bodyHtml, cover || null, cover_alt || null,
        gameId, author_id || 1, readingTime, normalizedRating, tier || null, verdict || null,
        draft ? 1 : 0, now, language, route, args.translation_group || null, args.offer_id || null, route?'campaign':'article'
      ).run();

      return {
        success: true,
        message: 'Article créé avec succès',
        article: { id: res.meta?.last_row_id, title, slug, category: category_slug, reading_time: readingTime, published_at: now }
      };
    }

    case 'update_article': {
      const id = Number(args.id);
      if (!id) throw new Error('ID article requis pour la mise à jour');

      const fields: string[] = [];
      const binds: any[] = [];

      if (args.title !== undefined) { fields.push(`title = ?${binds.length + 1}`); binds.push(args.title); }
      if (args.dek !== undefined) { fields.push(`dek = ?${binds.length + 1}`); binds.push(args.dek); }
      if (args.body_md !== undefined) {
        const bodyHtml = sanitizeEditorialHtml(marked.parse(String(args.body_md || ''), { async: false }) as string);
        fields.push(`body_md = ?${binds.length + 1}`); binds.push(args.body_md);
        fields.push(`body_html = ?${binds.length + 1}`); binds.push(bodyHtml);
        fields.push(`reading_time = ?${binds.length + 1}`); binds.push(estimateReadingMinutes(bodyHtml));
      }
      if (args.cover !== undefined) { fields.push(`cover = ?${binds.length + 1}`); binds.push(args.cover); }
      if (args.rating !== undefined) { fields.push(`rating = ?${binds.length + 1}`); binds.push(normalizeRatingInput(args.rating)); }
      if (args.verdict !== undefined) { fields.push(`verdict = ?${binds.length + 1}`); binds.push(args.verdict); }
      if (args.tier !== undefined) { fields.push(`tier = ?${binds.length + 1}`); binds.push(args.tier); }
      if (args.draft !== undefined) { fields.push(`draft = ?${binds.length + 1}`); binds.push(args.draft ? 1 : 0); }

      if (fields.length === 0) throw new Error('Aucun champ fourni pour la mise à jour');

      fields.push(`updated_at = ?${binds.length + 1}`);
      binds.push(new Date().toISOString().slice(0, 10));

      const sql = `UPDATE articles SET ${fields.join(', ')} WHERE id = ?${binds.length + 1}`;
      binds.push(id);

      await db.prepare(sql).bind(...binds).run();
      return { success: true, message: `Article ${id} mis à jour avec succès` };
    }

    case 'delete_article': {
      const id = Number(args.id);
      if (!id) throw new Error('ID d\'article valide requis');
      await db.prepare('DELETE FROM articles WHERE id = ?').bind(id).run();
      return { success: true, message: `Article ${id} supprimé` };
    }

    case 'list_categories': {
      const res = await db.prepare(`
        SELECT c.id, c.slug, c.name, c.description, COUNT(a.id) AS article_count
        FROM categories c
        LEFT JOIN articles a ON a.category_id = c.id AND a.draft = 0
        GROUP BY c.id
      `).all();
      return { categories: res.results };
    }

    case 'list_games': {
      const limit = Math.min(Number(args.limit) || 50, 100);
      const res = await db.prepare(`
        SELECT g.id, g.slug, g.name, g.publisher, g.platforms, COUNT(a.id) AS article_count
        FROM games g
        LEFT JOIN articles a ON a.game_id = g.id AND a.draft = 0
        GROUP BY g.id
        ORDER BY g.name ASC
        LIMIT ?
      `).bind(limit).all();
      return { total: res.results?.length || 0, games: res.results };
    }

    case 'add_game': {
      const { name: gameName, slug, publisher, platforms } = args;
      const res = await db.prepare(`
        INSERT INTO games (name, slug, publisher, platforms) VALUES (?1, ?2, ?3, ?4)
      `).bind(gameName, slug, publisher || null, platforms || 'PC (Windows)').run();
      return { success: true, message: `Jeu "${gameName}" ajouté`, id: res.meta?.last_row_id };
    }

    case 'get_site_stats': {
      const totalArticles = await db.prepare('SELECT COUNT(*) as count FROM articles').first<{ count: number }>();
      const published = await db.prepare('SELECT COUNT(*) as count FROM articles WHERE draft = 0').first<{ count: number }>();
      const drafts = await db.prepare('SELECT COUNT(*) as count FROM articles WHERE draft = 1').first<{ count: number }>();
      const totalViews = await db.prepare('SELECT SUM(views) as total FROM articles').first<{ total: number }>();
      const totalGames = await db.prepare('SELECT COUNT(*) as count FROM games').first<{ count: number }>();
      const totalKeys = await db.prepare('SELECT COUNT(*) as count FROM mcp_api_keys WHERE status = "active"').first<{ count: number }>();

      return {
        articles: {
          total: totalArticles?.count || 0,
          published: published?.count || 0,
          drafts: drafts?.count || 0,
          total_views: totalViews?.total || 0
        },
        games_tracked: totalGames?.count || 0,
        active_mcp_keys: totalKeys?.count || 0,
        categories_count: 4,
        status: 'online',
        edge_node: 'Cloudflare Workers (nexrivium-db)'
      };
    }

    // --- OUTILS DE CONTRÔLE GLOBAL DU SITE & DESIGN ---
    case 'get_homepage_config': {
      const row = await db.prepare('SELECT value FROM site_settings WHERE key = "homepage_config"').first<{ value: string }>();
      if (!row) return {};
      return JSON.parse(row.value);
    }

    case 'update_homepage_config': {
      const current = await db.prepare('SELECT value FROM site_settings WHERE key = "homepage_config"').first<{ value: string }>();
      let cfg = current ? JSON.parse(current.value) : {};

      if (args.hero_slides) cfg.hero_slides = args.hero_slides;
      if (args.announcement_bar) cfg.announcement_bar = args.announcement_bar;
      if (args.games_section_title) cfg.games_section_title = args.games_section_title;
      if (args.guides_section_title) cfg.guides_section_title = args.guides_section_title;
      if (args.hardware_section_title) cfg.hardware_section_title = args.hardware_section_title;
      if (args.news_section_title) cfg.news_section_title = args.news_section_title;

      await db.prepare('INSERT INTO site_settings (key, value, updated_at) VALUES ("homepage_config", ?, datetime("now")) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at')
        .bind(JSON.stringify(cfg))
        .run();

      return { success: true, message: 'Configuration de la page d\'accueil mise à jour en direct', config: cfg };
    }

    case 'get_theme_settings': {
      const row = await db.prepare('SELECT value FROM site_settings WHERE key = "theme_settings"').first<{ value: string }>();
      if (!row) return {};
      return JSON.parse(row.value);
    }

    case 'update_theme_settings': {
      const current = await db.prepare('SELECT value FROM site_settings WHERE key = "theme_settings"').first<{ value: string }>();
      let cfg = current ? JSON.parse(current.value) : {};

      if (args.accent_color !== undefined) {
        if (typeof args.accent_color !== 'string') {
          throw new Error('Invalid accent color: must be a string');
        }
        const trimmedColor = args.accent_color.trim();
        if (trimmedColor && !/^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(trimmedColor)) {
          throw new Error('Invalid accent color: expected #RGB or #RRGGBB hex format');
        }
        cfg.accent_color = trimmedColor;
      }
      if (args.accent_glow !== undefined) cfg.accent_glow = Boolean(args.accent_glow);
      if (args.theme_mode !== undefined) cfg.theme_mode = args.theme_mode;
      if (args.custom_css !== undefined) {
        if (typeof args.custom_css !== 'string') {
          throw new Error('Custom CSS must be a string');
        }
        if (args.custom_css.length > 16384) {
          throw new Error('Custom CSS exceeds 16384 character limit');
        }
        if (/[<>]/.test(args.custom_css) || /@import\b/i.test(args.custom_css) || /url\s*\(/i.test(args.custom_css) || /expression\s*\(/i.test(args.custom_css) || /<style/i.test(args.custom_css)) {
          throw new Error('Custom CSS must not contain HTML, @import, url(), or expression()');
        }
        cfg.custom_css = args.custom_css;
      }

      await db.prepare('INSERT INTO site_settings (key, value, updated_at) VALUES ("theme_settings", ?, datetime("now")) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at')
        .bind(JSON.stringify(cfg))
        .run();

      return { success: true, message: 'Paramètres de thème et design mis à jour en direct', theme: cfg };
    }

    case 'execute_sql_query': {
      const q = String(args.query || '').trim();
      const params = Array.isArray(args.params) ? args.params : [];

      const stripped = q
        .replace(/--[^\r\n]*/g, ' ')
        .replace(/\/\*[\s\S]*?\*\//g, ' ')
        .replace(/'(?:''|[^'])*'/g, "''")
        .replace(/"(?:""|[^"])*"/g, '""')
        .trim()
        .replace(/;+\s*$/, '');

      // Enforce single read-only SELECT / WITH CTE operations with no mutating keywords
      if (
        !stripped ||
        stripped.includes(';') ||
        !/^(?:WITH|SELECT)\b/i.test(stripped) ||
        /\b(?:INSERT|UPDATE|DELETE|REPLACE|DROP|ALTER|CREATE|ATTACH|DETACH|PRAGMA|VACUUM|REINDEX)\b/i.test(stripped)
      ) {
        throw new Error('Opération interdite : Seules les requêtes de lecture (SELECT / WITH) sont autorisées via cet outil.');
      }

      // Block access to security-sensitive tables and legacy credential keys
      const boundText = params.map((p) => String(p ?? '')).join(' ');
      if (
        /\b(?:mcp_api_keys|sqlite_master|sqlite_schema|sqlite_temp_master|sqlite_temp_schema)\b/i.test(stripped) ||
        /\bmeta_settings\b/i.test(q) ||
        /\bmeta_settings\b/i.test(boundText)
      ) {
        throw new Error('Accès interdit : La table mcp_api_keys ou les clés sensibles ne peuvent pas être interrogées via cet outil.');
      }

      const stmt = db.prepare(q);
      const res = params.length > 0 ? await stmt.bind(...params).all() : await stmt.all();
      const rawRows = Array.isArray(res.results) ? res.results : [];
      const safeRows = rawRows.filter((row: any) => {
        if (!row || typeof row !== 'object') return true;
        if (typeof row.key === 'string' && /^(?:meta_settings|.*(?:secret|token|password).*)$/i.test(row.key)) {
          return false;
        }
        return !Object.values(row).some(
          (val) => typeof val === 'string' && /"access_token"\s*:/i.test(val)
        );
      });

      return {
        success: true,
        query: q,
        results_count: safeRows.length,
        results: safeRows
      };
    }

    case 'get_afbooster_offers': {
      const geoFilter = args.geo ? String(args.geo).toUpperCase() : null;
      const forceLive = Boolean(args.live);
      let cached: any = null;

      if (forceLive) {
        const token = env.AFBOOSTER_TOKEN;
        if (!token) {
          throw new Error('AFBOOSTER_TOKEN secret is not configured on Cloudflare Workers');
        }
        cached = await syncAfboosterOffersCatalog(db, token);
      } else {
        try {
          const row = await db.prepare("SELECT value, updated_at FROM site_settings WHERE key = 'afbooster_gaming_offers'").first();
          if (row && row.value) cached = JSON.parse(row.value as string);
        } catch {}
      }

      let offers = cached?.offers || [];
      if (geoFilter) {
        offers = offers.filter((o: any) => o.geos?.includes(geoFilter) || o.geos?.includes('ALL'));
      }
      return {
        total: offers.length,
        source: forceLive ? 'live' : 'cache',
        last_synced: cached?.lastSynced || null,
        offers
      };
    }

    case 'sync_afbooster_offers': {
      const token = env.AFBOOSTER_TOKEN;
      if (!token) {
        throw new Error('AFBOOSTER_TOKEN secret is not configured on Cloudflare Workers');
      }
      const reconciled = await syncAfboosterOffersCatalog(db, token);

      return {
        success: true,
        message: `${reconciled.offers.length} offres gaming synchronisées avec succès depuis AFBooster MCP`,
        total: reconciled.offers.length,
        offers: reconciled.offers
      };
    }

    case 'list_afbooster_capabilities': {
      const token = env.AFBOOSTER_TOKEN;
      if (!token) throw new Error('AFBOOSTER_TOKEN secret is not configured on Cloudflare Workers');
      const response = await fetch('https://api.afbooster.com/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ jsonrpc: '2.0', id: crypto.randomUUID(), method: 'tools/list', params: {} })
      });
      if (!response.ok) throw new Error(`AFBooster MCP returned HTTP ${response.status}`);
      const payload: any = await response.json();
      if (payload?.error) throw new Error(payload.error.message || 'AFBooster MCP tools/list failed');
      return {
        tools: (payload?.result?.tools || []).map((tool: any) => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema
        }))
      };
    }

    case 'get_afbooster_clicks': {
      const token = env.AFBOOSTER_TOKEN;
      if (!token) throw new Error('AFBOOSTER_TOKEN secret is not configured on Cloudflare Workers');
      const allowedKeys = ['date_preset', 'date_from', 'date_to', 'offer_id', 'limit'];
      const forwardedArgs = Object.fromEntries(
        Object.entries(args || {}).filter(([key, value]) => allowedKeys.includes(key) && value !== undefined && value !== null && value !== '')
      );
      const response = await fetch('https://api.afbooster.com/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ jsonrpc: '2.0', id: crypto.randomUUID(), method: 'tools/call', params: { name: 'get_clicks', arguments: forwardedArgs } })
      });
      if (!response.ok) throw new Error(`AFBooster MCP returned HTTP ${response.status}`);
      const payload: any = await response.json();
      if (payload?.error) throw new Error(payload.error.message || 'AFBooster MCP get_clicks failed');
      const text = payload?.result?.content?.find((item: any) => item.type === 'text')?.text;
      if (!text) return { clicks: [], raw: payload?.result || null };
      try {
        return JSON.parse(text);
      } catch {
        return { raw: text };
      }
    }

    case 'get_afbooster_conversions': {
      const token = env.AFBOOSTER_TOKEN;
      if (!token) throw new Error('AFBOOSTER_TOKEN secret is not configured on Cloudflare Workers');
      const allowedKeys = ['date_preset', 'date_from', 'date_to', 'offer_id', 'status', 'country', 'limit'];
      const forwardedArgs = Object.fromEntries(
        Object.entries(args || {}).filter(([key, value]) => allowedKeys.includes(key) && value !== undefined && value !== null && value !== '')
      );
      const response = await fetch('https://api.afbooster.com/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ jsonrpc: '2.0', id: crypto.randomUUID(), method: 'tools/call', params: { name: 'get_conversions', arguments: forwardedArgs } })
      });
      if (!response.ok) throw new Error(`AFBooster MCP returned HTTP ${response.status}`);
      const payload: any = await response.json();
      if (payload?.error) throw new Error(payload.error.message || 'AFBooster MCP get_conversions failed');
      const text = payload?.result?.content?.find((item: any) => item.type === 'text')?.text;
      if (!text) return { conversions: [], raw: payload?.result || null };
      try {
        return JSON.parse(text);
      } catch {
        return { raw: text };
      }
    }

    case 'get_afbooster_stats': {
      const token = env.AFBOOSTER_TOKEN;
      if (!token) throw new Error('AFBOOSTER_TOKEN secret is not configured on Cloudflare Workers');
      const allowedKeys = ['date_preset', 'date_from', 'date_to', 'offer_id', 'group_by'];
      const forwardedArgs = Object.fromEntries(
        Object.entries(args || {}).filter(([key, value]) => allowedKeys.includes(key) && value !== undefined && value !== null && value !== '')
      );
      const response = await fetch('https://api.afbooster.com/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ jsonrpc: '2.0', id: crypto.randomUUID(), method: 'tools/call', params: { name: 'get_stats', arguments: forwardedArgs } })
      });
      if (!response.ok) throw new Error(`AFBooster MCP returned HTTP ${response.status}`);
      const payload: any = await response.json();
      if (payload?.error) throw new Error(payload.error.message || 'AFBooster MCP get_stats failed');
      const text = payload?.result?.content?.find((item: any) => item.type === 'text')?.text;
      if (!text) return { stats: [], raw: payload?.result || null };
      try {
        return JSON.parse(text);
      } catch {
        return { raw: text };
      }
    }

    default:
      throw new Error(`Outil inconnu : "${name}"`);
  }
}

// Router JSON-RPC 2.0
export async function handleJsonRpc(
  body: any,
  env: Env,
  authContext?: { permissions: 'all' | 'read_only' }
): Promise<any> {
  if (!body || typeof body !== 'object') {
    return {
      jsonrpc: '2.0',
      id: null,
      error: { code: -32600, message: 'Invalid Request' }
    };
  }

  const { id = null, method, params } = body;

  switch (method) {
    case 'initialize':
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: {
            tools: {},
            resources: {}
          },
          serverInfo: {
            name: 'nexrivium-mcp-server',
            version: '1.2.0',
            description: 'Nexrivium Native Cloudflare Edge MCP Server'
          }
        }
      };

    case 'notifications/initialized':
    case 'ping':
      return id ? { jsonrpc: '2.0', id, result: {} } : null;

    case 'tools/list':
      return {
        jsonrpc: '2.0',
        id,
        result: {
          tools: MCP_TOOLS
        }
      };

    case 'tools/call': {
      if (!params || !params.name) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: 'Missing tool name in params' }
        };
      }

      try {
        const toolResult = await executeMcpTool(params.name, params.arguments || {}, env, authContext);
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: typeof toolResult === 'string' ? toolResult : JSON.stringify(toolResult, null, 2)
              }
            ]
          }
        };
      } catch (err: any) {
        return {
          jsonrpc: '2.0',
          id,
          error: {
            code: -32000,
            message: err.message || 'Tool execution error'
          }
        };
      }
    }

    case 'resources/list':
      return {
        jsonrpc: '2.0',
        id,
        result: {
          resources: [
            {
              uri: 'nexrivium://stats',
              name: 'Nexrivium Live Stats',
              mimeType: 'application/json',
              description: 'Real-time database statistics and article metrics'
            },
            {
              uri: 'nexrivium://homepage',
              name: 'Nexrivium Homepage Config',
              mimeType: 'application/json',
              description: 'Current hero slides and section titles'
            }
          ]
        }
      };

    case 'resources/read': {
      if (params?.uri === 'nexrivium://stats') {
        const stats = await executeMcpTool('get_site_stats', {}, env, authContext);
        return {
          jsonrpc: '2.0',
          id,
          result: {
            contents: [
              {
                uri: 'nexrivium://stats',
                mimeType: 'application/json',
                text: JSON.stringify(stats, null, 2)
              }
            ]
          }
        };
      }
      if (params?.uri === 'nexrivium://homepage') {
        const hp = await executeMcpTool('get_homepage_config', {}, env, authContext);
        return {
          jsonrpc: '2.0',
          id,
          result: {
            contents: [
              {
                uri: 'nexrivium://homepage',
                mimeType: 'application/json',
                text: JSON.stringify(hp, null, 2)
              }
            ]
          }
        };
      }
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32002, message: 'Resource not found' }
      };
    }

    default:
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` }
      };
  }
}
