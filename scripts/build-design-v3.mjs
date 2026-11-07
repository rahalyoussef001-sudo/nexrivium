import {readFile,writeFile} from 'node:fs/promises';
import {offerLayout} from './design-offer-layout.mjs';
const base=new URL('../design/',import.meta.url);
const arrow='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const pause='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';
const play='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg>';
const css=await readFile(new URL('refinement-v3.css',base),'utf8');
const lenisScript=await readFile(new URL('lenis.min.js',base),'utf8');
const interactions=await readFile(new URL('preview-interactions.js',base),'utf8');
const offerInteractions=await readFile(new URL('offer-preview.js',base),'utf8');
function finish(html){
  html=html.replace('<body>','<body><div id="scroll-progress"></div>');
  html=html.replace('</header>',`<nav id="mobile-drawer" class="mobile-drawer" aria-label="Navigation mobile" hidden><a href="/home#guides">Guides</a><a href="/home#hardware">Matériel</a><a href="/home#trending-title">Tests et jeux</a><a href="/home#news">Actualités</a><button type="button" class="search-control">Rechercher un article</button></nav></header>`);
  html=html.replace('aria-label="Ouvrir le menu"','aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="mobile-drawer"');
  html=html.replace('</body>',`<dialog class="preview-search" id="preview-search" aria-labelledby="search-title"><div class="search-heading"><h2 id="search-title">Rechercher un article</h2><button type="button" id="search-close" aria-label="Fermer la recherche">×</button></div><label for="search-query">Jeu ou sujet</label><input id="search-query" type="search" placeholder="Endfield, Once Human, matériel…" autocomplete="off"><p id="search-count" role="status"></p><div id="search-results"></div><p class="search-footnote">Recherche dans les exemples de cette maquette.</p></dialog><script>${lenisScript}\n${interactions}</script></body>`);
  if(html.includes('id="home-video"')) html=html.replace('<video id="home-video"','<img id="home-video-fallback" src="https://nexrivium.com/assets/nte_bg.webp" alt="" aria-hidden="true"><video id="home-video" autoplay muted loop playsinline preload="auto"');
  const article=html.includes('id="sample"');
  html=offerLayout(html,article);
  if(article)html=html.replace('</body>',`<script>${offerInteractions}</script></body>`);
  return html;
}
function toolbar(article){return `<div class="preview-tools" role="region" aria-label="Contrôles de la maquette"><span class="preview-brand">Maquette V3 · non publiée</span><nav class="preview-nav" aria-label="Pages de la maquette"><a href="/home" ${!article?'aria-current="page"':''}>Accueil</a><a href="/article" ${article?'aria-current="page"':''}>Article</a><a href="/admin">Espace Admin</a></nav><details class="preview-settings"><summary>Options</summary><div class="preview-options">${article?`<label for="sample">Article de démonstration</label><select id="sample" aria-label="Article de démonstration"><option value="installation">Installation · Endfield</option><option value="game">Guide · Once Human</option><option value="review">Review · Once Human</option><option value="nte">Review · Neverness to Everness</option><option value="hardware">Matériel · Réglages PC</option><option value="news">Actualité · Moteurs de jeu</option></select>`:''}<button class="tool-button" data-device="desktop" aria-pressed="true">Ordinateur</button><button class="tool-button" data-device="mobile" aria-pressed="false">Mobile</button>${article?'<button class="tool-button" id="markers" aria-pressed="false">Repères</button><button class="tool-button" id="rules-open">Règles</button><button class="tool-button" id="popup-open">Voir la popup</button>':''}</div></details></div>`;}
const dockNavHtml = `<nav class="dock-container" id="header-dock" aria-label="Navigation principale">
  <div class="dock-panel">
    <a href="/home#guides" class="dock-item" data-title="Guides" aria-label="Guides de jeu">
      <div class="dock-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
        </svg>
      </div>
      <span class="dock-tooltip">Guides</span>
    </a>
    <a href="/home#hardware" class="dock-item" data-title="Matériel" aria-label="Matériel & Réglages PC">
      <div class="dock-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2"/>
          <line x1="8" y1="21" x2="16" y2="21"/>
          <line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
      </div>
      <span class="dock-tooltip">Matériel</span>
    </a>
    <a href="/home#trending-title" class="dock-item" data-title="Tests" aria-label="Tests et Jeux">
      <div class="dock-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="6" width="20" height="12" rx="2"/>
          <line x1="6" y1="12" x2="10" y2="12"/>
          <line x1="8" y1="10" x2="8" y2="14"/>
          <circle cx="15.5" cy="12" r="1"/>
          <circle cx="18" cy="10" r="1"/>
        </svg>
      </div>
      <span class="dock-tooltip">Tests</span>
    </a>
    <a href="/home#news" class="dock-item" data-title="Actualités" aria-label="Actualités PC">
      <div class="dock-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/>
          <path d="M18 14h-8"/>
          <path d="M15 18h-5"/>
          <path d="M10 6h8v4h-8V6Z"/>
        </svg>
      </div>
      <span class="dock-tooltip">Actualités</span>
    </a>
    <div class="dock-separator" aria-hidden="true"></div>
    <button type="button" class="dock-item search-dock-btn" data-title="Recherche" aria-label="Rechercher">
      <div class="dock-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
      </div>
      <span class="dock-tooltip">Recherche</span>
    </button>
  </div>
</nav>`;

const footer02Html = `<footer class="site-footer footer-02" data-slot="footer">
  <div class="footer-top-radial" aria-hidden="true"></div>
  <div class="footer-inner" data-slot="footer-inner">
    <div class="footer-main">
      <div class="footer-brand-col" data-slot="footer-brand">
        <a href="/home" class="footer-brand-title">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="footer-brand-logo" aria-hidden="true">
            <polygon points="12 2 2 7 12 12 22 7 12 2"/>
            <polyline points="2 17 12 22 22 17"/>
            <polyline points="2 12 12 17 22 12"/>
          </svg>
          <span>NEXRIVIUM</span>
        </a>
        <p class="footer-brand-tagline">
          Guides, tests et analyses techniques pour joueurs PC. Sélection rigoureuse de jeux vérifiés et bancs d'essai matériel indépendants.
        </p>
      </div>

      <nav class="footer-columns" data-slot="footer-nav" aria-label="Navigation secondaire">
        <div class="footer-column" data-slot="footer-column">
          <a href="/home#trending-title" class="footer-col-title">Jeux & Tests</a>
          <ul class="footer-col-links">
            <li><a href="/article#nte">Neverness to Everness</a></li>
            <li><a href="/article#review">Once Human</a></li>
            <li><a href="/article#winds">Where Winds Meet</a></li>
            <li><a href="/article#installation">Arknights: Endfield</a></li>
            <li><a href="/home#trending-title">Jeux à découvrir</a></li>
            <li class="footer-view-all">
              <a href="/home#trending-title" class="footer-link-more">
                <span>Tous les tests</span>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
              </a>
            </li>
          </ul>
        </div>

        <div class="footer-column" data-slot="footer-column">
          <a href="/home#guides" class="footer-col-title">Guides & Matériel</a>
          <ul class="footer-col-links">
            <li><a href="/home#guides">Guides d'installation PC</a></li>
            <li><a href="/home#guides">Collecte & Survie</a></li>
            <li><a href="/home#hardware">Optimisation graphique & FPS</a></li>
            <li><a href="/home#hardware">Benchmarks RTX 5080 & 5090</a></li>
            <li><a href="/home#hardware">Réduction de latence système</a></li>
            <li class="footer-view-all">
              <a href="/home#hardware" class="footer-link-more">
                <span>Tous les guides</span>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
              </a>
            </li>
          </ul>
        </div>

        <div class="footer-column" data-slot="footer-column">
          <a href="/home#news" class="footer-col-title">Nexrivium</a>
          <ul class="footer-col-links">
            <li><a href="#" data-preview-action>Ligne éditoriale</a></li>
            <li><a href="#" data-preview-action>Méthodologie de test</a></li>
            <li><a href="/home#news">Actualités PC</a></li>
            <li><a href="#" data-preview-action>Rapports de benchmark</a></li>
            <li><a href="#" data-preview-action>Contact & Partenariats</a></li>
          </ul>
        </div>
      </nav>
    </div>

    <div class="footer-meta" data-slot="footer-meta">
      <p class="footer-copyright">© 2026 Nexrivium. Tous droits réservés.</p>
      <div class="footer-legal-links">
        <a href="#" data-preview-action>Confidentialité</a>
        <a href="#" data-preview-action>Conditions d'utilisation</a>
        <a href="#" data-preview-action>Mentions légales</a>
        <a href="#" data-preview-action>Gestion des cookies</a>
      </div>
    </div>
  </div>
</footer>`;

const newsletterSectionHtml = `<section class="newsletter-section" id="newsletter" aria-labelledby="newsletter-title">
  <div class="newsletter-card">
    <div class="newsletter-glow" aria-hidden="true"></div>
    <div class="newsletter-content">
      <div class="newsletter-header">
        
        <h2 id="newsletter-title" class="newsletter-title">Restez informé des sorties et benchmarks PC</h2>
        <p class="newsletter-desc">
          Chaque semaine, recevez nos tests complets, analyses de performance GPU, guides d'installation et réglages d'optimisation vérifiés sur PC.
        </p>
      </div>

      <form class="newsletter-form" id="newsletter-form">
        <div class="newsletter-input-wrap">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="newsletter-input-icon" aria-hidden="true">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
            <polyline points="22,6 12,13 2,6"/>
          </svg>
          <input type="email" class="newsletter-input" id="newsletter-email" placeholder="Votre e-mail" aria-label="Adresse e-mail" required autocomplete="email">
        </div>
        <button type="submit" class="game-btn primary newsletter-btn" id="newsletter-submit">
          <span>S'inscrire</span>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
        </button>
      </form>

      <div class="newsletter-guarantees">
        <span class="guarantee-item">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
          1 e-mail par semaine
        </span>
        <span class="guarantee-item">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
          Aucun spam
        </span>
        <span class="guarantee-item">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
          Désinscription en 1 clic
        </span>
      </div>
    </div>
  </div>
</section>`;

function common(html,isArticle){
  html=html.replace(/<section class="sidebar-block">(?:(?!<section)[\s\S])*?RSS(?:(?!<section)[\s\S])*?<\/section>/g,'');
  html=html.replace(/<div class="preview-tools"[\s\S]*?(?=<div class="preview-frame")/,toolbar(isArticle));
  html=html.replace('<header class="site-header">', '<header class="site-header header-02" data-slot="header"><div class="header-ambient-radial" aria-hidden="true"></div>');
  html=html.replace('<span class="brand-icon" aria-hidden="true">N</span>', '<span class="brand-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="brand-logo-svg" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg></span>');
  html=html.replace(/<nav class="main-nav"[\s\S]*?<\/nav>/, dockNavHtml);
  html=html.replace('<button class="search-control" type="button" aria-label="Aperçu de la recherche" data-preview-action><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button>', '<a href="#newsletter" class="header-newsletter-btn" id="header-newsletter-btn" aria-label="Accéder à la newsletter"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>Newsletter</span></a>');
  html=html.replace(/<footer class="site-footer"[\s\S]*?<\/footer>/, newsletterSectionHtml + footer02Html);
  html=html.replace('</style>',css+'</style>').replaceAll('même modèle V2','même modèle V3').replaceAll('Accueil V2','Accueil V3');html=html.replace(/<span class="section-num">.*?<\/span>/g,'').replace(/<span class="section-index">.*?<\/span>/g,'');html=html.replaceAll('<a href="#related">Hardware</a>','<a href="#related">Matériel</a>').replaceAll('<a href="#related">News</a>','<a href="#related">Actualités</a>').replaceAll('<a href="#related">Reviews</a>','<a href="#related">Tests</a>');html=html.replaceAll('PLAY FREE ↗','<span>PLAY FREE</span> '+arrow).replaceAll('<span aria-hidden="true">↗</span>',arrow);html=html.replace('href="#" aria-label="Nexrivium, accueil"','href="/home" aria-label="Nexrivium, accueil"');return html;}
let article=common(await readFile(new URL('nexrivium-unified-article-v2.html',base),'utf8'),true);
article=article.replace('<div class="eyebrow"><span id="category-label">','<div class="eyebrow" hidden><span id="category-label">');
article=article.replace('L’essentiel, en quelques lignes','À retenir').replace('Votre prochaine aventure<br>commence ici.','Arknights: Endfield').replace('Découvrez Arknights: Endfield et consultez les informations nécessaires pour commencer sur votre ordinateur.','Explorez Talos-II dans cet action RPG. Consultez la disponibilité du client Windows dans votre région.').replace('Les contenus de cet aperçu illustrent le gabarit.','').replace('Exemple de présentation : les caractéristiques finales seront renseignées à partir des sources de chaque article.','Consultez les prérequis publiés par l’éditeur avant le téléchargement.');
const overrides=`
Object.assign(samples.installation,{title:'Arknights: Endfield : installer le jeu sur PC',dek:'Choisir le client Windows, préparer l’installation et vérifier les points qui peuvent bloquer le premier lancement.',lead:'Pour jouer à Endfield sur PC, commencez par vérifier les prérequis du client Windows. Vous pourrez ensuite télécharger le jeu depuis la destination disponible dans votre région.',bodies:['Consultez les prérequis de l’éditeur et comparez-les à votre ordinateur. Prévoyez l’espace nécessaire au téléchargement, à l’installation et aux mises à jour.','Choisissez la version Windows, puis suivez les instructions du client. Connectez-vous au compte sur lequel vous souhaitez conserver votre progression.','Si le client ne démarre pas, notez le message d’erreur et consultez l’assistance de l’éditeur. Vérifiez le compte connecté avant de recommencer l’installation.']});
Object.assign(samples.game,{title:'Once Human : préparer sa collecte de Stardust Source',dek:'Vérifier les méthodes accessibles, préparer son équipement et organiser ses sorties selon sa progression.',lead:'Votre progression et les règles du serveur déterminent les méthodes de collecte disponibles. Vérifiez vos accès avant de préparer un trajet.',bodies:['Vérifiez les activités et les outils que votre personnage peut utiliser sur ce serveur. Préparez ensuite votre équipement et les consommables nécessaires.','Regroupez vos objectifs avant de partir. Vous pourrez comparer le temps de trajet, la collecte et le retour pour choisir un parcours adapté à votre session.','Conservez un relevé de vos sorties et ajustez le parcours selon votre équipement. Précisez la saison et le serveur lorsque vous comparez plusieurs méthodes.'],note:'Consultez les règles de votre serveur : les mécaniques et les accès peuvent varier selon la saison.'});
Object.assign(samples.hardware,{title:'Réglages PC : comparer fluidité, image et latence',dek:'Une méthode pour tester vos options graphiques dans les mêmes conditions, sans annoncer de gain avant mesure.',lead:'Choisissez une scène reproductible et conservez une capture de vos réglages de départ. Vous pourrez comparer chaque modification à cette référence.',quick:'Modifiez une option à la fois. Gardez le même passage, la même résolution et la même durée de test pour comparer vos résultats.',noteTitle:'Documenter le test',note:'Notez le jeu, le pilote, le matériel et le preset avec chaque résultat. Vous pourrez reproduire la comparaison après une mise à jour.'});
Object.assign(samples.news,{title:'Moteurs de jeu : lire les annonces techniques',dek:'Vérifier les fonctionnalités annoncées, les conditions de démonstration et les informations disponibles sur la version PC.',lead:'Avant de tirer une conclusion à partir d’une bande-annonce, consultez les conditions de capture et les informations du studio.',quick:'Distinguez une démonstration du moteur, une séquence de gameplay et une mesure de performance. Vérifiez la plateforme et la version présentées.',noteTitle:'Vérifier la source',note:'Conservez le lien vers l’annonce du studio et sa date. Vous pourrez suivre les changements annoncés pour la version PC.'});
Object.assign(samples.review,{title:'Once Human : survie, exploration et progression',dek:'Un aperçu des activités, du jeu en groupe et des règles à vérifier avant de choisir son serveur.',lead:'Dans Once Human, vous explorez un monde de survie et construisez votre progression sur un serveur. Prenez le temps de consulter ses règles avant de rejoindre vos amis.',quick:'Vérifiez le scénario, les règles saisonnières et les possibilités de jeu en groupe du serveur choisi. Vous trouverez ci-dessous les critères à examiner avant de commencer.',headings:['Explorer et progresser','Choisir son serveur','Jouer avec ses amis'],bodies:['Vous préparez votre équipement et vos déplacements selon les ressources que vous recherchez. Les activités accessibles dépendent de votre progression et du scénario du serveur.','Consultez les règles du scénario et les conditions de progression. Vérifiez aussi les informations officielles sur les saisons avant de choisir un serveur.','Demandez à vos amis sur quel serveur ils jouent et quelles conditions vous devez remplir pour les rejoindre. Consultez les restrictions du scénario avant de créer votre personnage.'],noteTitle:'Avant de rejoindre un serveur',note:'Vérifiez les conditions actuelles auprès de l’éditeur. Cet aperçu de mise en page ne comprend ni note ni test de performance.',steps:[['Consulter le scénario','Lire les règles et les conditions de progression.'],['Vérifier le serveur','Choisir la destination sur laquelle joue votre groupe.'],['Préparer son personnage','Suivre les indications du client pour rejoindre la partie.']]});
samples.nte={...samples.review,category:'Review',game:'Neverness to Everness',title:'Neverness to Everness : découvrir son monde urbain',dek:'Un aperçu de cet action RPG surnaturel, de son univers et des informations à vérifier pour jouer sur PC.',image:'https://nexrivium.com/assets/nte_bg.webp',alt:'Neverness to Everness',lead:'Neverness to Everness propose un action RPG dans un univers urbain surnaturel. Consultez les informations officielles pour connaître le client et les régions disponibles.',quick:'Vérifiez la disponibilité du client Windows, la région et les prérequis avant de télécharger. La vidéo ci-dessous présente l’univers du jeu.',headings:['Découvrir l’univers','Préparer son PC','Choisir son client'],bodies:['La bande-annonce présente les personnages et les environnements du jeu. Utilisez-la pour découvrir son univers avant de consulter les informations de téléchargement.','Comparez les prérequis publiés par l’éditeur à votre configuration. Prévoyez la place nécessaire aux fichiers et aux mises à jour.','Consultez le site officiel pour choisir la version disponible dans votre région. Conservez le même compte pour retrouver votre progression.'],rows:[['Client','Vérifier la version Windows disponible.'],['Région','Consulter les destinations proposées par l’éditeur.'],['Compte','Conserver les informations de connexion.']],steps:[['Consulter les prérequis','Comparer la configuration minimale à votre PC.'],['Choisir le client','Utiliser la version proposée pour votre région.'],['Installer le jeu','Suivre les instructions de l’éditeur.']],noteTitle:'Informations officielles',note:'Consultez l’éditeur pour confirmer la disponibilité et les prérequis du client.'};
samples.winds={...samples.nte,game:'Where Winds Meet',title:'Where Winds Meet : découvrir l’aventure sur PC',dek:'Découvrez cet action RPG de wuxia en vidéo et préparez l’installation du client Windows.',image:'https://nexrivium.com/assets/where_winds_meet_bg.webp',alt:'Univers de Where Winds Meet',lead:'Where Winds Meet propose une aventure de wuxia sur PC. Consultez le site officiel pour vérifier les prérequis, la région et le client de téléchargement.',quick:'Comparez les prérequis à votre ordinateur et choisissez le client disponible dans votre région avant de télécharger.'};
`;
article=article.replace('    const text=',overrides+'    const text=');
// The V2 helper is declared as a comma-separated const; preserve its declarations.
if(!article.includes('Object.assign(samples.installation'))article=article.replace('    function updateSample',overrides+'    function updateSample');
article=article.replace("['game','review','installation'].includes(key)","['game','review','installation','nte','winds'].includes(key)");
article=article.replace("video.src=key==='installation'?", "video.src=key==='winds'?'https://yysls-build-na.fp.ps.easebar.com/file/68f9e743aa64b1cb56a24497Kikt7VqB03':key==='nte'?'https://g07.nexrivium.com/NTE/Vid/20227-nte_bgvideo_20260418.mp4':key==='installation'?");
article=article.replace("const initial=location.hash==='#review'?'review':'installation';", "const requested=location.hash.slice(1);const initial=Object.hasOwn(samples,requested)?requested:'installation';");
article=article.replace('</script>',`document.querySelectorAll('[data-device]').forEach(b=>b.addEventListener('click',()=>document.querySelector('.preview-settings').open=false));document.getElementById('sample').addEventListener('change',()=>document.querySelector('.preview-settings').open=false);document.getElementById('popup-open').addEventListener('click',()=>document.querySelector('.preview-settings').open=false);const media=document.getElementById('hero-video');media.addEventListener('error',()=>{media.hidden=true;document.getElementById('hero-image').hidden=false;document.getElementById('hero-caption').textContent='La vidéo ne peut pas être chargée. Réessayez depuis les options de l’aperçu.';});</script>`);
article=article.replace('<option value="nte">','<option value="winds">Review · Where Winds Meet</option><option value="nte">');
article=article.replaceAll('Votre prochaine aventure sur PC','Arknights: Endfield').replace('Chaque article conserve ses propres références, présentées dans le même bloc.','Consultez les informations de l’éditeur et la méthode de vérification de la rédaction.');
await writeFile(new URL('nexrivium-unified-article-v3.html',base),finish(article));
let home=common(await readFile(new URL('nexrivium-home-v2.html',base),'utf8'),false);
home=home.replaceAll('Latest Strategy Guides','Guides récents').replaceAll('Hardware Benchmarks & Latency Tests','Matériel et réglages PC').replaceAll('Latest PC Gaming News','Actualités PC').replaceAll('Trending Now','Jeux à découvrir').replaceAll('Trending Benchmarks','Les plus consultés').replaceAll('Follow Nexrivium updates','Suivre Nexrivium').replaceAll('Open RSS Feed','Ouvrir le flux RSS').replaceAll('Nexrivium Editorial · Article de démonstration','Nexrivium Editorial').replaceAll('Une nouvelle aventure. Free-to-play, achats optionnels.','Action RPG sur Windows. Free-to-play, avec achats optionnels.').replaceAll('<small>À DÉCOUVRIR SUR WINDOWS PC</small>','').replace('Découvrez un monde urbain surnaturel. Retrouvez nos guides, les informations du jeu et les conseils pour préparer votre PC.','Un action RPG dans une ville surnaturelle. Découvrez le jeu en vidéo et préparez votre premier lancement sur PC.');
home=home.replace(/<span class="eyebrow" id="home-genre">.*?<\/span>/,'<span id="home-genre" hidden></span>');
home=home.replace('href="/article#review">Lire la review ↗','href="/article#nte" id="hero-review"><span>Découvrir le jeu</span> '+arrow);
home=home.replace('<button class="pill" id="video-toggle">Mettre en pause</button>','');
home=home.replace('</section><div class="home-container">',`<div class="hero-controls"><button class="pill" id="video-toggle" aria-label="Mettre la vidéo en pause">${pause}</button></div><div class="hero-scroll-cue" id="hero-scroll-cue"><div class="scroll-mouse-icon"><span class="scroll-mouse-wheel"></span></div><span>Découvrir</span></div></section><div class="home-container">`);
home=home.replace("document.getElementById('video-toggle').onclick=()=>{if(vid.paused){vid.play();document.getElementById('video-toggle').textContent='Mettre en pause'}else{vid.pause();document.getElementById('video-toggle').textContent='Lire la vidéo'}};",`const toggle=document.getElementById('video-toggle');function videoState(){if(!toggle||!vid)return;toggle.setAttribute('aria-label',vid.paused?'Lire la vidéo':'Mettre la vidéo en pause');toggle.innerHTML=vid.paused?${JSON.stringify(play)}:${JSON.stringify(pause)}}toggle.onclick=()=>{if(vid.paused){vid.muted=true;vid.play().then(videoState).catch(()=>videoState());}else{vid.pause();videoState();}};vid.addEventListener('play',videoState);vid.addEventListener('pause',videoState);vid.addEventListener('loadeddata',()=>{vid.muted=true;vid.play().catch(()=>{});videoState();});vid.addEventListener('error',()=>{vid.hidden=true;videoState();toggle.hidden=true;});function startAutoVideo(){if(!vid)return;vid.muted=true;vid.defaultMuted=true;vid.setAttribute('autoplay','');vid.setAttribute('muted','');vid.setAttribute('playsinline','');vid.setAttribute('loop','');vid.play().then(videoState).catch(()=>{});}startAutoVideo();document.addEventListener('DOMContentLoaded',startAutoVideo);window.addEventListener('load',startAutoVideo);['click','scroll','touchstart','pointerdown'].forEach(ev=>window.addEventListener(ev,()=>{if(vid&&vid.paused)startAutoVideo();},{once:true,passive:true}));`);
home=home.replace("document.getElementById('home-dek').textContent='Découvrez '+s[0]+'. Retrouvez les guides et informations pour préparer votre expérience sur PC.';", "document.getElementById('home-dek').textContent=['Un action RPG dans une ville surnaturelle. Découvrez le jeu en vidéo et préparez votre premier lancement sur PC.','Explorez un monde de survie, préparez votre équipement et choisissez le serveur de votre groupe.','Découvrez cet action RPG de wuxia en vidéo et consultez les informations pour jouer sur PC.'][+b.dataset.slide];document.getElementById('hero-review').href=['/article#nte','/article#review','/article#winds'][+b.dataset.slide];");
home=home.replace("vid.poster=s[1];vid.src=s[2];vid.play().catch(()=>{});", "vid.poster=s[1];vid.src=s[2];vid.muted=true;vid.load();vid.play().catch(()=>{});");
home=home.replace("if(matchMedia('(prefers-reduced-motion: reduce)').matches)vid.pause();", "videoState();startAutoVideo();document.querySelectorAll('[data-device]').forEach(b=>b.addEventListener('click',()=>document.querySelector('.preview-settings').open=false));");
const coverflowHtml = `<div class="coverflow-carousel-wrap" id="trending-coverflow" role="region" aria-roledescription="carousel" aria-label="Jeux à découvrir">
  <div class="coverflow-stage" tabindex="0">
    <div class="coverflow-track">
      <div class="coverflow-card" data-index="0" data-href="/article#nte" data-title="Neverness to Everness" data-genre="Open World ARPG" data-status="Client PC Disponible">
        <div class="coverflow-card-inner">
          <img src="https://nexrivium.com/assets/nte_bg.webp" alt="Neverness to Everness" draggable="false">
          <div class="coverflow-card-overlay"></div>
          <span class="coverflow-badge">ARPG URBAIN</span>
        </div>
      </div>
      <div class="coverflow-card" data-index="1" data-href="/article#review" data-title="Once Human" data-genre="Survival Sandbox" data-status="Saison 2 PC">
        <div class="coverflow-card-inner">
          <img src="https://nexrivium.com/assets/once_human_bg.webp" alt="Once Human" draggable="false">
          <div class="coverflow-card-overlay"></div>
          <span class="coverflow-badge">SURVIVAL</span>
        </div>
      </div>
      <div class="coverflow-card" data-index="2" data-href="/article#winds" data-title="Where Winds Meet" data-genre="Wuxia Action RPG" data-status="Test PC en cours">
        <div class="coverflow-card-inner">
          <img src="https://nexrivium.com/assets/where_winds_meet_bg.webp" alt="Where Winds Meet" draggable="false">
          <div class="coverflow-card-overlay"></div>
          <span class="coverflow-badge">WUXIA RPG</span>
        </div>
      </div>
      <div class="coverflow-card" data-index="3" data-href="/article#installation" data-title="Arknights: Endfield" data-genre="Sci-Fi Action RPG" data-status="Prérequis PC Validés">
        <div class="coverflow-card-inner">
          <img src="https://nexrivium.com/media/endfield/2026-10-08/cover.jpg" alt="Arknights: Endfield" draggable="false">
          <div class="coverflow-card-overlay"></div>
          <span class="coverflow-badge">ACTION RPG</span>
        </div>
      </div>
    </div>
  </div>
  <div class="coverflow-nav-bar">
    <button type="button" class="coverflow-arrow prev" id="cf-prev" aria-label="Jeu précédent">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m15 18-6-6 6-6"/></svg>
    </button>
    <div class="coverflow-caption" id="cf-caption">
      <span class="coverflow-caption-genre" id="cf-genre">Open World ARPG</span>
      <h3 class="coverflow-caption-title" id="cf-title">Neverness to Everness</h3>
      <div class="coverflow-caption-actions">
        <a href="/article#nte" class="game-btn primary" id="cf-action-guide"><span>Explorer le test</span> ${arrow}</a>
        <button class="game-btn primary" data-demo><span>PLAY FREE</span></button>
      </div>
    </div>
    <button type="button" class="coverflow-arrow next" id="cf-next" aria-label="Jeu suivant">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m9 18 6-6-6-6"/></svg>
    </button>
  </div>
  <div class="coverflow-dots" id="cf-dots">
    <button class="cf-dot" data-index="0" aria-pressed="true" aria-label="Jeu 1"></button>
    <button class="cf-dot" data-index="1" aria-pressed="false" aria-label="Jeu 2"></button>
    <button class="cf-dot" data-index="2" aria-pressed="false" aria-label="Jeu 3"></button>
    <button class="cf-dot" data-index="3" aria-pressed="false" aria-label="Jeu 4"></button>
  </div>
</div>`;
const coverflowWrapped = coverflowHtml;
home=home.replace(/<div class="games-grid">[\s\S]*?<\/div>/, coverflowWrapped);

function makeScroller(id, title, badge, cards, index, num) {
  return `<section class="smooth-stack-card" style="--stack-index: ${index};" id="${id}">
    <div class="smooth-stack-header">
      <div class="section-head-title">
        <h2 id="${id}-title">${title}</h2>
      </div>
      <div class="section-head-actions">
        <a href="/article" class="section-more-link"><span>Voir tout</span> ${arrow}</a>
        <div class="section-nav-arrows">
          <button type="button" class="section-arrow-btn prev" aria-label="Défiler vers la gauche" disabled>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button type="button" class="section-arrow-btn next" aria-label="Défiler vers la droite">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
      </div>
    </div>
    <div class="section-scroller-wrap">
      <div class="section-scroll-fade fade-left" aria-hidden="true"></div>
      <div class="section-scroll-fade fade-right" aria-hidden="true"></div>
      <div class="home-grid section-scroll-track" data-lenis-prevent role="region" aria-labelledby="${id}-title" tabindex="0">
        ${cards}
      </div>
      <div class="section-scroll-progress-bar" aria-hidden="true">
        <div class="section-scroll-progress-fill"></div>
      </div>
    </div>
  </section>`;
}

const guidesCards = `
<a class="home-card" href="/article#game"><img src="https://nexrivium.com/assets/once_human_bg.webp" alt="" loading="lazy"><div><small>Guides</small><h3>Once Human : organiser sa collecte</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#installation"><img src="https://nexrivium.com/media/endfield/2026-10-08/cover.jpg" alt="" loading="lazy"><div><small>Guides</small><h3>Endfield : bien commencer sur PC</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#nte"><img src="https://nexrivium.com/assets/nte_bg.webp" alt="" loading="lazy"><div><small>Guides</small><h3>NTE : préparer son premier lancement</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#winds"><img src="https://nexrivium.com/assets/where_winds_meet_bg.webp" alt="" loading="lazy"><div><small>Guides</small><h3>Where Winds Meet : prendre ses repères</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#game"><img src="https://nexrivium.com/assets/once_human_bg.webp" alt="" loading="lazy"><div><small>Guides</small><h3>Once Human : optimiser ses routes de farm</h3><p>Nexrivium Editorial</p></div></a>`;

const hardwareCards = `
<a class="home-card" href="/article#hardware"><img src="https://nexrivium.com/assets/pc_gaming_gear.png" alt="" loading="lazy"><div><small>Hardware</small><h3>RTX 5080 et 5090 : choisir ses réglages</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#hardware"><img src="https://nexrivium.com/assets/pc_gaming_gear.png" alt="" loading="lazy"><div><small>Hardware</small><h3>Comprendre la latence de son PC</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#installation"><img src="https://nexrivium.com/media/endfield/2026-10-08/cover.jpg" alt="" loading="lazy"><div><small>Hardware</small><h3>Préparer sa configuration pour Endfield</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#hardware"><img src="https://nexrivium.com/assets/pc_gaming_gear.png" alt="" loading="lazy"><div><small>Hardware</small><h3>Fluidité : comparer les options graphiques</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#hardware"><img src="https://nexrivium.com/assets/pc_gaming_gear.png" alt="" loading="lazy"><div><small>Hardware</small><h3>DLSS 4 & Frame Generation : comparatif</h3><p>Nexrivium Editorial</p></div></a>`;

const newsCards = `
<a class="home-card" href="/article#news"><img src="https://nexrivium.com/assets/nte_bg.webp" alt="" loading="lazy"><div><small>News</small><h3>Les univers PC à suivre</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#game"><img src="https://nexrivium.com/assets/once_human_bg.webp" alt="" loading="lazy"><div><small>News</small><h3>Once Human : suivre les informations officielles</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#winds"><img src="https://nexrivium.com/assets/where_winds_meet_bg.webp" alt="" loading="lazy"><div><small>News</small><h3>Where Winds Meet : le point sur le jeu</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#installation"><img src="https://nexrivium.com/media/endfield/2026-10-08/cover.jpg" alt="" loading="lazy"><div><small>News</small><h3>Endfield : retrouver les informations essentielles</h3><p>Nexrivium Editorial</p></div></a>
<a class="home-card" href="/article#news"><img src="https://nexrivium.com/assets/nte_bg.webp" alt="" loading="lazy"><div><small>News</small><h3>Sorties PC 2026 : calendrier des bêtas</h3><p>Nexrivium Editorial</p></div></a>`;

let adH2 = '';
const adMatch = home.match(/<aside class="home-ad" data-slot="H2"[\s\S]*?<\/aside>/);
if (adMatch) {
  adH2 = adMatch[0];
  home = home.replace(adMatch[0], '');
}

const guidesSection = makeScroller('guides', 'Guides récents', 'Guides vérifiés', guidesCards, 0, '01');
const hardwareSection = makeScroller('hardware', 'Matériel et réglages PC', 'Bancs d\'essai', hardwareCards, 1, '02');
const newsSection = makeScroller('news', 'Actualités PC', 'Dernières dépêches', newsCards, 2, '03');

home=home.replace(/<section class="home-section">\s*<div class="home-section-head"><h2>Guides récents<\/h2><a href="\/article">Voir tout ↗<\/a><\/div>\s*<div class="home-grid">[\s\S]*?<\/div>\s*<\/section>/, '<div class="smooth-stack-container">' + guidesSection);
home=home.replace(/<section class="home-section">\s*<div class="home-section-head"><h2>Matériel et réglages PC<\/h2><a href="\/article">Voir tout ↗<\/a><\/div>\s*<div class="home-grid">[\s\S]*?<\/div>\s*<\/section>/, hardwareSection);
home=home.replace(/<section class="home-section">\s*<div class="home-section-head"><h2>Actualités PC<\/h2><a href="\/article">Voir tout ↗<\/a><\/div>\s*<div class="home-grid">[\s\S]*?<\/div>\s*<\/section>/, newsSection + '</div>' + (adH2 ? '\n' + adH2 : ''));

// Route cards to the right article type. These links stay inside the local prototype.
home=home.replace(/<a class="home-card" href="\/article">([\s\S]*?)<\/a>/g,(m,body)=>{const type=body.includes('>Hardware<')?'hardware':body.includes('>News<')?'news':body.includes('Where Winds Meet')?'winds':body.includes('Once Human')?'game':body.includes('NTE')?'nte':'installation';return `<a class="home-card" href="/article#${type}">${body}</a>`;});
home=home.replace('</script>',`document.querySelectorAll('[data-preview-action]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();document.getElementById('toast').hidden=false;setTimeout(()=>document.getElementById('toast').hidden=true,2500)}));document.querySelectorAll('.main-nav a').forEach((a,i)=>a.href=['#guides','#hardware','#trending-title','#news'][i]);</script>`);

await writeFile(new URL('nexrivium-home-v3.html',base),finish(home));
console.log('V3 generated: shared refinement, home, universal article');
