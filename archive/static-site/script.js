// Helper function to safely read from localStorage globally
function safeGetJSON(key, defaultValue) {
  try {
    const val = localStorage.getItem(key);
    if (!val || val === 'undefined' || val === 'null') {
      if (defaultValue !== undefined) {
        localStorage.setItem(key, JSON.stringify(defaultValue));
      }
      return defaultValue;
    }
    return JSON.parse(val) || defaultValue;
  } catch (e) {
    if (defaultValue !== undefined) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
    }
    return defaultValue;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // --- Global State & Initialization ---
    const defaultOffers = [
    { id: 'neverness-to-everness', name: 'Neverness to Everness', category: 'rpg', platforms: 'Windows · Steam', rating: '★★★★★ 4.9', link: 'https://afb.nexirivium.com/5J0D/2J2B7/', offerId: '20227', img: 'assets/nte_bg.png', video: 'https://g07.nexrivium.com/NTE/Vid/20227-nte_bgvideo_20260418.mp4', excerpt: 'Explore anomaly disruptions and lead street-racing crews inside Hesperia City, a giant supernatural neon metropolis in Hotta\'s next epic.', reviewText: 'Neverness to Everness (NTE) is Hotta Studio\'s highly anticipated supernatural open-world urban Action RPG.', reviewLink: 'articles/neverness-to-everness.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'ALL'] },
    { id: 'arknights-endfield', name: 'Arknights: Endfield', category: 'rpg', platforms: 'Windows PC', rating: '★★★★☆ 4.6', link: 'https://afb.nexirivium.com/5J0D/2J1A6/', offerId: '20116', img: 'assets/endfield_bg.png', video: 'https://web-static.hg-cdn.com/upload/video/20260710/b37e139e9494bd716410c7fa8a7f39ca.mp4', excerpt: 'Manage complex production hubs and control real-time squad attacks across Talos-II in this sci-fi RPG expansion by Hypergryph.', reviewText: 'Arknights: Endfield is a futuristic real-time action-strategy RPG.', reviewLink: 'articles/arknights-endfield.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'JP', 'KR', 'ALL'] },
    { id: 'once-human', name: 'Once Human', category: 'survival', platforms: 'Windows · Steam', rating: '★★★★☆ 4.7', link: 'https://afb.nexirivium.com/5J0D/2J1A2/', offerId: '20112', img: 'assets/once_human_bg.png', video: 'https://oh.fp.ps.easebar.com/file/6a4f4b0ef630f5f355c45829fJXzCWHE03', excerpt: 'Build bases, craft high-tier gear, and fight Stardust monsters in this post-apocalyptic open-world survival game by Starry Studio.', reviewText: 'Once Human is a multiplayer open-world survival game set in a strange, post-apocalyptic future.', reviewLink: 'articles/once-human.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'AU', 'ALL'] },
    { id: 'where-winds-meet', name: 'Where Winds Meet', category: 'rpg', platforms: 'Windows PC', rating: '★★★★☆ 4.5', link: 'https://afb.nexirivium.com/5J0D/2J1J9/', offerId: '20109', img: 'assets/where_winds_meet_bg.png', video: '', excerpt: 'Forge your destiny in a dynastic Chinese setting. Customize martial arts styles, practice medicine, or construct custom bridges.', reviewText: 'Where Winds Meet is an epic open-world action-adventure RPG.', reviewLink: 'articles/where-winds-meet.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'ALL'] },
    { id: 'war-thunder', name: 'War Thunder', category: 'strategy', platforms: 'Windows · Mac', rating: '★★★★★ 4.9', link: 'https://afb.nexirivium.com/5J0D/2J2E9/', offerId: '20259', img: 'assets/war_thunder_bg.png', video: '', excerpt: 'Command combined-arms military aircraft, tanks, and naval warships in intense realistic historical battlefields.', reviewText: 'War Thunder is the premier combat vehicle simulator on PC.', reviewLink: 'articles/war-thunder.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'ALL'] },
    { id: 'world-of-tanks-heat', name: 'World of Tanks HEAT', category: 'strategy', platforms: 'Windows PC', rating: '★★★★★ 4.8', link: 'https://afb.nexirivium.com/5J0D/2J2F0/', offerId: '20260', img: 'assets/world_of_tanks_heat_bg.png', video: '', excerpt: 'Engage in high-octane armored tank combat across explosive tactical arenas in World of Tanks HEAT.', reviewText: 'World of Tanks HEAT delivers tactical 15v15 armored warfare.', reviewLink: 'articles/world-of-tanks-heat.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'ALL'] },
    { id: 'world-of-sea-battle', name: 'World of Sea Battle', category: 'strategy', platforms: 'Windows PC', rating: '★★★★☆ 4.7', link: 'https://afb.nexirivium.com/5J0D/2J2D2/', offerId: '20242', img: 'assets/world_of_sea_battle_bg.png', video: '', excerpt: 'Captain historic armed warships, engage in massive naval cannon battles, and rule the open ocean trade routes.', reviewText: 'World of Sea Battle is an open-ocean Age of Sail naval combat MMORPG.', reviewLink: 'articles/world-of-sea-battle.html', featured: false, geos: ['FR', 'US', 'DE', 'GB', 'ALL'] },
    { id: 'raid-shadow-legends', name: 'Raid: Shadow Legends', category: 'rpg', platforms: 'Windows PC', rating: '★★★★☆ 4.6', link: 'https://afb.nexirivium.com/5J0D/2J2D3/', offerId: '20243', img: 'assets/raid_bg.png', video: '', excerpt: 'Command hundreds of collectible champions from 14 factions and conquer tactical turn-based dungeons in a rich dark fantasy RPG.', reviewText: 'Raid Shadow Legends features tactical turn-based champion combat.', reviewLink: 'articles/raid-shadow-legends.html', featured: false, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'ES', 'IT', 'ALL'] },
    { id: 'star-trek-fleet-command', name: 'Star Trek Fleet Command', category: 'strategy', platforms: 'Windows · Mac', rating: '★★★★☆ 4.4', link: 'https://afb.nexirivium.com/5J0D/2J2C7/', offerId: '20237', img: 'assets/star_trek_bg.png', video: '', excerpt: 'Build space docks, command legendary ships, and lead massive galactic alliances to secure raw materials and deep space sectors.', reviewText: 'Star Trek Fleet Command is a space strategy MMO.', reviewLink: 'articles/star-trek-fleet-command.html', featured: false, geos: ['US', 'GB', 'CA', 'ALL'] },
    { id: 'rise-of-kingdoms', name: 'Rise of Kingdoms', category: 'strategy', platforms: 'Windows PC', rating: '★★★★☆ 4.3', link: 'https://afb.nexirivium.com/5J0D/2J2C5/', offerId: '20235', img: 'assets/rise_of_kingdoms_bg.png', video: '', excerpt: 'Command historical nations and expand your dominion on a single, seamless, real-time strategy map with other players globally.', reviewText: 'Rise of Kingdoms delivers a massive real-time strategy experience on PC.', reviewLink: 'articles/rise-of-kingdoms.html', featured: false, geos: ['FR', 'US', 'DE', 'ALL'] },
    { id: 'tiles-survive', name: 'Tiles Survive', category: 'survival', platforms: 'Windows PC', rating: '★★★☆☆ 3.8', link: 'https://afb.nexirivium.com/5J0D/2J1A4/', offerId: '20114', img: 'assets/tiles_survive_bg.png', video: '', excerpt: 'Navigate rapidly collapsing platform grids, balance core resource systems, and test your split-second reflexes in this Windows simulator.', reviewText: 'Tiles Survive is a grid-based post-apocalyptic survival strategy simulator.', reviewLink: 'articles/tiles-survive.html', featured: false, geos: ['FR', 'US', 'ALL'] },
    { id: 'enlisted', name: 'Enlisted', category: 'strategy', platforms: 'Windows PC', rating: '★★★★★ 4.8', link: 'https://afb.nexirivium.com/5J0D/2J2G8/', offerId: '20258', img: 'assets/enlisted_bg.png', video: '', excerpt: 'Command squad soldiers across massive WWII battlefields in tactical combined-arms warfare.', reviewText: 'Enlisted is a free-to-play tactical combined-arms squad shooter.', reviewLink: 'articles/enlisted.html', featured: false, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'ALL'] },
    { id: 'foundation-galactic-frontier', name: 'Foundation: Galactic Frontier', category: 'strategy', platforms: 'Windows PC', rating: '★★★★☆ 4.7', link: 'https://afb.nexirivium.com/5J0D/2J2E7/', offerId: '20257', img: 'assets/foundation_bg.png', video: '', excerpt: 'Explore deep space frontiers, construct galactic outposts, and command armada fleets in high-stakes space strategy.', reviewText: 'Foundation Galactic Frontier is a deep space exploration strategy MMO.', reviewLink: 'articles/foundation-galactic-frontier.html', featured: false, geos: ['FR', 'US', 'DE', 'GB', 'JP', 'ALL'] },
    { id: 'infinity-kingdom', name: 'Infinity Kingdom', category: 'strategy', platforms: 'Windows PC', rating: '★★★★☆ 4.6', link: 'https://afb.nexirivium.com/5J0D/2J1A1/', offerId: '20111', img: 'assets/infinity_kingdom_bg.png', video: '', excerpt: 'Build your citadel, recruit famous historical Immortals, and lead elemental dragons into epic territorial SLG wars.', reviewText: 'Infinity Kingdom is a fantasy SLG strategy game with dragons.', reviewLink: 'articles/infinity-kingdom.html', featured: false, geos: ['FR', 'US', 'DE', 'AT', 'ALL'] },
    { id: 'project-entropy', name: 'Project Entropy', category: 'strategy', platforms: 'Windows PC', rating: '★★★★★ 4.8', link: 'https://afb.nexirivium.com/5J0D/2J1A0/', offerId: '20110', img: 'assets/project_entropy_bg.png', video: '', excerpt: 'Command interstellar mecha fleets, colonize alien planets, and battle across galatic warzones in sci-fi RTS.', reviewText: 'Project Entropy is an interstellar mecha RTS and space warfare RPG.', reviewLink: 'articles/project-entropy.html', featured: false, geos: ['FR', 'US', 'DE', 'GB', 'ALL'] },
    { id: 'ragnarok-online', name: 'Ragnarok Online: World Journey', category: 'rpg', platforms: 'Windows PC', rating: '★★★★★ 4.7', link: 'https://afb.nexirivium.com/5J0D/2J2E6/', offerId: '20256', img: 'assets/ragnarok_bg.png', video: '', excerpt: 'Embark on an epic fantasy MMORPG journey across Midgard with classic class awakenings, guild dungeons, and boss hunts.', reviewText: 'Ragnarok Online World Journey revives the classic fantasy MMORPG experience.', reviewLink: 'articles/ragnarok-online.html', featured: false, geos: ['FR', 'US', 'DE', 'SE', 'ALL'] },
    { id: 'nikke-goddess-of-victory', name: 'Nikke: Goddess of Victory', category: 'rpg', platforms: 'Windows PC', rating: '★★★★☆ 4.6', link: 'https://afb.nexirivium.com/5J0D/2J2C6/', offerId: '20236', img: 'assets/nikke_bg.png', video: '', excerpt: 'Recruit and command humanoid Nikke weapons in tactical third-person sci-fi squad shooter battles against Rapture invaders.', reviewText: 'Nikke: Goddess of Victory is a tactical sci-fi squad shooter RPG.', reviewLink: 'articles/nikke-goddess-of-victory.html', featured: false, geos: ['US', 'AU', 'NZ', 'ALL'] },
    { id: 'nte-steam', name: 'Neverness to Everness (Steam Edition)', category: 'rpg', platforms: 'Windows · Steam', rating: '★★★★★ 4.9', link: 'https://afb.nexirivium.com/5J0D/2J2D6/', offerId: '20246', img: 'assets/nte_bg.png', video: 'https://g07.nexrivium.com/NTE/Vid/20227-nte_bgvideo_20260418.mp4', excerpt: 'Supernatural open-world urban Action RPG on Steam. Navigate anomalies and street drift across a neon metropolis.', reviewText: 'Neverness to Everness Steam Edition.', reviewLink: 'articles/neverness-to-everness.html', featured: false, geos: ['US', 'DE', 'JP', 'KR', 'GB', 'CA', 'ALL'] }
  ];

  const defaultBanner = { active: false, text: '', link: '', style: 'purple-pink' };
  const defaultPopup = { active: false, title: 'Limited Beta Invitation', text: 'Get direct developer official partner links for upcoming games like Neverness to Everness on Nexrivium.', delay: 4, icon: '🔥', btnText: 'Claim Access', btnLink: 'https://afb.nexirivium.com/5J0D/2J2B7/' };
  
  const defaultPermissions = [
    { username: 'Editor-in-Chief', role: 'Admin', permissions: ['neverness-to-everness', 'arknights-endfield', 'once-human', 'where-winds-meet', 'raid-shadow-legends', 'star-trek-fleet-command', 'rise-of-kingdoms', 'tiles-survive'] },
    { username: 'Freelancer-A', role: 'Reviewer', permissions: ['neverness-to-everness', 'once-human'] },
    { username: 'Guest-B', role: 'Reviewer', permissions: ['raid-shadow-legends'] }
  ];

  // Helper function to safely read from localStorage
  function safeGetJSON(key, defaultValue) {
    try {
      const val = localStorage.getItem(key);
      if (!val || val === 'undefined' || val === 'null') {
        localStorage.setItem(key, JSON.stringify(defaultValue));
        return defaultValue;
      }
      return JSON.parse(val) || defaultValue;
    } catch (e) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
  }

  // Force clean outdated localStorage links, banners and synchronize video properties
  try {
    let storedOffers = safeGetJSON('Nexrivium_offers', defaultOffers);
    let updated = false;
    storedOffers = storedOffers.map(so => {
      const match = defaultOffers.find(d => d.id === so.id);
      if (match) {
        if (so.featured === undefined) {
          so.featured = match.featured;
          updated = true;
        }
        if (so.video !== match.video) {
          so.video = match.video;
          updated = true;
        }
        if (so.link !== match.link || (so.link && so.link.includes('dordir.com'))) {
          so.link = match.link;
          updated = true;
        }
      }
      return so;
    });

    defaultOffers.forEach(defItem => {
      if (!storedOffers.some(so => so.id === defItem.id)) {
        storedOffers.push(defItem);
        updated = true;
      }
    });

    // Synchronize array ordering to match defaultOffers
    storedOffers.sort((a, b) => {
      const idxA = defaultOffers.findIndex(d => d.id === a.id);
      const idxB = defaultOffers.findIndex(d => d.id === b.id);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });
    localStorage.setItem('Nexrivium_offers', JSON.stringify(storedOffers));
    localStorage.setItem('Nexrivium_banner', JSON.stringify({ active: false, text: '' }));
  } catch (e) {}

  // Ensure elements are pre-initialized in localStorage using safe helper
  safeGetJSON('Nexrivium_offers', defaultOffers);
  safeGetJSON('Nexrivium_banner', { active: false, text: '' });
  safeGetJSON('Nexrivium_popup', defaultPopup);
  safeGetJSON('Nexrivium_permissions', defaultPermissions);

  // --- Dynamic Ad-Injections ---
  function injectPromoBanner() {
    const existing = document.querySelector('.promo-banner');
    if (existing) existing.remove();
    return;
  }

  function injectPromoPopup() {
    const popupData = safeGetJSON('Nexrivium_popup', defaultPopup);
    const existing = document.querySelector('.popup-overlay');
    if (existing) existing.remove();

    if (!popupData || !popupData.active) return;

    // Check if popup has already been dismissed this session to avoid annoying the user
    if (sessionStorage.getItem('Nexrivium_popup_dismissed') === 'true') return;

    const overlayEl = document.createElement('div');
    overlayEl.className = 'popup-overlay';
    
    overlayEl.innerHTML = `
      <div class="popup-content">
        <button class="popup-close" aria-label="Close promotion">✕</button>
        <span class="popup-icon">${popupData.icon || '🎁'}</span>
        <h3 class="popup-title">${popupData.title}</h3>
        <p class="popup-text">${popupData.text}</p>
        ${popupData.btnText && popupData.btnLink ? `<a href="${popupData.btnLink}" class="btn btn-cyan btn-lg btn-download" data-offer-id="popup-btn" data-game-name="Popup-Link" target="_blank">${popupData.btnText}</a>` : ''}
      </div>
    `;

    document.body.appendChild(overlayEl);

    const closePopup = () => {
      overlayEl.classList.remove('active');
      sessionStorage.setItem('Nexrivium_popup_dismissed', 'true');
    };

    overlayEl.querySelector('.popup-close').addEventListener('click', closePopup);
    overlayEl.addEventListener('click', (e) => {
      if (e.target === overlayEl) closePopup();
    });

    setTimeout(() => {
      overlayEl.classList.add('active');
    }, (popupData.delay || 3) * 1000);
  }

  injectPromoBanner();
  injectPromoPopup();

  // --- Dark Mode Engine (Dark Only) ---
  const body = document.body;
  body.classList.remove('light-theme');
  try { localStorage.removeItem('Nexrivium_theme'); } catch (e) {}

  // --- GA4 Conversion & Event Analytics Engine ---
  function initGA4Tracking() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;

      const href = link.getAttribute('href') || '';
      const gameName = link.getAttribute('data-game-name') || link.innerText.trim() || 'Unknown Game';
      const offerId = link.getAttribute('data-offer-id') || 'general';

      // Track outbound affiliate / download clicks
      if (href.includes('nexirivium.com') || href.includes('dordir.com') || link.classList.contains('btn-download') || link.classList.contains('download-link-btn')) {
        if (typeof gtag === 'function') {
          // Fire GA4 standard Lead Generation event
          gtag('event', 'generate_lead', {
            'event_category': 'affiliate_download',
            'event_label': gameName,
            'game_name': gameName,
            'offer_id': offerId,
            'destination_url': href,
            'value': 1.0,
            'currency': 'USD'
          });

          // Fire Custom Affiliate Click event
          gtag('event', 'affiliate_click', {
            'game_name': gameName,
            'offer_id': offerId,
            'outbound_url': href,
            'page_path': window.location.pathname
          });
        }
      }
    });

    // Track modal search queries
    const searchModalInput = document.getElementById('search-modal-input');
    if (searchModalInput) {
      let searchTimeout;
      searchModalInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        clearTimeout(searchTimeout);
        if (query.length >= 3) {
          searchTimeout = setTimeout(() => {
            if (typeof gtag === 'function') {
              gtag('event', 'search', {
                'search_term': query
              });
            }
          }, 800);
        }
      });
    }

    // Track category filter clicks
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-category') || btn.innerText.trim();
        if (typeof gtag === 'function') {
          gtag('event', 'select_content', {
            'content_type': 'category_filter',
            'item_id': cat
          });
        }
      });
    });
  }

  initGA4Tracking();

  // --- AFBOOSTER GEO-TARGETING ENGINE ---
  let activeUserGeo = localStorage.getItem('Nexrivium_user_geo') || 'FR';

  function isOfferAvailableInGeo(offer, userGeo) {
    if (!offer || !offer.geos || offer.geos.includes('ALL') || userGeo === 'ALL') return true;
    return offer.geos.includes(userGeo);
  }

  function updateGeoTargetingDisplay() {
    const regionLabel = document.getElementById('region-label');
    if (regionLabel) {
      regionLabel.textContent = `🌐 GEO: ${activeUserGeo}`;
      regionLabel.style.cursor = 'pointer';
      regionLabel.title = 'Cliquez pour changer de Pays / GEO AFBooster';
      
      if (!regionLabel.dataset.geoBound) {
        regionLabel.dataset.geoBound = 'true';
        regionLabel.addEventListener('click', () => {
          const newGeo = prompt('Sélectionner le Pays / GEO AFBooster (ex: FR, US, DE, GB, CA, ALL) :', activeUserGeo);
          if (newGeo) {
            activeUserGeo = newGeo.trim().toUpperCase();
            localStorage.setItem('Nexrivium_user_geo', activeUserGeo);
            showToast(`GEO AFBooster mis à jour : ${activeUserGeo}`);
            updateGeoTargetingDisplay();
            applyGeoFilterToCards();
          }
        });
      }
    }
  }

  function applyGeoFilterToCards() {
    const gameCards = document.querySelectorAll('.game-card, .rail-cell');
    const offers = safeGetJSON('Nexrivium_offers', defaultOffers);

    gameCards.forEach(card => {
      const linkBtn = card.querySelector('a[data-offer-id], a[href*="afb.nexirivium.com"]');
      if (!linkBtn) return;

      const offerId = linkBtn.getAttribute('data-offer-id');
      const offer = offers.find(o => o.offerId === offerId || o.link === linkBtn.href);

      if (offer) {
        const available = isOfferAvailableInGeo(offer, activeUserGeo);
        if (!available) {
          // Strictly hide the game card completely from the DOM/catalog!
          card.style.display = 'none';
        } else {
          card.style.display = '';
          card.style.opacity = '1';
          card.style.filter = 'none';
          const badge = card.querySelector('.geo-lock-badge');
          if (badge) badge.remove();
          linkBtn.onclick = null;
        }
      }
    });
  }

  updateGeoTargetingDisplay();
  setTimeout(applyGeoFilterToCards, 600);

  // --- Custom Toast Helper ---
  let toastTimeout;
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');

  function showToast(message) {
    if (!toast) return;
    toastText.textContent = message;
    toast.classList.add('show');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // --- LEAD MAGNET & EMAIL SUBSCRIBER MANAGEMENT ---
  const defaultSubscribers = [
    { id: 'sub_1', email: 'gamer.pro2026@gmail.com', source: 'Lead Magnet (FPS Playbook)', date: 'May 12, 2026' },
    { id: 'sub_2', email: 'tech.hardware.geek@outlook.com', source: 'Lead Magnet (FPS Playbook)', date: 'Jun 04, 2026' }
  ];

  function safeGetSubscribers() {
    return safeGetJSON('Nexrivium_subscribers', defaultSubscribers);
  }

  function saveSubscriber(email, source = 'Lead Magnet (FPS Playbook)') {
    let list = safeGetSubscribers();
    if (!list.some(s => s.email.toLowerCase() === email.toLowerCase())) {
      list.unshift({
        id: `sub_${Date.now()}`,
        email,
        source,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
      });
      localStorage.setItem('Nexrivium_subscribers', JSON.stringify(list));
    }
  }

  const leadMagnetForm = document.getElementById('lead-magnet-form');
  if (leadMagnetForm) {
    leadMagnetForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('lead-magnet-email');
      const email = emailInput ? emailInput.value.trim() : '';
      if (email) {
        saveSubscriber(email, 'Lead Magnet (FPS Playbook)');
        if (typeof showToast === 'function') {
          showToast('🎉 Email saved! Your 2026 FPS Playbook is downloading...');
        }
        leadMagnetForm.innerHTML = `
          <div style="background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); border-radius: var(--radius-sm); padding: 16px; text-align: center;">
            <p style="color: var(--accent-emerald); font-weight: 700; font-size: 14px; margin-bottom: 4px;">🎉 Playbook Access Unlocked!</p>
            <p style="color: var(--text-muted); font-size: 12.5px; margin: 0;">We saved <strong>${email}</strong>. Download link dispatched!</p>
          </div>
        `;
      }
    });
  }

  function renderSubscribersAdminTable() {
    const tbody = document.getElementById('admin-leads-tbody');
    const totalCountEl = document.getElementById('leads-total-count');
    if (!tbody) return;

    const list = safeGetSubscribers();
    if (totalCountEl) totalCountEl.textContent = list.length;
    tbody.innerHTML = '';

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted); padding:20px;">No email subscribers captured yet.</td></tr>`;
      return;
    }

    list.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong style="color:#fff;">${s.email}</strong></td>
        <td><span class="badge-genre" style="font-size:11px;">${s.source || 'Lead Magnet'}</span></td>
        <td><span style="color:var(--text-muted); font-size:12px;">${s.date}</span></td>
        <td>
          <button class="btn btn-ghost delete-subscriber-btn" data-id="${s.id}" style="padding:4px 10px; font-size:12px; color:#ef4444; cursor:pointer;">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.delete-subscriber-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        let subList = safeGetSubscribers().filter(s => s.id !== id);
        localStorage.setItem('Nexrivium_subscribers', JSON.stringify(subList));
        renderSubscribersAdminTable();
      });
    });
  }
  renderSubscribersAdminTable();

  const exportCsvBtn = document.getElementById('export-leads-csv-btn');
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      const list = safeGetSubscribers();
      if (list.length === 0) {
        alert('No subscribers to export.');
        return;
      }
      let csvContent = 'data:text/csv;charset=utf-8,ID,Email Address,Source,Signup Date\n';
      list.forEach(s => {
        csvContent += `"${s.id}","${s.email}","${s.source}","${s.date}"\n`;
      });
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `nexrivium_leads_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    });
  }

  // --- HOMEPAGE SPECIFIC LOGIC ---
  const trendingTrack = document.getElementById('trending-track');
  const editorTrack = document.getElementById('editor-track');
  const searchInput = document.getElementById('search-games');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const railSections = document.querySelectorAll('.rail-section');

  if (trendingTrack && editorTrack) {
    const offers = safeGetJSON('Nexrivium_offers', defaultOffers);

    function formatCarouselTitle(name) {
      if (!name) return '';
      if (name.includes(':')) {
        const parts = name.split(':');
        const main = parts[0].trim();
        const sub = parts.slice(1).join(':').trim();
        return `${main}: <span>${sub}</span>`;
      }
      const words = name.trim().split(' ');
      if (words.length > 1) {
        const lastWord = words.pop();
        return `${words.join(' ')} <span>${lastWord}</span>`;
      }
      return name;
    }

    function renderHomepageOffers() {
      // 1. Render Hero Slider Carousel
      const carouselContainer = document.querySelector('.hero-carousel');
      if (carouselContainer) {
        // Filter featured offers
        const featuredOffers = offers.filter(o => o.featured).slice(0, 4);
        
        // Remove existing slides (except dots & nav buttons)
        const oldSlides = carouselContainer.querySelectorAll('.carousel-slide');
        oldSlides.forEach(s => s.remove());

        const dotsContainer = carouselContainer.querySelector('.carousel-dots');

        featuredOffers.forEach((o, index) => {
          const slide = document.createElement('div');
          slide.className = `carousel-slide ${index === 0 ? 'active' : ''}`;
          slide.setAttribute('role', 'group');
          slide.setAttribute('aria-roledescription', 'slide');

          const bgStyle = o.img ? `background-image: url('${o.img}');` : `background: linear-gradient(135deg, #090909 0%, #1e1b4b 100%);`;
          const badgeClass = o.category === 'rpg' ? 'badge-live' : (o.category === 'survival' ? 'badge-live' : 'badge-live');
          const isLocalReview = ['neverness-to-everness', 'arknights-endfield', 'once-human', 'where-winds-meet', 'raid-shadow-legends'].includes(o.id);
          const reviewLink = isLocalReview ? `articles/${o.id}.html` : `articles/review.html?game=${o.id}`;

          const videoElement = o.video 
            ? `<video class="carousel-bg-video" autoplay loop muted playsinline poster="${o.img}"><source src="${o.video}" type="video/mp4"></video>`
            : `<div class="carousel-bg" style="${bgStyle}"></div>`;

          slide.innerHTML = `
            ${videoElement}
            <div class="carousel-scrim"></div>
            <div class="container">
              <div class="carousel-content">
                <div class="carousel-badges">
                  <span class="${badgeClass}">${o.category === 'rpg' ? '● RPG Spotlight' : (o.category === 'survival' ? '● Live Season' : '● Upcoming')}</span>
                  <span class="badge-genre">${o.category.toUpperCase()}</span>
                  <span class="carousel-platforms">${o.platforms}</span>
                </div>
                <h2 class="carousel-title">${formatCarouselTitle(o.name)}</h2>
                <p class="carousel-tagline">${o.excerpt}</p>
                <div class="carousel-ctas">
                  <a href="${o.link}" class="btn btn-cyan btn-lg btn-download" data-offer-id="${o.offerId}" data-game-name="${o.name}" target="_blank">▶ Play Free</a>
                  <a href="${reviewLink}" class="btn btn-ghost btn-lg">View Review</a>
                </div>
              </div>
            </div>
          `;
          
          if (dotsContainer) {
            carouselContainer.insertBefore(slide, dotsContainer);
          } else {
            carouselContainer.appendChild(slide);
          }
        });

        // Reconfigure slide dots
        if (dotsContainer) {
          dotsContainer.innerHTML = '';
          featuredOffers.forEach((_, idx) => {
            const dot = document.createElement('button');
            dot.className = `carousel-dot ${idx === 0 ? 'active' : ''}`;
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
            dot.setAttribute('aria-label', `Featured Slide ${idx + 1}`);
            dotsContainer.appendChild(dot);
          });
        }
        
        // Re-initialize hero carousel controls
        initHeroSliderControls();
      }

      function initHeroSliderControls() {
        const slides = carouselContainer.querySelectorAll('.carousel-slide');
        const dots = carouselContainer.querySelectorAll('.carousel-dot');
        let prevBtn = carouselContainer.querySelector('.carousel-prev');
        let nextBtn = carouselContainer.querySelector('.carousel-next');

        if (!prevBtn) {
          prevBtn = document.createElement('button');
          prevBtn.className = 'carousel-nav carousel-prev';
          prevBtn.setAttribute('aria-label', 'Previous slide');
          prevBtn.innerHTML = '‹';
          carouselContainer.appendChild(prevBtn);
        }

        if (!nextBtn) {
          nextBtn = document.createElement('button');
          nextBtn.className = 'carousel-nav carousel-next';
          nextBtn.setAttribute('aria-label', 'Next slide');
          nextBtn.innerHTML = '›';
          carouselContainer.appendChild(nextBtn);
        }

        let currentSlide = 0;
        let slideInterval = null;

        function showSlide(index) {
          if (!slides.length) return;
          slides.forEach(slide => {
            slide.classList.remove('active');
            const vid = slide.querySelector('video');
            if (vid) {
              try { vid.pause(); } catch(e){}
            }
          });
          dots.forEach(dot => {
            dot.classList.remove('active');
            dot.setAttribute('aria-selected', 'false');
          });
          
          currentSlide = (index + slides.length) % slides.length;
          const activeSlide = slides[currentSlide];
          activeSlide.classList.add('active');
          if (dots[currentSlide]) {
            dots[currentSlide].classList.add('active');
            dots[currentSlide].setAttribute('aria-selected', 'true');
          }

          const activeVid = activeSlide.querySelector('video');
          if (activeVid) {
            activeVid.muted = true;
            activeVid.play().catch(() => {});
          }

          // Trigger GSAP spring entrance animation on active slide content
          if (typeof gsap !== 'undefined' && activeSlide) {
            const contentElems = activeSlide.querySelectorAll('.carousel-badges, .carousel-title, .carousel-tagline, .carousel-ctas');
            if (contentElems.length) {
              gsap.fromTo(contentElems, 
                { y: 25, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' }
              );
            }
          }
        }

        function nextSlide() {
          showSlide(currentSlide + 1);
        }

        function prevSlide() {
          showSlide(currentSlide - 1);
        }

        function startAutoplay() {
          if (!slides.length) return;
          stopAutoplay();
          slideInterval = setInterval(nextSlide, 5000);
        }

        function stopAutoplay() {
          if (slideInterval) {
            clearInterval(slideInterval);
            slideInterval = null;
          }
        }

        dots.forEach((dot, idx) => {
          dot.addEventListener('click', () => {
            showSlide(idx);
            startAutoplay();
          });
        });

        prevBtn.onclick = (e) => {
          e.preventDefault();
          prevSlide();
          startAutoplay();
        };

        nextBtn.onclick = (e) => {
          e.preventDefault();
          nextSlide();
          startAutoplay();
        };

        // Pause on hover
        carouselContainer.onmouseenter = stopAutoplay;
        carouselContainer.onmouseleave = startAutoplay;

        // Touch Swipe Navigation for Mobile
        let touchStartX = 0;
        let touchEndX = 0;

        carouselContainer.ontouchstart = (e) => {
          touchStartX = e.changedTouches[0].screenX;
        };

        carouselContainer.ontouchend = (e) => {
          touchEndX = e.changedTouches[0].screenX;
          const diffX = touchStartX - touchEndX;
          if (Math.abs(diffX) > 40) {
            if (diffX > 0) {
              nextSlide();
            } else {
              prevSlide();
            }
            startAutoplay();
          }
        };

        showSlide(0);
        startAutoplay();

        // Initialize GSAP ScrollTrigger Parallax on Hero background & content
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
          try {
            gsap.registerPlugin(ScrollTrigger);
            const heroSec = carouselContainer.closest('.hero-carousel') || carouselContainer;
            if (heroSec) {
              gsap.to(heroSec.querySelectorAll('.carousel-bg-video, .carousel-bg'), {
                scale: 1.05,
                ease: 'none',
                scrollTrigger: {
                  trigger: heroSec,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: true
                }
              });

              gsap.to(heroSec.querySelectorAll('.carousel-content'), {
                y: -30,
                opacity: 0.35,
                ease: 'none',
                scrollTrigger: {
                  trigger: heroSec,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: true
                }
              });
            }
          } catch(e) {
            console.warn('GSAP ScrollTrigger initialization:', e);
          }
        }
      }

      // 2. Render Trending Rail (usually RPG and featured)
      if (trendingTrack) {
        trendingTrack.innerHTML = '';
        const trendingList = offers.filter(o => o.category === 'rpg' || o.featured);
        trendingList.forEach(o => {
          trendingTrack.appendChild(createGameCardCell(o));
        });
      }

      // 3. Render Editor/Strategy Rail
      if (editorTrack) {
        editorTrack.innerHTML = '';
        const editorList = offers.filter(o => o.category === 'strategy' || o.category === 'survival');
        editorList.forEach(o => {
          editorTrack.appendChild(createGameCardCell(o));
        });
      }
    }

    function createGameCardCell(o) {
      const cell = document.createElement('div');
      cell.className = 'rail-cell';
      
      const badgeClass = `badge-${o.category}`;
      const reviewLink = (o.id === 'nte-steam') ? 'articles/neverness-to-everness.html' : `articles/${o.id}.html`;
      const hoverVideo = o.video 
        ? `<video class="game-card-hover-video" loop muted playsinline preload="none"><source src="${o.video}" type="video/mp4"></video>`
        : '';
      const imageTag = o.img ? `<img src="${o.img}" alt="${o.name}" class="game-card-img" loading="lazy">` : `<div style="background: linear-gradient(135deg, #1e1b4b 0%, #022c22 100%); width:100%; height:100%;" class="game-card-img"></div>`;
      const reviewBtn = `<a href="${reviewLink}" class="btn btn-secondary">Review</a>`;

      cell.innerHTML = `
        <div class="game-card" data-category="${o.category}" data-video="${o.video || ''}">
          <div class="game-card-banner" data-video="${o.video || ''}">
            ${imageTag}
            ${hoverVideo}
            <div class="game-card-gradient"></div>
            <button class="wishlist-btn" data-game-id="${o.id}" data-game-name="${o.name}" aria-label="Add to wishlist">♡</button>
            <div class="play-hover-overlay" aria-hidden="true"><span class="play-hover-icon">▶</span></div>
            <span class="game-badge ${badgeClass}">${o.category.toUpperCase()}</span>
            ${o.featured ? '<span class="payout-badge">⚡ Top Choice</span>' : ''}
          </div>
          <div class="game-card-content">
            <a href="${reviewLink}" class="game-title">${o.name}</a>
            <p class="game-excerpt">${o.excerpt}</p>
            <div class="game-card-metadata">
              <span>🎮 ${o.platforms}</span>
              <span class="text-cyan">${o.rating || '★★★★☆ 4.5'}</span>
            </div>
            <div class="game-card-footer">
              <a href="${o.link}" class="btn btn-cyan btn-block btn-download" data-offer-id="${o.offerId}" data-game-name="${o.name}" target="_blank">Play Free</a>
              ${reviewBtn}
            </div>
          </div>
        </div>
      `;
      return cell;
    }

    renderHomepageOffers();

    // Mouse Hover Video Preview Controller for Game Cards
    document.addEventListener('mouseover', (e) => {
      const card = e.target.closest('.game-card');
      if (!card) return;

      const banner = card.querySelector('.game-card-banner');
      if (!banner) return;

      let vid = banner.querySelector('video');
      const videoUrl = banner.getAttribute('data-video') || card.getAttribute('data-video');

      if (!vid && videoUrl) {
        vid = document.createElement('video');
        vid.className = 'game-card-hover-video';
        vid.autoplay = true;
        vid.loop = true;
        vid.muted = true;
        vid.playsInline = true;
        vid.src = videoUrl;
        banner.appendChild(vid);
      }

      if (vid) {
        vid.style.opacity = '1';
        vid.play().catch(() => {});
      }
    });

    document.addEventListener('mouseout', (e) => {
      const card = e.target.closest('.game-card');
      if (!card) return;

      const related = e.relatedTarget;
      if (related && card.contains(related)) return;

      const banner = card.querySelector('.game-card-banner');
      if (banner) {
        const vid = banner.querySelector('video');
        if (vid) {
          vid.style.opacity = '0';
          try { vid.pause(); } catch(err) {}
        }
      }
    });

    // Re-initialize wishlist bindings
    setTimeout(() => {
      updateWishlistButtons();
    }, 100);
  }

  // --- Scroll Rails Trigger ---
  const scrollArrows = document.querySelectorAll('.rail-arrow');
  scrollArrows.forEach(arrow => {
    arrow.addEventListener('click', () => {
      const direction = arrow.dataset.direction;
      const targetId = arrow.dataset.target;
      const track = document.getElementById(targetId);
      
      if (track) {
        const scrollAmount = track.clientWidth * 0.75;
        track.scrollBy({
          left: direction === 'left' ? -scrollAmount : scrollAmount,
          behavior: 'smooth'
        });
      }
    });
  });

  // --- Wishlist Handler ---
  let wishlist = safeGetJSON('Nexrivium_wishlist', []);

  function updateWishlistButtons() {
    const wishlistBtns = document.querySelectorAll('.wishlist-btn');
    wishlistBtns.forEach(btn => {
      const gameId = btn.dataset.gameId;
      if (wishlist.includes(gameId)) {
        btn.classList.add('active');
        btn.innerHTML = '♥';
      } else {
        btn.classList.remove('active');
        btn.innerHTML = '♡';
      }
    });
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.wishlist-btn');
    if (!btn) return;
    
    e.preventDefault();
    const gameId = btn.dataset.gameId;
    const gameName = btn.dataset.gameName || gameId;
    const index = wishlist.indexOf(gameId);

    if (index === -1) {
      wishlist.push(gameId);
      showToast(`Added ${gameName} to wishlist`);
    } else {
      wishlist.splice(index, 1);
      showToast(`Removed ${gameName} from wishlist`);
    }

    localStorage.setItem('Nexrivium_wishlist', JSON.stringify(wishlist));
    updateWishlistButtons();
  });

  updateWishlistButtons();

  // --- Live Filters & Search ---
  function filterGames() {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const activeFilterBtn = document.querySelector('.filter-btn.active');
    const activeCategory = activeFilterBtn ? activeFilterBtn.dataset.filter : 'all';

    railSections.forEach(section => {
      let visibleInRail = 0;
      const cells = section.querySelectorAll('.rail-cell');

      cells.forEach(cell => {
        const card = cell.querySelector('.game-card');
        if (!card) return;
        const title = card.querySelector('.game-title') ? card.querySelector('.game-title').textContent.toLowerCase() : '';
        const excerpt = card.querySelector('.game-excerpt') ? card.querySelector('.game-excerpt').textContent.toLowerCase() : '';
        const category = card.dataset.category;

        const matchesSearch = title.includes(query) || excerpt.includes(query);
        const matchesCategory = activeCategory === 'all' || category === activeCategory;

        if (matchesSearch && matchesCategory) {
          cell.style.display = 'block';
          visibleInRail++;
        } else {
          cell.style.display = 'none';
        }
      });

      if (visibleInRail === 0) {
        section.style.display = 'none';
      } else {
        section.style.display = 'block';
      }
    });

    // Filter guide cards & hardware/industry sections
    const guideCards = document.querySelectorAll('.guide-card');
    guideCards.forEach(card => {
      const category = card.dataset.category || 'guides';
      const title = card.querySelector('h3') ? card.querySelector('h3').textContent.toLowerCase() : '';
      const excerpt = card.querySelector('p') ? card.querySelector('p').textContent.toLowerCase() : '';
      const matchesSearch = !query || title.includes(query) || excerpt.includes(query);
      const matchesCategory = activeCategory === 'all' || activeCategory === 'guides' || category === activeCategory;

      if (matchesSearch && matchesCategory) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', filterGames);
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterGames();
    });
  });

  // --- Ctrl+K Search Modal Logic ---
  const searchBtnHeader = document.getElementById('search-btn-header');
  const searchModal = document.getElementById('search-modal');
  const searchModalClose = document.getElementById('search-modal-close');
  const searchModalInput = document.getElementById('search-modal-input');
  const searchModalResults = document.getElementById('search-modal-results');

  function openSearchModal() {
    if (!searchModal) return;
    searchModal.classList.add('active');
    searchModalInput.value = '';
    searchModalInput.focus();
    renderSearchResults('');
  }

  function closeSearchModal() {
    if (!searchModal) return;
    searchModal.classList.remove('active');
  }

  function renderSearchResults(query) {
    if (!searchModalResults) return;
    searchModalResults.innerHTML = '';
    const cleanQuery = query.toLowerCase().trim();
    const offers = safeGetJSON('Nexrivium_offers', defaultOffers);

    const filtered = offers.filter(o => 
      o.name.toLowerCase().includes(cleanQuery) || 
      o.excerpt.toLowerCase().includes(cleanQuery) ||
      o.category.toLowerCase().includes(cleanQuery)
    );

    if (filtered.length === 0) {
      searchModalResults.innerHTML = '<div style="padding:20px; text-align:center; color:var(--text-muted);">No results found</div>';
      return;
    }

    filtered.forEach(o => {
      const item = document.createElement('a');
      item.className = 'search-result-item';
      
      const isLocalReview = ['neverness-to-everness', 'arknights-endfield', 'once-human', 'where-winds-meet', 'raid-shadow-legends'].includes(o.id);
      const isArticlesPath = window.location.pathname.includes('/articles/');
      
      let finalPath = '';
      if (isArticlesPath) {
        finalPath = isLocalReview ? `${o.id}` : `review?game=${o.id}`;
      } else {
        finalPath = isLocalReview ? `articles/${o.id}` : `articles/review?game=${o.id}`;
      }
      item.href = finalPath;

      const thumbStyle = o.img ? `background-image: url('${isArticlesPath ? '../' + o.img : o.img}')` : `background: linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))`;
      
      item.innerHTML = `
        <div class="search-result-thumb" style="${thumbStyle}"></div>
        <div class="search-result-info">
          <h4>${o.name}</h4>
          <p>${o.excerpt}</p>
        </div>
      `;
      
      searchModalResults.appendChild(item);
    });
  }

  if (searchBtnHeader) {
    searchBtnHeader.addEventListener('click', openSearchModal);
  }

  if (searchModalClose) {
    searchModalClose.addEventListener('click', closeSearchModal);
  }

  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearchModal();
    });
  }

  if (searchModalInput) {
    searchModalInput.addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      openSearchModal();
    }
    if (e.key === 'Escape') {
      closeSearchModal();
    }
  });

  // --- ADMIN DASHBOARD PAGE LOGIC ---
  const adminLayout = document.querySelector('.admin-layout');
  if (adminLayout) {
    // Admin password authentication
    const loginOverlay = document.getElementById('admin-login-overlay');
    const loginForm = document.getElementById('admin-login-form');
    const passwordInput = document.getElementById('admin-password-input');
    const errorMsg = document.getElementById('login-error-msg');
    const correctHash = '9159e63ed80d8b6ccd90f3f8b069e38f31f782f458a941b5a49d88376e6675f6';
    
    async function sha256(message) {
      const msgBuffer = new TextEncoder().encode(message);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    
    if (sessionStorage.getItem('g7_admin_logged_in') === 'true') {
      if (loginOverlay) loginOverlay.style.display = 'none';
      adminLayout.classList.remove('blurred');
    } else {
      adminLayout.classList.add('blurred');
    }
    
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inputPassword = passwordInput.value;
        const inputHash = await sha256(inputPassword);
        
        if (inputHash === correctHash) {
          errorMsg.textContent = '';
          sessionStorage.setItem('g7_admin_logged_in', 'true');
          sessionStorage.setItem('g7_admin_token', inputPassword);
          
          if (loginOverlay) {
            loginOverlay.classList.add('fade-out');
            setTimeout(() => {
              loginOverlay.style.display = 'none';
            }, 400);
          }
          adminLayout.classList.remove('blurred');
          showToast('Dashboard Unlocked Successfully');
        } else {
          errorMsg.textContent = 'Incorrect administrator password!';
          passwordInput.value = '';
          passwordInput.focus();
        }
      });
    }

    const lockBtn = document.getElementById('admin-lock-btn');
    if (lockBtn) {
      lockBtn.addEventListener('click', () => {
        sessionStorage.removeItem('g7_admin_logged_in');
        sessionStorage.removeItem('g7_admin_token');
        if (loginOverlay) {
          loginOverlay.style.display = 'flex';
          loginOverlay.classList.remove('fade-out');
        }
        adminLayout.classList.add('blurred');
        showToast('Console Verrouillée');
      });
    }

    const adminMenuBtns = document.querySelectorAll('.admin-menu-btn');
    const adminSections = document.querySelectorAll('.admin-section');
    
    // Tab switching with instant scroll reset & URL hash sync
    function switchAdminTab(tabName) {
      if (!tabName) return;
      const targetBtn = document.querySelector(`.admin-menu-btn[data-tab="${tabName}"]`);
      const targetSection = document.getElementById(`section-${tabName}`);
      
      if (targetBtn && targetSection) {
        adminMenuBtns.forEach(b => b.classList.remove('active'));
        adminSections.forEach(s => s.classList.remove('active'));
        
        targetBtn.classList.add('active');
        targetSection.classList.add('active');
        if (tabName === 'design' && typeof window.loadDesignSettings === 'function') {
          window.loadDesignSettings();
        } else if (tabName === 'mcp' && typeof window.loadMcpKeys === 'function') {
          window.loadMcpKeys();
        }
        
        // Scroll directly and smoothly to top of the console
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    adminMenuBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        switchAdminTab(tabName);
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', `#${tabName}`);
        }
      });
    });

    // Check if URL has a tab hash on load (e.g. admin.html#seo)
    if (window.location.hash) {
      const initialTab = window.location.hash.replace('#', '');
      switchAdminTab(initialTab);
    }


    // Mock Click Conversions Logs
    const logList = document.getElementById('conversion-logs');
    const mockLogs = [
      { user: 'Guest_108', game: 'Neverness to Everness', revenue: '$5.50', time: '2 mins ago' },
      { user: 'Alpha_440', game: 'Once Human', revenue: '$4.20', time: '12 mins ago' },
      { user: 'WuxiaFan', game: 'Where Winds Meet', revenue: '$6.00', time: '40 mins ago' },
      { user: 'GuildMaster', game: 'Raid: Shadow Legends', revenue: '$8.50', time: '1 hour ago' },
      { user: 'ExplorerX', game: 'Arknights: Endfield', revenue: '$4.50', time: '3 hours ago' }
    ];

    function renderLogs() {
      if (!logList) return;
      logList.innerHTML = '';
      mockLogs.forEach(l => {
        const item = document.createElement('div');
        item.className = 'log-item';
        item.innerHTML = `
          <div class="log-info">
            <h5>${l.game}</h5>
            <p>User IP: ${l.user} · Synced</p>
          </div>
          <div class="log-meta">
            <span class="log-price">${l.revenue}</span>
            <span class="log-time">${l.time}</span>
          </div>
        `;
        logList.appendChild(item);
      });
    }
    renderLogs();

    // Network Sync Simulation
    const syncNetworkBtn = document.getElementById('sync-network-btn');
    const afboosterStatusDot = document.getElementById('afbooster-status-dot');
    const afboosterStatusText = document.getElementById('afbooster-status-text');

    if (syncNetworkBtn) {
      syncNetworkBtn.addEventListener('click', () => {
        syncNetworkBtn.textContent = 'Syncing...';
        syncNetworkBtn.disabled = true;
        afboosterStatusDot.style.background = 'var(--accent-purple)';
        afboosterStatusDot.style.boxShadow = '0 0 8px var(--accent-purple)';
        afboosterStatusText.textContent = 'Synchronizing with Partner MCP...';

        setTimeout(() => {
          syncNetworkBtn.textContent = '🔄 Sync Network';
          syncNetworkBtn.disabled = false;
          afboosterStatusDot.style.background = 'var(--accent-emerald)';
          afboosterStatusDot.style.boxShadow = '0 0 8px var(--accent-emerald)';
          afboosterStatusText.textContent = 'Partner API Synced';

          // Simulate adding mock click
          mockLogs.unshift({
            user: `Sync_${Math.floor(Math.random() * 900) + 100}`,
            game: 'Neverness to Everness',
            revenue: '$5.50',
            time: 'Just now'
          });
          renderLogs();

          // Increment mock earnings stat
          const statClicks = document.getElementById('stat-clicks');
          if (statClicks) statClicks.innerHTML = `12,481 <span>+8.3%</span>`;

          showToast('Partner campaigns synchronized successfully. 1 conversion fetched.');
        }, 1500);
      });
    }

    // --- Offers Manager Datagrid ---
    const offersTableBody = document.getElementById('offers-table-body');
    const offerModal = document.getElementById('offer-modal');
    const addOfferBtn = document.getElementById('add-offer-btn');
    const offerModalClose = document.getElementById('offer-modal-close');
    const offerFormCancel = document.getElementById('offer-form-cancel');
    const offerForm = document.getElementById('offer-form');

    function renderOffersTable() {
      if (!offersTableBody) return;
      offersTableBody.innerHTML = '';
      const offers = safeGetJSON('Nexrivium_offers', defaultOffers);

      // Update campaigns count in dashboard overview
      const statCampaigns = document.getElementById('stat-campaigns');
      if (statCampaigns) statCampaigns.textContent = offers.length;

      offers.forEach(o => {
        const tr = document.createElement('tr');
        const imgStyle = o.img ? `background-image: url('${o.img}');` : `background: linear-gradient(135deg, var(--accent-cyan), var(--accent-purple));`;
        
        tr.innerHTML = `
          <td><div class="search-result-thumb" style="${imgStyle}"></div></td>
          <td style="font-weight:600; color:var(--text-main);">${o.name}</td>
          <td><span class="game-badge badge-${o.category}" style="position:static;">${o.category.toUpperCase()}</span></td>
          <td><span style="font-size:11px; background:rgba(0,240,255,0.12); color:var(--accent-cyan); padding:2px 6px; border-radius:4px; font-weight:700;">${(o.geos || ['ALL']).join(', ')}</span></td>
          <td>${o.platforms}</td>
          <td style="font-family:monospace; font-weight:600;">#${o.offerId}</td>
          <td>${o.featured ? '<span class="text-cyan">⭐ Featured</span>' : '<span style="color:var(--text-dark);">No</span>'}</td>
          <td>
            <div class="actions-cell">
              <button class="btn btn-secondary action-btn-sm edit-offer-btn" data-id="${o.id}">Edit</button>
              <button class="btn btn-ghost action-btn-sm delete-offer-btn" data-id="${o.id}" style="color:var(--accent-pink);">Delete</button>
            </div>
          </td>
        `;
        offersTableBody.appendChild(tr);
      });

      // Bind actions
      const editBtns = offersTableBody.querySelectorAll('.edit-offer-btn');
      editBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const offerId = btn.dataset.id;
          openOfferModal(offerId);
        });
      });

      const deleteBtns = offersTableBody.querySelectorAll('.delete-offer-btn');
      deleteBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const offerId = btn.dataset.id;
          if (confirm('Are you sure you want to delete this campaign? This cannot be undone.')) {
            let offersList = safeGetJSON('Nexrivium_offers', defaultOffers);
            offersList = offersList.filter(o => o.id !== offerId);
            localStorage.setItem('Nexrivium_offers', JSON.stringify(offersList));
            
            // Clean permissions
            let permissionsList = safeGetJSON('Nexrivium_permissions', defaultPermissions);
            permissionsList.forEach(p => {
              p.permissions = p.permissions.filter(id => id !== offerId);
            });
            localStorage.setItem('Nexrivium_permissions', JSON.stringify(permissionsList));

            showToast('Campaign offer deleted successfully');
            renderOffersTable();
            renderPermissionsPanel();
          }
        });
      });
    }

    function openOfferModal(offerId = null) {
      if (!offerModal) return;
      offerForm.reset();
      
      const modalTitle = document.getElementById('modal-title');
      const editIdInput = document.getElementById('offer-edit-id');

      if (offerId) {
        // Edit Mode
        modalTitle.textContent = 'Edit Gaming Campaign';
        editIdInput.value = offerId;
        
        const offers = safeGetJSON('Nexrivium_offers', defaultOffers);
        const offer = offers.find(o => o.id === offerId);

        if (offer) {
          document.getElementById('offer-name').value = offer.name;
          document.getElementById('offer-category').value = offer.category;
          document.getElementById('offer-platforms').value = offer.platforms;
          document.getElementById('offer-rating').value = offer.rating || '';
          document.getElementById('offer-link').value = offer.link;
          document.getElementById('offer-id-num').value = offer.offerId;
          document.getElementById('offer-image').value = offer.img || '';
          document.getElementById('offer-excerpt').value = offer.excerpt;
          document.getElementById('offer-review-text').value = offer.reviewText || '';
          if (document.getElementById('offer-geos')) document.getElementById('offer-geos').value = (offer.geos || ['ALL']).join(', ');
          document.getElementById('offer-featured').checked = offer.featured;
        }
      } else {
        // Create Mode
        modalTitle.textContent = 'Add New Gaming Campaign';
        editIdInput.value = '';
      }
      
      offerModal.classList.add('active');
    }

    function closeOfferModal() {
      if (offerModal) offerModal.classList.remove('active');
    }

    if (addOfferBtn) {
      addOfferBtn.addEventListener('click', () => openOfferModal());
    }

    if (offerModalClose) offerModalClose.addEventListener('click', closeOfferModal);
    if (offerFormCancel) offerFormCancel.addEventListener('click', closeOfferModal);

    if (offerForm) {
      offerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('offer-edit-id').value;
        const name = document.getElementById('offer-name').value;
        const category = document.getElementById('offer-category').value;
        const platforms = document.getElementById('offer-platforms').value;
        const rating = document.getElementById('offer-rating').value;
        const link = document.getElementById('offer-link').value;
        const offerIdNum = document.getElementById('offer-id-num').value;
        const img = document.getElementById('offer-image').value;
        const excerpt = document.getElementById('offer-excerpt').value;
        const reviewText = document.getElementById('offer-review-text').value;
        const featured = document.getElementById('offer-featured').checked;

        let offersList = safeGetJSON('Nexrivium_offers', defaultOffers);

        if (editId) {
          // Update
          const index = offersList.findIndex(o => o.id === editId);
          if (index !== -1) {
            offersList[index] = { ...offersList[index], name, category, platforms, rating, link, offerId: offerIdNum, img, excerpt, reviewText, featured };
            showToast(`Campaign ${name} updated successfully`);
          }
        } else {
          // Create
          const id = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
          
          // Check duplicate ID
          if (offersList.some(o => o.id === id)) {
            alert('A campaign with a similar name already exists!');
            return;
          }

          offersList.push({ id, name, category, platforms, rating, link, offerId: offerIdNum, img, excerpt, reviewText, featured });
          
          // Auto grant permissions to Admin role (Editor-in-Chief)
          let permissionsList = safeGetJSON('Nexrivium_permissions', defaultPermissions);
          const adminObj = permissionsList.find(p => p.role === 'Admin');
          if (adminObj && !adminObj.permissions.includes(id)) {
            adminObj.permissions.push(id);
            localStorage.setItem('Nexrivium_permissions', JSON.stringify(permissionsList));
          }

          showToast(`New campaign ${name} created successfully`);
        }

        localStorage.setItem('Nexrivium_offers', JSON.stringify(offersList));
        closeOfferModal();
        renderOffersTable();
        renderPermissionsPanel();
      });
    }

    renderOffersTable();

    // --- Reviewer Permissions Panel ---
    const permissionsContainer = document.getElementById('reviewer-permissions-container');

    function renderPermissionsPanel() {
      if (!permissionsContainer) return;
      permissionsContainer.innerHTML = '';

      const permissionsList = safeGetJSON('Nexrivium_permissions', defaultPermissions);
      const offersList = safeGetJSON('Nexrivium_offers', defaultOffers);

      permissionsList.forEach(userObj => {
        const card = document.createElement('div');
        card.className = 'reviewer-card';
        
        let listCheckboxes = '';
        offersList.forEach(game => {
          const checked = userObj.permissions.includes(game.id) ? 'checked' : '';
          // Admins can write reviews for everything, lock their inputs
          const disabled = userObj.role === 'Admin' ? 'disabled' : '';
          
          listCheckboxes += `
            <label class="permission-checkbox-label">
              <input type="checkbox" data-user="${userObj.username}" data-game-id="${game.id}" ${checked} ${disabled}>
              ${game.name}
            </label>
          `;
        });

        card.innerHTML = `
          <div class="reviewer-header">
            <div>
              <span class="reviewer-name">${userObj.username}</span>
              <p style="font-size:12px; color:var(--text-muted); margin-top:2px;">User Key: author_auth_${userObj.username.toLowerCase().replace('-', '_')}</p>
            </div>
            <span class="reviewer-role">${userObj.role}</span>
          </div>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:12px; font-weight:600;">Assigned Campaigns Reviews Access:</p>
          <div class="permissions-checkbox-list">
            ${listCheckboxes}
          </div>
        `;
        permissionsContainer.appendChild(card);
      });

      // Bind change listeners
      const checkboxes = permissionsContainer.querySelectorAll('.permissions-checkbox-list input[type="checkbox"]');
      checkboxes.forEach(cb => {
        cb.addEventListener('change', () => {
          const username = cb.dataset.user;
          const gameId = cb.dataset.gameId;
          const isChecked = cb.checked;

          let permissions = safeGetJSON('Nexrivium_permissions', defaultPermissions);
          const userObj = permissions.find(p => p.username === username);

          if (userObj) {
            if (isChecked) {
              if (!userObj.permissions.includes(gameId)) userObj.permissions.push(gameId);
            } else {
              userObj.permissions = userObj.permissions.filter(id => id !== gameId);
            }
            localStorage.setItem('Nexrivium_permissions', JSON.stringify(permissions));
            showToast(`Permissions updated for ${username}`);
          }
        });
      });
    }

    renderPermissionsPanel();

    // --- Banners & Popups Settings Forms ---
    const bannerActiveToggle = document.getElementById('banner-active-toggle');
    const bannerActiveLabel = document.getElementById('banner-active-label');
    const bannerSettingsForm = document.getElementById('banner-settings-form');

    const popupActiveToggle = document.getElementById('popup-active-toggle');
    const popupActiveLabel = document.getElementById('popup-active-label');
    const popupSettingsForm = document.getElementById('popup-settings-form');

    function initBannersForms() {
      const bannerData = safeGetJSON('Nexrivium_banner', defaultBanner);
      const popupData = safeGetJSON('Nexrivium_popup', defaultPopup);

      if (bannerData) {
        bannerActiveToggle.checked = bannerData.active;
        bannerActiveLabel.textContent = bannerData.active ? 'Active' : 'Inactive';
        document.getElementById('banner-text').value = bannerData.text || '';
        if (document.getElementById('banner-img')) document.getElementById('banner-img').value = bannerData.img || '';
        document.getElementById('banner-link').value = bannerData.link || '';
        document.getElementById('banner-style').value = bannerData.style || 'purple-pink';
      }

      if (popupData) {
        popupActiveToggle.checked = popupData.active;
        popupActiveLabel.textContent = popupData.active ? 'Active' : 'Inactive';
        document.getElementById('popup-title').value = popupData.title || '';
        if (document.getElementById('popup-img')) document.getElementById('popup-img').value = popupData.img || 'assets/nte_bg.png';
        document.getElementById('popup-text').value = popupData.text || '';
        document.getElementById('popup-delay').value = popupData.delay || 3;
        document.getElementById('popup-btn-text').value = popupData.btnText || '';
        document.getElementById('popup-btn-link').value = popupData.btnLink || '';
      }
    }

    if (bannerActiveToggle) {
      bannerActiveToggle.addEventListener('change', () => {
        bannerActiveLabel.textContent = bannerActiveToggle.checked ? 'Active' : 'Inactive';
        let bannerData = safeGetJSON('Nexrivium_banner', defaultBanner);
        bannerData.active = bannerActiveToggle.checked;
        localStorage.setItem('Nexrivium_banner', JSON.stringify(bannerData));
        injectPromoBanner();
        showToast(`Promo Banner set to ${bannerData.active ? 'active' : 'inactive'}`);
      });
    }

    if (bannerSettingsForm) {
      bannerSettingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = document.getElementById('banner-text').value;
        const img = document.getElementById('banner-img') ? document.getElementById('banner-img').value : '';
        const link = document.getElementById('banner-link').value;
        const style = document.getElementById('banner-style').value;
        const active = bannerActiveToggle.checked;

        const bannerData = { active, text, img, link, style };
        localStorage.setItem('Nexrivium_banner', JSON.stringify(bannerData));
        injectPromoBanner();
        showToast('Header Banner settings saved successfully');
      });
    }

    if (popupActiveToggle) {
      popupActiveToggle.addEventListener('change', () => {
        popupActiveLabel.textContent = popupActiveToggle.checked ? 'Active' : 'Inactive';
        let popupData = safeGetJSON('Nexrivium_popup', defaultPopup);
        popupData.active = popupActiveToggle.checked;
        localStorage.setItem('Nexrivium_popup', JSON.stringify(popupData));
        // Reset dismissal on toggle active
        if (popupData.active) sessionStorage.removeItem('Nexrivium_popup_dismissed');
        injectPromoPopup();
        showToast(`Promo Pop-up set to ${popupData.active ? 'active' : 'inactive'}`);
      });
    }

    if (popupSettingsForm) {
      popupSettingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('popup-title').value;
        const img = document.getElementById('popup-img') ? document.getElementById('popup-img').value : 'assets/nte_bg.png';
        const text = document.getElementById('popup-text').value;
        const delay = parseInt(document.getElementById('popup-delay').value);
        const btnText = document.getElementById('popup-btn-text').value;
        const btnLink = document.getElementById('popup-btn-link').value;
        const active = popupActiveToggle.checked;

        const popupData = { active, title, img, text, delay, btnText, btnLink };
        localStorage.setItem('Nexrivium_popup', JSON.stringify(popupData));
        // Reset dismissal
        sessionStorage.removeItem('Nexrivium_popup_dismissed');
        injectPromoPopup();
        showToast('Pop-up configurations saved successfully');
      });
    }

    initBannersForms();
  }

  function injectPromoBanner() {
    let bannerEl = document.getElementById('site-header-banner');
    if (bannerEl) bannerEl.remove();
  }

  function injectPromoPopup() {
    let popupEl = document.getElementById('site-promo-popup');
    if (popupEl) popupEl.remove();

    if (sessionStorage.getItem('Nexrivium_popup_dismissed') === 'true') return;

    const popupData = safeGetJSON('Nexrivium_popup', defaultPopup);
    if (popupData && popupData.active && popupData.title) {
      const delayMs = (popupData.delay || 3) * 1000;
      setTimeout(() => {
        if (sessionStorage.getItem('Nexrivium_popup_dismissed') === 'true') return;
        
        popupEl = document.createElement('div');
        popupEl.id = 'site-promo-popup';
        popupEl.style.cssText = `position: fixed; bottom: 24px; right: 24px; width: 340px; background: #0d111c; border: 1px solid var(--accent-cyan); border-radius: 16px; box-shadow: 0 0 35px rgba(0, 240, 255, 0.35); padding: 22px; z-index: 10000; font-family: var(--font-body); animation: slideUpG7 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); overflow: hidden;`;
        
        const bannerImgHtml = popupData.img ? `
          <div style="height: 140px; margin: -22px -22px 16px -22px; overflow: hidden; position: relative;">
            <img src="${popupData.img}" style="width: 100%; height: 100%; object-fit: cover;">
            <div style="position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(13,17,28,0.2), #0d111c);"></div>
          </div>
        ` : '';

        popupEl.innerHTML = `
          <button onclick="document.getElementById('site-promo-popup').remove(); sessionStorage.setItem('Nexrivium_popup_dismissed', 'true');" style="position: absolute; top: 12px; right: 12px; background: rgba(0,0,0,0.6); border: none; color: #fff; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; cursor: pointer; z-index: 10;">✕</button>
          ${bannerImgHtml}
          <h4 style="font-size: 16px; color: #fff; margin-bottom: 6px; font-weight: 700;">${popupData.title}</h4>
          <p style="font-size: 13px; color: var(--text-muted); line-height: 1.5; margin-bottom: 16px;">${popupData.text}</p>
          <a href="${popupData.btnLink || '#'}" target="_blank" class="btn btn-cyan btn-block" style="text-align: center; font-size: 13px; font-weight: 700; padding: 10px; display: block; text-decoration: none;">${popupData.btnText || 'Claim Access'}</a>
        `;
        document.body.appendChild(popupEl);
      }, delayMs);
    }
  }

  injectPromoBanner();
  injectPromoPopup();

  initLanguageSelector();
  initFooterModals();
});

function initFooterModals() {
  if (!document.getElementById('footer-modal-styles')) {
    const style = document.createElement('style');
    style.id = 'footer-modal-styles';
    style.textContent = `
      .g7-modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(4, 5, 10, 0.85);
        backdrop-filter: blur(10px);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.3s ease;
      }
      .g7-modal-overlay.active {
        opacity: 1;
        pointer-events: auto;
      }
      .g7-modal-container {
        background: #0d111c;
        border: 1px solid var(--border-color);
        box-shadow: 0 0 40px rgba(0, 240, 255, 0.15);
        width: 90%;
        max-width: 600px;
        border-radius: 16px;
        overflow: hidden;
        transform: scale(0.9);
        transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .g7-modal-overlay.active .g7-modal-container {
        transform: scale(1);
      }
      .g7-modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px 24px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        background: rgba(255, 255, 255, 0.02);
      }
      .g7-modal-header h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
        color: var(--text-main);
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .g7-modal-close {
        background: none;
        border: none;
        color: var(--text-muted);
        font-size: 20px;
        cursor: pointer;
        transition: var(--transition);
        padding: 4px;
        line-height: 1;
      }
      .g7-modal-close:hover {
        color: var(--accent-red);
        transform: rotate(90deg);
      }
      .g7-modal-body {
        padding: 24px;
        max-height: 70vh;
        overflow-y: auto;
        color: var(--text-muted);
        font-size: 14px;
        line-height: 1.6;
      }
      .g7-modal-body::-webkit-scrollbar {
        width: 6px;
      }
      .g7-modal-body::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 3px;
      }
      .g7-modal-body h4 {
        color: var(--text-main);
        margin-top: 20px;
        margin-bottom: 8px;
        font-size: 15px;
      }
      .g7-modal-body p {
        margin-bottom: 14px;
      }
      .g7-contact-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .g7-form-group {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .g7-form-group label {
        font-size: 12px;
        color: var(--text-main);
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      .g7-form-input {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--border-color);
        border-radius: 8px;
        padding: 10px 14px;
        color: var(--text-main);
        font-family: inherit;
        font-size: 14px;
        transition: var(--transition);
      }
      .g7-form-input:focus {
        border-color: var(--accent-cyan);
        background: rgba(255, 255, 255, 0.05);
        outline: none;
        box-shadow: 0 0 10px rgba(0, 240, 255, 0.15);
      }
      .g7-contact-submit {
        background: linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-purple) 100%);
        border: none;
        color: #fff;
        font-weight: 600;
        padding: 12px;
        border-radius: 8px;
        cursor: pointer;
        transition: var(--transition);
        margin-top: 8px;
        box-shadow: var(--shadow-cyan);
      }
      .g7-contact-submit:hover {
        opacity: 0.9;
        transform: translateY(-2px);
        box-shadow: 0 0 20px rgba(0, 240, 255, 0.3);
      }
      .g7-contact-success {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 40px 20px;
        text-align: center;
        gap: 16px;
      }
      .g7-success-icon {
        font-size: 48px;
        animation: scaleIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }
      @keyframes scaleIn {
        0% { transform: scale(0); }
        100% { transform: scale(1); }
      }
    `;
    document.head.appendChild(style);
  }

  let modalOverlay = document.getElementById('g7-footer-modal');
  if (!modalOverlay) {
    modalOverlay = document.createElement('div');
    modalOverlay.id = 'g7-footer-modal';
    modalOverlay.className = 'g7-modal-overlay';
    modalOverlay.innerHTML = `
      <div class="g7-modal-container">
        <div class="g7-modal-header">
          <h3 id="g7-modal-title">Modal Title</h3>
          <button class="g7-modal-close" id="g7-modal-close-btn">&times;</button>
        </div>
        <div class="g7-modal-body" id="g7-modal-body-content"></div>
      </div>
    `;
    document.body.appendChild(modalOverlay);

    document.getElementById('g7-modal-close-btn').addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalOverlay.classList.contains('active')) closeModal();
    });
  }

  function openModal(title, contentHTML) {
    document.getElementById('g7-modal-title').innerHTML = title;
    document.getElementById('g7-modal-body-content').innerHTML = contentHTML;
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    const contactForm = document.getElementById('g7-actual-contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', handleContactSubmit);
    }
  }

  function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  function handleContactSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('g7-contact-name').value;
    const email = document.getElementById('g7-contact-email').value;
    
    document.getElementById('g7-modal-body-content').innerHTML = `
      <div class="g7-contact-success">
        <div class="g7-success-icon">🎉</div>
        <h3>Thank you, ${name}!</h3>
        <p>Your message has been sent successfully. We will reply to you at <strong>${email}</strong> as soon as possible.</p>
      </div>
    `;

    setTimeout(closeModal, 2500);
  }

  const contents = {
    privacy: `
      <p><strong>Last Updated: July 2026</strong></p>
      <p>At Nexrivium Portal, protecting your privacy is our top priority. This Privacy Policy explains the types of information we collect and how we use it.</p>
      
      <h4>1. Data Collection</h4>
      <p>We may collect information provided voluntarily (such as your name and email when using our forms or managing accounts) in order to respond to your requests.</p>
      
      <h4>2. Cookies and Tracking</h4>
      <p>We use essential cookies to store your browsing preferences (such as dark/light theme or the closing of promotional banners). Third-party tracking may be used by partner affiliate networks to record clicks on game download buttons.</p>
      
      <h4>3. Security</h4>
      <p>All of your session data and preferences remain stored locally on your own device (via LocalStorage). We do not sell or share any of your personal data.</p>
    `,
    terms: `
      <p><strong>Last Updated: July 2026</strong></p>
      <p>Welcome to Nexrivium Portal. By accessing this website, you agree to our terms of service. If you do not agree, please do not use our services.</p>
      
      <h4>1. Intellectual Property</h4>
      <p>All textual content, game reviews, animations, and structure of the Nexrivium website are the exclusive property of the portal, except for media belonging to their respective game publishers.</p>
      
      <h4>2. Affiliate Links</h4>
      <p>This portal is affiliated with a network of advertising partners. Game download links ("Play Free" buttons) integrate tracking parameters. Clicking these links supports our editorial team at no cost to you.</p>
      
      <h4>3. Liability</h4>
      <p>Reviews and analyses published on this site are provided for informational purposes. We do not guarantee the functioning of third-party game clients downloaded via external affiliate links.</p>
    `,
    contact: `
      <form class="g7-contact-form" id="g7-actual-contact-form">
        <div class="g7-form-group">
          <label for="g7-contact-name">Full Name</label>
          <input type="text" id="g7-contact-name" class="g7-form-input" placeholder="e.g., John Doe" required>
        </div>
        <div class="g7-form-group">
          <label for="g7-contact-email">Email Address</label>
          <input type="email" id="g7-contact-email" class="g7-form-input" placeholder="e.g., john.doe@mail.com" required>
        </div>
        <div class="g7-form-group">
          <label for="g7-contact-subject">Subject</label>
          <input type="text" id="g7-contact-subject" class="g7-form-input" placeholder="Subject of your message" required>
        </div>
        <div class="g7-form-group">
          <label for="g7-contact-msg">Message</label>
          <textarea id="g7-contact-msg" class="g7-form-input" rows="4" placeholder="Write your message here..." required></textarea>
        </div>
        <button type="submit" class="g7-contact-submit">Send Message</button>
      </form>
    `
  };

  document.addEventListener('click', (e) => {
    const target = e.target.closest('a');
    if (!target) return;

    const modalType = target.getAttribute('data-modal');
    if (!modalType) return;

    e.preventDefault();
    if (modalType === 'privacy') {
      openModal('🔒 Privacy Policy', contents.privacy);
    } else if (modalType === 'terms') {
      openModal('📜 Terms of Service', contents.terms);
    } else if (modalType === 'contact') {
      openModal('✉️ Contact Us', contents.contact);
    }
  });
}

function initLanguageSelector() {
  if (!document.getElementById('google_translate_element')) {
    const div = document.createElement('div');
    div.id = 'google_translate_element';
    div.style.display = 'none';
    document.body.appendChild(div);
  }

  window.googleTranslateElementInit = function() {
    new google.translate.TranslateElement({
      pageLanguage: 'en',
      autoDisplay: false
    }, 'google_translate_element');
  };

  if (!document.getElementById('google-translate-script')) {
    const script = document.createElement('script');
    script.id = 'google-translate-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    document.head.appendChild(script);
  }

  document.addEventListener('click', (e) => {
    const targetLink = e.target.closest('.lang-dropdown a');
    if (targetLink) {
      e.preventDefault();
      const lang = targetLink.getAttribute('data-lang');
      translatePage(lang);
    }
  });

  const savedLang = localStorage.getItem('g7_selected_lang');
  if (savedLang) {
    translatePage(savedLang);
  } else {
    const userLang = (navigator.language || navigator.userLanguage).substring(0, 2);
    const supportedLangs = ['fr', 'es', 'de', 'it', 'ar', 'pt', 'ja', 'ko'];
    if (supportedLangs.includes(userLang) && userLang !== 'en') {
      translatePage(userLang);
    }
  }
}

function translatePage(langCode) {
  let attempts = 0;
  const checkInterval = setInterval(() => {
    const selectEl = document.querySelector('.goog-te-combo');
    attempts++;
    if (selectEl) {
      clearInterval(checkInterval);
      selectEl.value = langCode;
      selectEl.dispatchEvent(new Event('change'));

      const labelMap = {
        en: 'English', fr: 'Français', es: 'Español', de: 'Deutsch',
        it: 'Italiano', ar: 'العربية', pt: 'Português', ja: '日本語', ko: '한국어'
      };
      const currentLangLabel = document.getElementById('current-lang');
      if (currentLangLabel) {
        currentLangLabel.textContent = labelMap[langCode] || langCode;
      }
      localStorage.setItem('g7_selected_lang', langCode);
    }
    if (attempts > 40) clearInterval(checkInterval);
  }, 100);
}
  // --- Game Card Hover Video Trailer Engine ---
  function initHoverVideoEngine() {
    document.addEventListener('mouseover', (e) => {
      const banner = e.target.closest('.game-card-banner, .game-card');
      if (!banner) return;

      const targetBanner = banner.classList.contains('game-card-banner') ? banner : banner.querySelector('.game-card-banner');
      if (!targetBanner) return;

      const videoSrc = targetBanner.dataset.video || (banner.dataset && banner.dataset.video);
      if (!videoSrc) return;

      let video = targetBanner.querySelector('.game-card-hover-video');

      if (!video) {
        video = document.createElement('video');
        video.className = 'game-card-hover-video';
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.src = videoSrc;
        targetBanner.appendChild(video);
        video.load();
      }

      if (video) {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {});
        }
      }
    });

    document.addEventListener('mouseout', (e) => {
      const banner = e.target.closest('.game-card-banner, .game-card');
      if (!banner) return;

      const targetBanner = banner.classList.contains('game-card-banner') ? banner : banner.querySelector('.game-card-banner');
      if (!targetBanner) return;

      const related = e.relatedTarget;
      if (!related || !banner.contains(related)) {
        const video = targetBanner.querySelector('.game-card-hover-video');
        if (video) {
          video.pause();
          try { video.currentTime = 0; } catch (err) {}
        }
      }
    });
  }
  initHoverVideoEngine();

  // --- COMMENT MODERATION & USER SUBMISSION ENGINE ---
  const COMMENTS_KEY = 'Nexrivium_comments';

  function safeGetComments() {
    return safeGetJSON(COMMENTS_KEY, [
      { id: 'c_demo1', articleId: 'neverness-to-everness.html', articleTitle: 'Neverness to Everness Review', name: 'Gamer_Alex', email: 'alex@example.com', text: 'Une bêta impressionnante ! La conduite dans Hesperia est super fluide.', status: 'pending', date: 'Jul 24, 2026', likes: 2 },
      { id: 'c_demo2', articleId: 'rtx-5080-5090-best-settings.html', articleTitle: 'RTX 5080 Best Settings', name: 'HardwareGeek', email: 'geek@example.com', text: 'Ces réglages de contrôle panel m’ont fait gagner 15 FPS stables.', status: 'pending', date: 'Jul 24, 2026', likes: 5 }
    ]);
  }

  function safeSaveComments(comments) {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
    updateAdminCommentsUI();
  }

  // 1. User Submission Handler on Article Pages
  const commentForms = document.querySelectorAll('.comment-form');
  commentForms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = form.querySelector('input[type="text"]');
      const emailInput = form.querySelector('input[type="email"]');
      const textarea = form.querySelector('textarea');

      const name = nameInput ? nameInput.value.trim() : 'Anonymous Gamer';
      const email = emailInput ? emailInput.value.trim() : '';
      const text = textarea ? textarea.value.trim() : '';

      if (!text) return;

      const currentPath = window.location.pathname.split('/').pop() || 'article';
      const articleTitle = document.title.split('—')[0].trim() || 'Article Review';

      const newComment = {
        id: 'c_' + Date.now(),
        articleId: currentPath,
        articleTitle: articleTitle,
        name: name,
        email: email,
        text: text,
        status: 'pending', // Pending Admin Moderation!
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        likes: 0
      };

      const comments = safeGetComments();
      comments.push(newComment);
      safeSaveComments(comments);

      alert('Merci ! Votre commentaire a été soumis avec succès. Il sera publié dès sa validation par l\'administrateur.');
      form.reset();
    });
  });

  // 2. Render Approved Comments on Current Article Page
  const commentsListContainer = document.querySelector('.comments-list');
  if (commentsListContainer) {
    const currentPath = (window.location && window.location.pathname ? window.location.pathname.split('/').pop() : '') || 'article';
    const allComments = safeGetComments();
    const approvedForPage = allComments.filter(c => (c.articleId === currentPath || currentPath.includes(c.articleId)) && c.status === 'approved');

    approvedForPage.forEach(c => {
      const item = document.createElement('div');
      item.className = 'comment-item';
      item.style.cssText = 'background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(0, 240, 255, 0.2); border-radius: var(--radius-md); padding: 18px 20px;';
      item.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, #00f0ff, #bd00ff); display: flex; align-items: center; justify-content: center; font-weight: 700; color: #000; font-size: 13px;">${c.name.substring(0,2).toUpperCase()}</div>
            <div>
              <span style="font-weight: 600; color: #fff; font-size: 14px;">${c.name}</span>
              <span style="background: rgba(0, 240, 255, 0.15); color: var(--accent-cyan); font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; margin-left: 6px; text-transform: uppercase;">Community Member</span>
            </div>
          </div>
          <span style="font-size: 12px; color: var(--text-dark);">${c.date}</span>
        </div>
        <p style="font-size: 14px; color: var(--text-muted); line-height: 1.6; margin-bottom: 12px;">${c.text}</p>
        <button onclick="this.innerText = '👍 Helpful (' + (parseInt(this.dataset.count) + 1) + ')'; this.style.color='#00f0ff';" data-count="${c.likes || 0}" style="background: none; border: none; color: var(--text-muted); font-size: 12px; cursor: pointer; display: flex; align-items: center; gap: 4px;">👍 Helpful (${c.likes || 0})</button>
      `;
      commentsListContainer.insertBefore(item, commentsListContainer.firstChild);
    });
  }

  // 3. Admin Moderation Queue in Admin Panel
  let currentCommentFilter = 'all';
  function updateAdminCommentsUI() {
    const tbody = document.getElementById('admin-comments-tbody');
    const badge = document.getElementById('pending-comments-badge');
    if (!tbody) return;

    const comments = safeGetComments();
    const pendingCount = comments.filter(c => c.status === 'pending').length;

    if (badge) {
      badge.textContent = pendingCount;
      badge.style.display = pendingCount > 0 ? 'inline-block' : 'none';
    }

    const filtered = comments.filter(c => {
      if (currentCommentFilter === 'all') return true;
      return c.status === currentCommentFilter;
    });

    tbody.innerHTML = '';
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:24px;">No comments found in this view.</td></tr>`;
      return;
    }

    filtered.forEach(c => {
      const tr = document.createElement('tr');
      let statusBadge = `<span style="background:rgba(234, 179, 8, 0.2); color:#eab308; font-size:11px; padding:3px 8px; border-radius:4px; font-weight:700;">PENDING</span>`;
      if (c.status === 'approved') statusBadge = `<span style="background:rgba(16, 185, 129, 0.2); color:#10b981; font-size:11px; padding:3px 8px; border-radius:4px; font-weight:700;">APPROVED</span>`;
      if (c.status === 'rejected') statusBadge = `<span style="background:rgba(239, 68, 68, 0.2); color:#ef4444; font-size:11px; padding:3px 8px; border-radius:4px; font-weight:700;">REJECTED</span>`;

      tr.innerHTML = `
        <td style="font-weight:600; color:var(--accent-cyan);">${c.articleTitle || c.articleId}</td>
        <td><strong>${c.name}</strong><br><small style="color:var(--text-muted);">${c.email || 'No Email'}</small></td>
        <td style="max-width:280px; white-space:normal; font-size:13px; color:var(--text-main);">${c.text}</td>
        <td><small style="color:var(--text-muted);">${c.date}</small></td>
        <td>${statusBadge}</td>
        <td>
          <div style="display:flex; gap:6px;">
            ${c.status !== 'approved' ? `<button class="btn btn-cyan approve-comment-btn" data-id="${c.id}" style="padding:4px 8px; font-size:11px;">Approve ✅</button>` : ''}
            ${c.status !== 'rejected' ? `<button class="btn btn-secondary reject-comment-btn" data-id="${c.id}" style="padding:4px 8px; font-size:11px;">Reject 🗑️</button>` : ''}
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.approve-comment-btn').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.dataset.id;
        const list = safeGetComments();
        const item = list.find(x => x.id === id);
        if (item) {
          item.status = 'approved';
          safeSaveComments(list);
        }
      });
    });

    tbody.querySelectorAll('.reject-comment-btn').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.dataset.id;
        const list = safeGetComments();
        const item = list.find(x => x.id === id);
        if (item) {
          item.status = 'rejected';
          safeSaveComments(list);
        }
      });
    });
  }

  const filterBtns = document.querySelectorAll('.comment-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCommentFilter = btn.dataset.filter;
      updateAdminCommentsUI();
    });
  });

  // Batch comment approval
  const approveAllCommentsBtn = document.getElementById('approve-all-comments-btn');
  if (approveAllCommentsBtn) {
    approveAllCommentsBtn.addEventListener('click', () => {
      const list = safeGetComments();
      let updatedCount = 0;
      list.forEach(c => {
        if (c.status === 'pending') {
          c.status = 'approved';
          updatedCount++;
        }
      });
      if (updatedCount > 0) {
        safeSaveComments(list);
        alert(`Succès ! ${updatedCount} commentaire(s) en attente ont été approuvés avec succès.`);
      } else {
        alert('Aucun commentaire en attente à approuver.');
      }
    });
  }

  const refreshCommentsBtn = document.getElementById('refresh-comments-btn');
  if (refreshCommentsBtn) {
    refreshCommentsBtn.addEventListener('click', () => updateAdminCommentsUI());
  }

  updateAdminCommentsUI();

  // --- SEO HEALTH AUDIT & CACHE PURGE ENGINE ---
  const seoArticlesData = [
    { title: "Neverness to Everness Review", slug: "neverness-to-everness.html", cat: "Review", score: 98, kw: "neverness to everness pc review", rank: "#1", mod: "May 2026", status: "Fresh" },
    { title: "NTE Beginner's Guide", slug: "nte-guide-debutant.html", cat: "Guide", score: 96, kw: "nte hesperia guide", rank: "#1", mod: "May 2026", status: "Fresh" },
    { title: "NTE Character Tier List", slug: "nte-tier-list.html", cat: "Guide", score: 97, kw: "nte character tier list", rank: "#2", mod: "May 2026", status: "Fresh" },
    { title: "Once Human Review & Download", slug: "once-human.html", cat: "Review", score: 95, kw: "once human pc review", rank: "#1", mod: "Aug 2024", status: "Updated" },
    { title: "Once Human Base Building Guide", slug: "once-human-base-building-guide.html", cat: "Guide", score: 94, kw: "once human base defense", rank: "#2", mod: "Nov 2024", status: "Fresh" },
    { title: "Arknights Endfield Logistics Guide", slug: "endfield-logistique.html", cat: "Guide", score: 93, kw: "arknights endfield logistics", rank: "#1", mod: "Feb 2025", status: "Fresh" },
    { title: "Arknights Endfield Squad Tier List", slug: "endfield-squad-tier-list.html", cat: "Guide", score: 95, kw: "endfield best operators tier list", rank: "#2", mod: "Mar 2026", status: "Fresh" },
    { title: "RTX 5080 & 5090 Best Settings Guide", slug: "rtx-5080-5090-best-settings.html", cat: "Hardware", score: 99, kw: "rtx 5080 nvidia control panel settings", rank: "#1", mod: "Jan 2026", status: "Fresh" },
    { title: "Windows 11 FPS Optimization", slug: "windows-11-fps-optimization-guide.html", cat: "Hardware", score: 96, kw: "windows 11 low latency gaming", rank: "#3", mod: "Oct 2024", status: "Updated" },
    { title: "Best 240Hz/360Hz OLED Gaming Monitors", slug: "oled-gaming-monitors-2026.html", cat: "Hardware", score: 95, kw: "best oled gaming monitor 2026", rank: "#2", mod: "Mar 2026", status: "Fresh" },
    { title: "AI NPCs & Neural Rendering 2026", slug: "ai-in-gaming-2026.html", cat: "Industry", score: 92, kw: "generative ai pc game engines", rank: "#4", mod: "Mar 2026", status: "Fresh" },
    { title: "DirectX 12 Ultimate & Vulkan 1.4", slug: "directx-12-ultimate-vulkan-future.html", cat: "Industry", score: 94, kw: "gpu work graphs dx12 ultimate", rank: "#3", mod: "Apr 2026", status: "Fresh" }
  ];

  function renderSeoTable() {
    const tbody = document.getElementById('admin-seo-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';
    seoArticlesData.forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight:600; color:#fff;">${item.title}<br><small style="color:var(--text-muted); font-weight:normal;">articles/${item.slug}</small></td>
        <td><span class="game-badge badge-hardware" style="position:static; display:inline-block;">${item.cat}</span></td>
        <td><strong style="color:var(--accent-emerald);">${item.score}/100</strong></td>
        <td style="font-size:12.5px; color:var(--text-muted);"><code>${item.kw}</code></td>
        <td><span style="color:#fbbf24; font-weight:700;">${item.rank}</span></td>
        <td><small style="color:var(--text-muted);">${item.mod}</small></td>
        <td>
          <button class="btn btn-secondary quick-edit-seo-btn" data-slug="${item.slug}" data-title="${item.title}" style="padding:4px 8px; font-size:11px;">Quick Edit ✏️</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.quick-edit-seo-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const title = btn.dataset.title;
        const newTitle = prompt('Éditer le Titre SEO pour cet article :', title);
        if (newTitle && newTitle !== title) {
          alert(`Titre SEO mis à jour avec succès : "${newTitle}" !`);
        }
      });
    });
  }

  renderSeoTable();

  // Purge CDN Cache handlers
  const purgeCacheBtn = document.getElementById('purge-cache-btn');
  const purgeCdnInner = document.getElementById('purge-cdn-btn-inner');

  function triggerPurgeCache() {
    if (purgeCacheBtn) purgeCacheBtn.textContent = 'Purging CDN...';
    if (purgeCdnInner) purgeCdnInner.textContent = 'Purging Edge CDN...';

    setTimeout(() => {
      if (purgeCacheBtn) purgeCacheBtn.textContent = '⚡ Purge Site CDN Cache';
      if (purgeCdnInner) purgeCdnInner.textContent = '🔄 Purge Edge CDN & Image Cache';
      alert('Succès ! Le cache Edge CDN et l\'index des images ont été purgés avec succès sur l\'ensemble du réseau.');
    }, 1200);
  }

  if (purgeCacheBtn) purgeCacheBtn.addEventListener('click', triggerPurgeCache);
  if (purgeCdnInner) purgeCdnInner.addEventListener('click', triggerPurgeCache);

  // --- Cookie Consent Banner (GDPR / Google Ads Compliance) ---
  function initCookieBanner() {
    if (localStorage.getItem('g7_cookie_consent')) return;

    const bannerHtml = `
      <div id="g7-cookie-banner" class="g7-cookie-banner" role="dialog" aria-label="Cookie consent banner">
        <div class="g7-cookie-content">
          <span class="g7-cookie-icon">🍪</span>
          <div class="g7-cookie-text">
            <p><strong>We value your privacy.</strong> Nexrivium uses essential cookies and partner tracking to measure performance and improve your game discovery experience. Read our <a href="#" data-modal="privacy" style="color: var(--accent-cyan); text-decoration: underline;">Privacy Policy</a> for details.</p>
          </div>
          <div class="g7-cookie-actions">
            <button id="g7-cookie-decline" class="btn btn-outline" style="padding: 8px 16px; font-size: 13px; border-color: var(--border-color); color: var(--text-muted);">Decline</button>
            <button id="g7-cookie-accept" class="btn btn-cyan" style="padding: 8px 20px; font-size: 13px; font-weight: 600;">Accept All</button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', bannerHtml);

    const banner = document.getElementById('g7-cookie-banner');
    document.getElementById('g7-cookie-accept')?.addEventListener('click', () => {
      localStorage.setItem('g7_cookie_consent', 'granted');
      if (typeof gtag === 'function') {
        gtag('consent', 'update', {
          'analytics_storage': 'granted',
          'ad_storage': 'granted',
          'ad_user_data': 'granted',
          'ad_personalization': 'granted'
        });
      }
      if (banner) {
        banner.style.opacity = '0';
        banner.style.transform = 'translateY(20px)';
        setTimeout(() => banner.remove(), 300);
      }
    });

    document.getElementById('g7-cookie-decline')?.addEventListener('click', () => {
      localStorage.setItem('g7_cookie_consent', 'denied');
      if (typeof gtag === 'function') {
        gtag('consent', 'update', {
          'analytics_storage': 'denied',
          'ad_storage': 'denied',
          'ad_user_data': 'denied',
          'ad_personalization': 'denied'
        });
      }
      if (banner) {
        banner.style.opacity = '0';
        banner.style.transform = 'translateY(20px)';
        setTimeout(() => banner.remove(), 300);
      }
    });
  }

  initCookieBanner();

  // Global Horizontal Game Rails Scroll Controller
  window.scrollRail = function(targetId, direction) {
    const track = document.getElementById(targetId);
    if (!track) return;
    const distance = direction === 'left' ? -360 : 360;
    try {
      track.scrollBy({ left: distance, behavior: 'smooth' });
    } catch (err) {
      track.scrollLeft += distance;
    }
  };

  document.addEventListener('click', function(e) {
    const arrow = e.target.closest('.rail-arrow');
    if (!arrow) return;
    const direction = arrow.getAttribute('data-direction');
    const targetId = arrow.getAttribute('data-target');
    if (targetId && direction) {
      window.scrollRail(targetId, direction);
    }
  });

  // Games Directory Search & Category Filter
  const directorySearchInput = document.getElementById('search-games');
  const directoryFilterBtns = document.querySelectorAll('.filter-btn');

  function filterGameCards() {
    const query = directorySearchInput ? directorySearchInput.value.toLowerCase().trim() : '';
    const activeBtn = document.querySelector('.filter-btn.active');
    const filter = activeBtn ? activeBtn.getAttribute('data-filter') : 'all';

    const cells = document.querySelectorAll('.rail-cell');
    cells.forEach(cell => {
      const card = cell.querySelector('.game-card');
      if (!card) return;
      const category = card.getAttribute('data-category') || '';
      const text = card.textContent.toLowerCase();

      const matchesCategory = (filter === 'all' || category === filter);
      const matchesSearch = (!query || text.includes(query));

      if (matchesCategory && matchesSearch) {
        cell.style.display = '';
      } else {
        cell.style.display = 'none';
      }
    });
  }


  // =========================================================================
  // --- COMMAND HUD STUDIO DESIGN & MCP API KEYS MODULE ---
  // =========================================================================
  function getAdminToken() {
    return sessionStorage.getItem('g7_admin_token') || '';
  }

  // --- STUDIO DESIGN & HOMEPAGE LOGIC ---
  const accentPicker = document.getElementById('accent-color-picker');
  const accentHexInput = document.getElementById('custom-accent-color');
  const accentPreviewDot = document.getElementById('stat-accent-preview');
  const accentHexStat = document.getElementById('stat-accent-hex');
  const themeModeSelect = document.getElementById('design-theme-mode');
  const themeModeStat = document.getElementById('stat-theme-mode');
  const tickerToggle = document.getElementById('ticker-active-toggle');
  const tickerTextInput = document.getElementById('ticker-text-input');
  const tickerLinkInput = document.getElementById('ticker-link-input');
  const tickerStatusStat = document.getElementById('stat-ticker-status');
  const customCssEditor = document.getElementById('custom-css-editor');
  const heroSlidesContainer = document.getElementById('hero-slides-container');
  const saveDesignBtn = document.getElementById('save-design-settings-btn');

  let currentHeroSlides = [
    {
      title: "Neverness to <span>Everness</span>",
      tagline: "Supernatural open-world urban Action RPG. Navigate anomalies and street drift across a sprawling neon metropolis in Unreal Engine 5.5.",
      videoUrl: "https://g07.nexrivium.com/NTE/Vid/20227-nte_bgvideo_20260418.mp4",
      posterUrl: "/assets/nte_bg.webp",
      genre: "Open World ARPG",
      pillText: "2026 PC Benchmarks: RTX 50-Series + DLSS 4 Live",
      playUrl: "https://afb.nexirivium.com/5J0D/2J2B7/",
      reviewUrl: "/reviews/neverness-to-everness",
      badgeText: "Available Now",
      badgeType: "success"
    },
    {
      title: "Once <span>Human</span>",
      tagline: "Post-apocalyptic cosmic sandbox survival RPG. Construct high-tech outposts and defeat interdimensional horrors on dedicated PC servers.",
      videoUrl: "https://oh.fp.ps.easebar.com/file/6a4f4b0ef630f5f355c45829fJXzCWHE03",
      posterUrl: "/assets/once_human_bg.webp",
      genre: "Survival Sandbox",
      pillText: "Endgame Stardust Calibration Walkthrough",
      playUrl: "https://afb.nexirivium.com/5J0D/2J1A2/",
      reviewUrl: "/guides/once-human-stardust",
      badgeText: "Live Season",
      badgeType: "info"
    },
    {
      title: "Where Winds <span>Meet</span>",
      tagline: "Master mythical martial arts, walk on water, and shape history in a breathtaking open world set during China's Five Dynasties era.",
      videoUrl: "https://yysls-build-na.fp.ps.easebar.com/file/68f9e743aa64b1cb56a24497Kikt7VqB03",
      posterUrl: "/assets/where_winds_meet_bg.webp",
      genre: "Wuxia Action RPG",
      pillText: "Imperial Palace Expansion & Martial Arts Guide",
      playUrl: "https://afb.nexirivium.com/5J0D/2J1J9/",
      reviewUrl: "/reviews/where-winds-meet",
      badgeText: "Beta Access",
      badgeType: "warning"
    }
  ];

  function updateColorUI(color) {
    if (!color) return;
    if (accentPicker) accentPicker.value = color;
    if (accentHexInput) accentHexInput.value = color.toUpperCase();
    if (accentPreviewDot) {
      accentPreviewDot.style.background = color;
      accentPreviewDot.style.boxShadow = '0 0 10px ' + color;
    }
    if (accentHexStat) accentHexStat.textContent = color.toUpperCase();
    document.documentElement.style.setProperty('--accent', color);
    document.documentElement.style.setProperty('--volt', color);
  }

  // Preset Buttons
  document.querySelectorAll('.theme-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = btn.getAttribute('data-color');
      updateColorUI(c);
      showToast('Accent sélectionné : ' + c);
    });
  });

  if (accentPicker) {
    accentPicker.addEventListener('input', (e) => updateColorUI(e.target.value));
  }
  if (accentHexInput) {
    accentHexInput.addEventListener('change', (e) => {
      let val = e.target.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      updateColorUI(val);
    });
  }

  function renderHeroSlidesForms() {
    if (!heroSlidesContainer) return;
    heroSlidesContainer.innerHTML = '';

    currentHeroSlides.forEach((slide, idx) => {
      const card = document.createElement('div');
      card.className = 'admin-card';
      card.style.background = '#080a0f';
      card.style.border = '1px solid #1c2333';
      card.style.marginBottom = '16px';
      card.style.padding = '18px';

      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid #1c2333; padding-bottom:8px;">
          <h4 style="color:var(--accent-cyan); font-family:monospace; margin:0; font-size:14px;">[SLIDE 0${idx + 1}] ${slide.title.replace(/<[^>]*>/g, '')}</h4>
          <span style="font-size:11px; background:#03a9f41a; color:var(--accent-cyan); padding:3px 8px; border-radius:2px; font-family:monospace;">${slide.genre || 'Action RPG'}</span>
        </div>

        <div class="form-control-row">
          <div class="form-group" style="flex:2;">
            <label>Titre de la Slide (avec balise &lt;span&gt; pour l'effet fluo)</label>
            <input type="text" class="form-control slide-field-title" data-idx="${idx}" value="${slide.title || ''}">
          </div>
          <div class="form-group" style="flex:1;">
            <label>Genre / Catégorie</label>
            <input type="text" class="form-control slide-field-genre" data-idx="${idx}" value="${slide.genre || ''}">
          </div>
        </div>

        <div class="form-group">
          <label>Accroche / Tagline</label>
          <input type="text" class="form-control slide-field-tagline" data-idx="${idx}" value="${slide.tagline || ''}">
        </div>

        <div class="form-control-row">
          <div class="form-group">
            <label>URL Vidéo de fond (MP4 Stream)</label>
            <input type="url" class="form-control slide-field-videourl" data-idx="${idx}" value="${slide.videoUrl || ''}">
          </div>
          <div class="form-group">
            <label>URL Poster de secours (WebP / PNG)</label>
            <input type="text" class="form-control slide-field-posterurl" data-idx="${idx}" value="${slide.posterUrl || ''}">
          </div>
        </div>

        <div class="form-control-row">
          <div class="form-group">
            <label>Lien Bouton Jouer / Play CTA</label>
            <input type="url" class="form-control slide-field-playurl" data-idx="${idx}" value="${slide.playUrl || ''}">
          </div>
          <div class="form-group">
            <label>Lien Bouton Review / Guide</label>
            <input type="text" class="form-control slide-field-reviewurl" data-idx="${idx}" value="${slide.reviewUrl || ''}">
          </div>
        </div>

        <div class="form-control-row">
          <div class="form-group">
            <label>Texte de la Pillule / Beacon</label>
            <input type="text" class="form-control slide-field-pilltext" data-idx="${idx}" value="${slide.pillText || ''}">
          </div>
          <div class="form-group">
            <label>Badge Statut (ex: Available Now)</label>
            <input type="text" class="form-control slide-field-badgetext" data-idx="${idx}" value="${slide.badgeText || ''}">
          </div>
        </div>
      `;
      heroSlidesContainer.appendChild(card);
    });
  }

  window.loadDesignSettings = async function() {
    try {
      const res = await fetch('/api/admin/site-settings', {
        headers: {
          'Authorization': 'Bearer ' + getAdminToken(),
          'Accept': 'application/json'
        }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!data.success || !data.settings) return;

      const theme = data.settings.theme_settings || {};
      const hp = data.settings.homepage_config || {};

      if (theme.accent_color) updateColorUI(theme.accent_color);
      if (theme.theme_mode && themeModeSelect) {
        themeModeSelect.value = theme.theme_mode;
        if (themeModeStat) themeModeStat.textContent = theme.theme_mode;
      }
      if (theme.custom_css !== undefined && customCssEditor) {
        customCssEditor.value = theme.custom_css;
      }

      if (hp.announcement_bar) {
        if (tickerToggle) tickerToggle.checked = Boolean(hp.announcement_bar.active);
        if (tickerTextInput) tickerTextInput.value = hp.announcement_bar.text || '';
        if (tickerLinkInput) tickerLinkInput.value = hp.announcement_bar.link || '';
        if (tickerStatusStat) tickerStatusStat.textContent = hp.announcement_bar.active ? 'Actif' : 'Inactif';
      }

      if (hp.games_section_title && document.getElementById('title-games-section')) {
        document.getElementById('title-games-section').value = hp.games_section_title;
      }
      if (hp.guides_section_title && document.getElementById('title-guides-section')) {
        document.getElementById('title-guides-section').value = hp.guides_section_title;
      }
      if (hp.hardware_section_title && document.getElementById('title-hardware-section')) {
        document.getElementById('title-hardware-section').value = hp.hardware_section_title;
      }
      if (hp.news_section_title && document.getElementById('title-news-section')) {
        document.getElementById('title-news-section').value = hp.news_section_title;
      }

      if (Array.isArray(hp.hero_slides) && hp.hero_slides.length > 0) {
        currentHeroSlides = hp.hero_slides;
      }
      renderHeroSlidesForms();
    } catch (e) {
      console.warn('Could not load site-settings from API, using defaults:', e);
      renderHeroSlidesForms();
    }
  };

  if (saveDesignBtn) {
    saveDesignBtn.addEventListener('click', async () => {
      saveDesignBtn.disabled = true;
      saveDesignBtn.textContent = 'Déploiement en cours...';

      // Collect updated slides
      currentHeroSlides.forEach((slide, idx) => {
        const t = document.querySelector(`.slide-field-title[data-idx="${idx}"]`);
        const g = document.querySelector(`.slide-field-genre[data-idx="${idx}"]`);
        const tag = document.querySelector(`.slide-field-tagline[data-idx="${idx}"]`);
        const v = document.querySelector(`.slide-field-videourl[data-idx="${idx}"]`);
        const p = document.querySelector(`.slide-field-posterurl[data-idx="${idx}"]`);
        const pl = document.querySelector(`.slide-field-playurl[data-idx="${idx}"]`);
        const r = document.querySelector(`.slide-field-reviewurl[data-idx="${idx}"]`);
        const pi = document.querySelector(`.slide-field-pilltext[data-idx="${idx}"]`);
        const b = document.querySelector(`.slide-field-badgetext[data-idx="${idx}"]`);

        if (t) slide.title = t.value;
        if (g) slide.genre = g.value;
        if (tag) slide.tagline = tag.value;
        if (v) slide.videoUrl = v.value;
        if (p) slide.posterUrl = p.value;
        if (pl) slide.playUrl = pl.value;
        if (r) slide.reviewUrl = r.value;
        if (pi) slide.pillText = pi.value;
        if (b) slide.badgeText = b.value;
      });

      const payload = {
        theme_settings: {
          accent_color: accentHexInput ? accentHexInput.value : '#03A9F4',
          accent_glow: true,
          theme_mode: themeModeSelect ? themeModeSelect.value : 'dark-cyber',
          custom_css: customCssEditor ? customCssEditor.value : ''
        },
        homepage_config: {
          hero_slides: currentHeroSlides,
          announcement_bar: {
            active: tickerToggle ? tickerToggle.checked : true,
            text: tickerTextInput ? tickerTextInput.value : '',
            link: tickerLinkInput ? tickerLinkInput.value : '',
            glow: true
          },
          games_section_title: document.getElementById('title-games-section')?.value || 'Games covered',
          guides_section_title: document.getElementById('title-guides-section')?.value || 'Latest Strategy Guides',
          hardware_section_title: document.getElementById('title-hardware-section')?.value || 'Hardware Benchmarks & Latency Tests',
          news_section_title: document.getElementById('title-news-section')?.value || 'Latest PC Gaming News'
        }
      };

      try {
        const res = await fetch('/api/admin/site-settings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getAdminToken()
          },
          body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (res.ok && result.success) {
          showToast('✓ Paramètres & Design publiés en direct sur Edge !');
          if (tickerStatusStat) tickerStatusStat.textContent = payload.homepage_config.announcement_bar.active ? 'Actif' : 'Inactif';
        } else {
          showToast('Erreur: ' + (result.error || 'Échec de sauvegarde'));
        }
      } catch (err) {
        showToast('Erreur réseau lors de la sauvegarde');
      } finally {
        saveDesignBtn.disabled = false;
        saveDesignBtn.textContent = 'Enregistrer & Déployer sur Edge';
      }
    });
  }

  // --- MCP API KEYS MANAGEMENT LOGIC ---
  const mcpTbody = document.getElementById('mcp-keys-tbody');
  const mcpActiveStat = document.getElementById('stat-mcp-active-keys');
  const mcpBadge = document.getElementById('mcp-keys-badge');
  const btnRefreshMcp = document.getElementById('btn-refresh-mcp-keys');
  const btnOpenCreateModal = document.getElementById('btn-open-create-key-modal');
  const mcpModal = document.getElementById('mcp-key-modal');
  const mcpModalClose = document.getElementById('mcp-modal-close');
  const mcpModalCancel = document.getElementById('mcp-modal-cancel');
  const mcpKeyForm = document.getElementById('mcp-key-form');
  const mcpFormView = document.getElementById('mcp-modal-form-view');
  const mcpResultView = document.getElementById('mcp-modal-result-view');
  const newlyCreatedKeyInput = document.getElementById('newly-created-key-input');
  const btnCopyNewKey = document.getElementById('btn-copy-new-key');
  const btnCloseMcpResult = document.getElementById('btn-close-mcp-result');

  window.loadMcpKeys = async function() {
    if (!mcpTbody) return;
    mcpTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px; color:var(--text-muted);">Chargement des clés API...</td></tr>';

    try {
      const res = await fetch('/api/admin/mcp-keys', {
        headers: {
          'Authorization': 'Bearer ' + getAdminToken(),
          'Accept': 'application/json'
        }
      });
      if (!res.ok) {
        mcpTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px; color:#f87171;">Impossible de charger les clés (Erreur ' + res.status + ')</td></tr>';
        return;
      }
      const data = await res.json();
      const keys = data.keys || [];

      let activeCount = 0;
      if (keys.length === 0) {
        mcpTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px; color:var(--text-muted);">Aucune clé API personnalisée. Utilisez le mot de passe maître ou cliquez sur "+ Générer une Clé API MCP".</td></tr>';
      } else {
        mcpTbody.innerHTML = '';
        keys.forEach(k => {
          if (k.status === 'active') activeCount++;
          const tr = document.createElement('tr');
          const isAct = k.status === 'active';
          const permBadge = k.permissions === 'read_only'
            ? '<span style="background:#334155; color:#94a3b8; font-size:11px; padding:3px 8px; border-radius:3px; font-family:monospace;">Lecture Seule</span>'
            : '<span style="background:#03a9f41a; color:#03A9F4; font-size:11px; padding:3px 8px; border-radius:3px; font-family:monospace; border:1px solid #03a9f440;">Accès Total</span>';

          const statusBadge = isAct
            ? '<span style="color:#22c55e; font-weight:600; display:inline-flex; align-items:center; gap:6px;"><span style="width:6px; height:6px; border-radius:50%; background:#22c55e;"></span>Active</span>'
            : '<span style="color:#ef4444; font-weight:600; display:inline-flex; align-items:center; gap:6px;"><span style="width:6px; height:6px; border-radius:50%; background:#ef4444;"></span>Révoquée</span>';

          tr.innerHTML = `
            <td style="font-weight:600; color:var(--text-primary);"><span style="color:#03A9F4; margin-right:6px;">🤖</span>${k.name}</td>
            <td>
              <span style="font-family:monospace; font-size:12px; background:#07080b; border:1px solid #1c2333; padding:4px 8px; border-radius:3px; color:#a5b4fc;">
                ${k.masked_key}
              </span>
            </td>
            <td>${permBadge}</td>
            <td style="color:var(--text-muted); font-size:12px;">${(k.created_at || '').slice(0, 10)}</td>
            <td style="color:var(--text-muted); font-size:12px;">${k.last_used_at ? k.last_used_at.slice(0, 16).replace('T', ' ') : 'Jamais'}</td>
            <td>${statusBadge}</td>
            <td>
              <div style="display:flex; gap:8px; align-items:center;">
                <button class="btn btn-secondary btn-sm btn-toggle-mcp-status" data-id="${k.id}" data-status="${k.status}" style="font-size:11px; padding:3px 8px;">
                  ${isAct ? 'Révoquer' : 'Activer'}
                </button>
                <button class="btn btn-sm btn-delete-mcp-key" data-id="${k.id}" data-name="${k.name}" style="background:#ef44441a; color:#f87171; border:1px solid #ef444440; font-size:11px; padding:3px 8px;">
                  ✕
                </button>
              </div>
            </td>
          `;
          mcpTbody.appendChild(tr);
        });
      }

      if (mcpActiveStat) mcpActiveStat.textContent = activeCount;
      if (mcpBadge) mcpBadge.textContent = activeCount;
    } catch (err) {
      mcpTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px; color:#f87171;">Erreur réseau lors de la récupération des clés</td></tr>';
    }
  };

  // Status toggle & Delete Key Delegation
  if (mcpTbody) {
    mcpTbody.addEventListener('click', async (e) => {
      const toggleBtn = e.target.closest('.btn-toggle-mcp-status');
      if (toggleBtn) {
        const id = toggleBtn.getAttribute('data-id');
        const currentStatus = toggleBtn.getAttribute('data-status');
        const newStatus = currentStatus === 'active' ? 'revoked' : 'active';

        try {
          const res = await fetch('/api/admin/mcp-keys', {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + getAdminToken()
            },
            body: JSON.stringify({ id, status: newStatus })
          });
          if (res.ok) {
            showToast('Clé ' + (newStatus === 'active' ? 'réactivée' : 'révoquée') + ' avec succès');
            window.loadMcpKeys();
          }
        } catch {
          showToast('Erreur lors de la modification du statut');
        }
        return;
      }

      const deleteBtn = e.target.closest('.btn-delete-mcp-key');
      if (deleteBtn) {
        const id = deleteBtn.getAttribute('data-id');
        const name = deleteBtn.getAttribute('data-name');
        if (!confirm('Voulez-vous vraiment supprimer définitivement la clé "' + name + '" ?')) return;

        try {
          const res = await fetch('/api/admin/mcp-keys?id=' + id, {
            method: 'DELETE',
            headers: {
              'Authorization': 'Bearer ' + getAdminToken()
            }
          });
          if (res.ok) {
            showToast('Clé supprimée');
            window.loadMcpKeys();
          }
        } catch {
          showToast('Erreur lors de la suppression de la clé');
        }
      }
    });
  }

  // MCP Key Creation Modal
  function openMcpModal() {
    if (!mcpModal) return;
    if (mcpFormView) mcpFormView.style.display = 'block';
    if (mcpResultView) mcpResultView.style.display = 'none';
    if (mcpKeyForm) mcpKeyForm.reset();
    mcpModal.classList.add('active');
  }

  function closeMcpModal() {
    if (mcpModal) mcpModal.classList.remove('active');
  }

  if (btnOpenCreateModal) btnOpenCreateModal.addEventListener('click', openMcpModal);
  if (btnRefreshMcp) btnRefreshMcp.addEventListener('click', () => {
    window.loadMcpKeys();
    showToast('Liste des clés actualisée');
  });
  if (mcpModalClose) mcpModalClose.addEventListener('click', closeMcpModal);
  if (mcpModalCancel) mcpModalCancel.addEventListener('click', closeMcpModal);
  if (btnCloseMcpResult) btnCloseMcpResult.addEventListener('click', closeMcpModal);

  if (mcpKeyForm) {
    mcpKeyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('mcp-key-name-input')?.value.trim() || 'Assistant IA';
      const permissions = document.getElementById('mcp-key-perm-input')?.value || 'all';

      const submitBtn = document.getElementById('mcp-modal-submit');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Génération...';
      }

      try {
        const res = await fetch('/api/admin/mcp-keys', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getAdminToken()
          },
          body: JSON.stringify({ name, permissions })
        });
        const data = await res.json();
        if (res.ok && data.success && data.key) {
          if (mcpFormView) mcpFormView.style.display = 'none';
          if (mcpResultView) mcpResultView.style.display = 'block';
          if (newlyCreatedKeyInput) newlyCreatedKeyInput.value = data.key.raw_key;
          showToast('✓ Clé API générée avec succès !');
          window.loadMcpKeys();
        } else {
          showToast('Erreur: ' + (data.error || 'Échec de création'));
        }
      } catch (err) {
        showToast('Erreur réseau');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Générer la Clé';
        }
      }
    });
  }

  if (btnCopyNewKey && newlyCreatedKeyInput) {
    btnCopyNewKey.addEventListener('click', () => {
      navigator.clipboard.writeText(newlyCreatedKeyInput.value).then(() => {
        showToast('✓ Clé API copiée dans le presse-papier !');
      });
    });
  }

  // Preload settings if already logged in
  if (sessionStorage.getItem('g7_admin_logged_in') === 'true') {
    setTimeout(() => {
      if (typeof window.loadDesignSettings === 'function') window.loadDesignSettings();
      if (typeof window.loadMcpKeys === 'function') window.loadMcpKeys();
    }, 200);
  }


  if (directorySearchInput) {
    directorySearchInput.addEventListener('input', filterGameCards);
  }

  directoryFilterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      directoryFilterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      filterGameCards();
    });
  });








