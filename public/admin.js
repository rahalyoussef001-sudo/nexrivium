/**
 * Nexrivium - Executive Admin Command HUD Runtime
 * Dedicated administrative interface logic.
 * Access is restricted via Cloudflare Zero Trust & Server-side Master Secret.
 */

// Safe localStorage JSON reader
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

function getAdminToken() {
  return sessionStorage.getItem('nx_admin_token') || '';
}

document.addEventListener('DOMContentLoaded', () => {
  // --- Admin State & Defaults ---
  const defaultOffers = [
    { id: 'neverness-to-everness', name: 'Neverness to Everness', category: 'rpg', platforms: 'Windows · Steam', rating: '★★★★★ 4.9', link: 'https://afb.nexrivium.com/5J0D/2J2B7/?source=nxrv', offerId: '20227', img: 'assets/nte_bg.png', video: 'https://g07.nexrivium.com/NTE/Vid/20227-nte_bgvideo_20260418.mp4', excerpt: 'Explore anomaly disruptions and lead street-racing crews inside Hesperia City, a giant supernatural neon metropolis in Hotta\'s next epic.', reviewText: 'Neverness to Everness (NTE) is Hotta Studio\'s highly anticipated supernatural open-world urban Action RPG.', reviewLink: 'articles/neverness-to-everness.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'ALL'] },
    { id: 'arknights-endfield', name: 'Arknights: Endfield', category: 'rpg', platforms: 'Windows PC', rating: '★★★★☆ 4.6', link: 'https://afb.nexrivium.com/5J0D/2J3C1/?source=nxrv', offerId: '20331', img: 'assets/endfield_bg.png', video: 'https://web-static.hg-cdn.com/upload/video/20260710/b37e139e9494bd716410c7fa8a7f39ca.mp4', excerpt: 'Manage complex production hubs and control real-time squad attacks across Talos-II in this sci-fi RPG expansion by Hypergryph.', reviewText: 'Arknights: Endfield is a futuristic real-time action-strategy RPG.', reviewLink: 'articles/arknights-endfield.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'JP', 'KR', 'ALL'] },
    { id: 'once-human', name: 'Once Human', category: 'survival', platforms: 'Windows · Steam', rating: '★★★★☆ 4.7', link: 'https://afb.nexrivium.com/5J0D/2J1A2/?source=nxrv', offerId: '20112', img: 'assets/once_human_bg.png', video: 'https://oh.fp.ps.easebar.com/file/6a4f4b0ef630f5f355c45829fJXzCWHE03', excerpt: 'Build bases, craft high-tier gear, and fight Stardust monsters in this post-apocalyptic open-world survival game by Starry Studio.', reviewText: 'Once Human is a multiplayer open-world survival game set in a strange, post-apocalyptic future.', reviewLink: 'articles/once-human.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'AU', 'ALL'] },
    { id: 'where-winds-meet', name: 'Where Winds Meet', category: 'rpg', platforms: 'Windows PC', rating: '★★★★☆ 4.5', link: 'https://afb.nexrivium.com/5J0D/2J1J9/?source=nxrv', offerId: '20109', img: 'assets/where_winds_meet_bg.png', video: '', excerpt: 'Forge your destiny in a dynastic Chinese setting. Customize martial arts styles, practice medicine, or construct custom bridges.', reviewText: 'Where Winds Meet is an epic open-world action-adventure RPG.', reviewLink: 'articles/where-winds-meet.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'ALL'] },
    { id: 'war-thunder', name: 'War Thunder', category: 'strategy', platforms: 'Windows · Mac', rating: '★★★★★ 4.9', link: 'https://afb.nexrivium.com/5J0D/2J2E9/?source=nxrv', offerId: '20259', img: 'assets/war_thunder_bg.png', video: '', excerpt: 'Command combined-arms military aircraft, tanks, and naval warships in intense realistic historical battlefields.', reviewText: 'War Thunder is the premier combat vehicle simulator on PC.', reviewLink: 'articles/war-thunder.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'ALL'] },
    { id: 'world-of-tanks-heat', name: 'World of Tanks HEAT', category: 'strategy', platforms: 'Windows PC', rating: '★★★★★ 4.8', link: 'https://afb.nexrivium.com/5J0D/2J2F0/?source=nxrv', offerId: '20260', img: 'assets/world_of_tanks_heat_bg.png', video: '', excerpt: 'Engage in high-octane armored tank combat across explosive tactical arenas in World of Tanks HEAT.', reviewText: 'World of Tanks HEAT delivers tactical 15v15 armored warfare.', reviewLink: 'articles/world-of-tanks-heat.html', featured: true, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'ALL'] },
    { id: 'world-of-sea-battle', name: 'World of Sea Battle', category: 'strategy', platforms: 'Windows PC', rating: '★★★★☆ 4.7', link: 'https://afb.nexrivium.com/5J0D/2J2D2/?source=nxrv', offerId: '20242', img: 'assets/world_of_sea_battle_bg.png', video: '', excerpt: 'Captain historic armed warships, engage in massive naval cannon battles, and rule the open ocean trade routes.', reviewText: 'World of Sea Battle is an open-ocean Age of Sail naval combat MMORPG.', reviewLink: 'articles/world-of-sea-battle.html', featured: false, geos: ['FR', 'US', 'DE', 'GB', 'ALL'] },
    { id: 'raid-shadow-legends', name: 'Raid: Shadow Legends', category: 'rpg', platforms: 'Windows PC', rating: '★★★★☆ 4.6', link: 'https://afb.nexrivium.com/5J0D/2J2D3/?source=nxrv', offerId: '20243', img: 'assets/raid_bg.png', video: '', excerpt: 'Command hundreds of collectible champions from 14 factions and conquer tactical turn-based dungeons in a rich dark fantasy RPG.', reviewText: 'Raid Shadow Legends features tactical turn-based champion combat.', reviewLink: 'articles/raid-shadow-legends.html', featured: false, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'ES', 'IT', 'ALL'] },
    { id: 'star-trek-fleet-command', name: 'Star Trek Fleet Command', category: 'strategy', platforms: 'Windows · Mac', rating: '★★★★☆ 4.4', link: 'https://afb.nexrivium.com/5J0D/2J2C7/?source=nxrv', offerId: '20237', img: 'assets/star_trek_bg.png', video: '', excerpt: 'Build space docks, command legendary ships, and lead massive galactic alliances to secure raw materials and deep space sectors.', reviewText: 'Star Trek Fleet Command is a space strategy MMO.', reviewLink: 'articles/star-trek-fleet-command.html', featured: false, geos: ['US', 'GB', 'CA', 'ALL'] },
    { id: 'rise-of-kingdoms', name: 'Rise of Kingdoms', category: 'strategy', platforms: 'Windows PC', rating: '★★★★☆ 4.3', link: 'https://afb.nexrivium.com/5J0D/2J2C5/?source=nxrv', offerId: '20235', img: 'assets/rise_of_kingdoms_bg.png', video: '', excerpt: 'Command historical nations and expand your dominion on a single, seamless, real-time strategy map with other players globally.', reviewText: 'Rise of Kingdoms delivers a massive real-time strategy experience on PC.', reviewLink: 'articles/rise-of-kingdoms.html', featured: false, geos: ['FR', 'US', 'DE', 'ALL'] },
    { id: 'tiles-survive', name: 'Tiles Survive', category: 'survival', platforms: 'Windows PC', rating: '★★★☆☆ 3.8', link: 'https://afb.nexrivium.com/5J0D/2J1A4/?source=nxrv', offerId: '20114', img: 'assets/tiles_survive_bg.png', video: '', excerpt: 'Navigate rapidly collapsing platform grids, balance core resource systems, and test your split-second reflexes in this Windows simulator.', reviewText: 'Tiles Survive is a grid-based post-apocalyptic survival strategy simulator.', reviewLink: 'articles/tiles-survive.html', featured: false, geos: ['FR', 'US', 'ALL'] },
    { id: 'enlisted', name: 'Enlisted', category: 'strategy', platforms: 'Windows PC', rating: '★★★★★ 4.8', link: 'https://afb.nexrivium.com/5J0D/2J2G8/?source=nxrv', offerId: '20258', img: 'assets/enlisted_bg.png', video: '', excerpt: 'Command squad soldiers across massive WWII battlefields in tactical combined-arms warfare.', reviewText: 'Enlisted is a free-to-play tactical combined-arms squad shooter.', reviewLink: 'articles/enlisted.html', featured: false, geos: ['FR', 'US', 'DE', 'GB', 'CA', 'ALL'] },
    { id: 'foundation-galactic-frontier', name: 'Foundation: Galactic Frontier', category: 'strategy', platforms: 'Windows PC', rating: '★★★★☆ 4.7', link: 'https://afb.nexrivium.com/5J0D/2J2E7/?source=nxrv', offerId: '20257', img: 'assets/foundation_bg.png', video: '', excerpt: 'Explore deep space frontiers, construct galactic outposts, and command armada fleets in high-stakes space strategy.', reviewText: 'Foundation Galactic Frontier is a deep space exploration strategy MMO.', reviewLink: 'articles/foundation-galactic-frontier.html', featured: false, geos: ['FR', 'US', 'DE', 'GB', 'JP', 'ALL'] },
    { id: 'infinity-kingdom', name: 'Infinity Kingdom', category: 'strategy', platforms: 'Windows PC', rating: '★★★★☆ 4.6', link: 'https://afb.nexrivium.com/5J0D/2J1A1/?source=nxrv', offerId: '20111', img: 'assets/infinity_kingdom_bg.png', video: '', excerpt: 'Build your citadel, recruit famous historical Immortals, and lead elemental dragons into epic territorial SLG wars.', reviewText: 'Infinity Kingdom is a fantasy SLG strategy game with dragons.', reviewLink: 'articles/infinity-kingdom.html', featured: false, geos: ['FR', 'US', 'DE', 'AT', 'ALL'] },
    { id: 'project-entropy', name: 'Project Entropy', category: 'strategy', platforms: 'Windows PC', rating: '★★★★★ 4.8', link: 'https://afb.nexrivium.com/5J0D/2J1A0/?source=nxrv', offerId: '20110', img: 'assets/project_entropy_bg.png', video: '', excerpt: 'Command interstellar mecha fleets, colonize alien planets, and battle across galatic warzones in sci-fi RTS.', reviewText: 'Project Entropy is an interstellar mecha RTS and space warfare RPG.', reviewLink: 'articles/project-entropy.html', featured: false, geos: ['FR', 'US', 'DE', 'GB', 'ALL'] },
    { id: 'ragnarok-online', name: 'Ragnarok Online: World Journey', category: 'rpg', platforms: 'Windows PC', rating: '★★★★★ 4.7', link: 'https://afb.nexrivium.com/5J0D/2J2E6/?source=nxrv', offerId: '20256', img: 'assets/ragnarok_bg.png', video: '', excerpt: 'Embark on an epic fantasy MMORPG journey across Midgard with classic class awakenings, guild dungeons, and boss hunts.', reviewText: 'Ragnarok Online World Journey revives the classic fantasy MMORPG experience.', reviewLink: 'articles/ragnarok-online.html', featured: false, geos: ['FR', 'US', 'DE', 'SE', 'ALL'] },
    { id: 'nikke-goddess-of-victory', name: 'Nikke: Goddess of Victory', category: 'rpg', platforms: 'Windows PC', rating: '★★★★☆ 4.6', link: 'https://afb.nexrivium.com/5J0D/2J2C6/?source=nxrv', offerId: '20236', img: 'assets/nikke_bg.png', video: '', excerpt: 'Recruit and command humanoid Nikke weapons in tactical third-person sci-fi squad shooter battles against Rapture invaders.', reviewText: 'Nikke: Goddess of Victory is a tactical sci-fi squad shooter RPG.', reviewLink: 'articles/nikke-goddess-of-victory.html', featured: false, geos: ['US', 'AU', 'NZ', 'ALL'] },
    { id: 'nte-steam', name: 'Neverness to Everness (Steam Edition)', category: 'rpg', platforms: 'Windows · Steam', rating: '★★★★★ 4.9', link: 'https://afb.nexrivium.com/5J0D/2J2D6/?source=nxrv', offerId: '20246', img: 'assets/nte_bg.png', video: 'https://g07.nexrivium.com/NTE/Vid/20227-nte_bgvideo_20260418.mp4', excerpt: 'Supernatural open-world urban Action RPG on Steam. Navigate anomalies and street drift across a neon metropolis.', reviewText: 'Neverness to Everness Steam Edition.', reviewLink: 'articles/neverness-to-everness.html', featured: false, geos: ['US', 'DE', 'JP', 'KR', 'GB', 'CA', 'ALL'] }
  ];

  const defaultBanner = { active: false, text: '', link: '', style: 'purple-pink' };
  const defaultPopup = { active: false, title: 'Limited Beta Invitation', text: 'Get direct developer official partner links for upcoming games on Nexrivium.', delay: 4, icon: '🔥', btnText: 'Claim Access', btnLink: 'https://afb.nexrivium.com/5J0D/2J2B7/?source=nxrv' };
  
  const defaultPermissions = [
    { username: 'Administrator', role: 'Admin', permissions: ['neverness-to-everness', 'arknights-endfield', 'once-human', 'where-winds-meet', 'raid-shadow-legends', 'star-trek-fleet-command', 'rise-of-kingdoms', 'tiles-survive'] },
    { username: 'Editor', role: 'Reviewer', permissions: ['neverness-to-everness', 'once-human'] }
  ];

  // Toast Notification Helper
  let toastTimeout;
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // --- ADMIN AUTHENTICATION OVERLAY ---
  const adminLayout = document.querySelector('.admin-layout');
  const loginOverlay = document.getElementById('admin-login-overlay');
  const loginForm = document.getElementById('admin-login-form');
  const passwordInput = document.getElementById('admin-password-input');
  const errorMsg = document.getElementById('login-error-msg');
  const lockBtn = document.getElementById('admin-lock-btn');

  const existingToken = sessionStorage.getItem('nx_admin_token');
  if (existingToken) {
    fetch('/api/admin/auth', {
      headers: { 'Authorization': 'Bearer ' + existingToken }
    }).then(res => {
      if (res.ok) {
        if (loginOverlay) loginOverlay.style.display = 'none';
        if (adminLayout) adminLayout.classList.remove('blurred');
        if (typeof window.loadDesignSettings === 'function') window.loadDesignSettings();
        if (typeof window.loadMcpKeys === 'function') window.loadMcpKeys();
        if (typeof window.loadTrackingData === 'function') window.loadTrackingData();
        if (typeof window.loadAnalyticsData === 'function') window.loadAnalyticsData();
      } else {
        sessionStorage.removeItem('nx_admin_logged_in');
        sessionStorage.removeItem('nx_admin_token');
        if (loginOverlay) {
          loginOverlay.style.display = 'flex';
          loginOverlay.classList.remove('fade-out');
        }
        if (adminLayout) adminLayout.classList.add('blurred');
      }
    }).catch(() => {
      if (loginOverlay) loginOverlay.style.display = 'flex';
      if (adminLayout) adminLayout.classList.add('blurred');
    });
  } else {
    if (adminLayout) adminLayout.classList.add('blurred');
    if (loginOverlay) loginOverlay.style.display = 'flex';
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inputPassword = passwordInput ? passwordInput.value : '';
      if (errorMsg) errorMsg.textContent = 'Verifying credentials...';

      try {
        const res = await fetch('/api/admin/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: inputPassword })
        });

        const data = await res.json();
        if (res.ok && data.success) {
          if (errorMsg) errorMsg.textContent = '';
          sessionStorage.setItem('nx_admin_logged_in', 'true');
          sessionStorage.setItem('nx_admin_token', data.token || inputPassword);

          if (loginOverlay) {
            loginOverlay.classList.add('fade-out');
            setTimeout(() => {
              loginOverlay.style.display = 'none';
            }, 400);
          }
          if (adminLayout) adminLayout.classList.remove('blurred');
          showToast('Console Unlocked Successfully');
          if (typeof window.loadDesignSettings === 'function') window.loadDesignSettings();
          if (typeof window.loadMcpKeys === 'function') window.loadMcpKeys();
          if (typeof window.loadTrackingData === 'function') window.loadTrackingData();
          if (typeof window.loadAnalyticsData === 'function') window.loadAnalyticsData();
        } else {
          if (errorMsg) errorMsg.textContent = data.error || 'Invalid administrator password!';
          if (passwordInput) {
            passwordInput.value = '';
            passwordInput.focus();
          }
        }
      } catch (err) {
        if (errorMsg) errorMsg.textContent = 'Network error during verification.';
      }
    });
  }

  if (lockBtn) {
    lockBtn.addEventListener('click', () => {
      sessionStorage.removeItem('nx_admin_logged_in');
      sessionStorage.removeItem('nx_admin_token');
      if (loginOverlay) {
        loginOverlay.style.display = 'flex';
        loginOverlay.classList.remove('fade-out');
      }
      if (adminLayout) adminLayout.classList.add('blurred');
      showToast('Console Locked');
    });
  }

  // --- TAB NAVIGATION ---
  const adminMenuBtns = document.querySelectorAll('.admin-menu-btn');
  const adminSections = document.querySelectorAll('.admin-section');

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
      } else if (tabName === 'analytics' && typeof window.loadAnalyticsData === 'function') {
        window.loadAnalyticsData();
      } else if (tabName === 'tracking' && typeof window.loadTrackingData === 'function') {
        window.loadTrackingData();
      } else if (tabName === 'banners' && typeof window.loadCampaignsData === 'function') {
        window.loadCampaignsData();
      } else if (tabName === 'overview' && typeof window.loadTrackingData === 'function') {
        window.loadTrackingData();
      }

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

  if (window.location.hash) {
    const initialTab = window.location.hash.replace('#', '');
    switchAdminTab(initialTab);
  }

  // --- REAL-TIME AFBOOSTER CONVERSION LOGS DISPLAY ---
  const logList = document.getElementById('conversion-logs');

  window.renderLiveConversionLogs = function(conversions) {
    if (!logList) return;
    if (!conversions || conversions.length === 0) {
      logList.innerHTML = '<div style="padding:16px; text-align:center; color:var(--text-muted); font-size:12px;">No conversions logged yet. Click "Sync Network" above to refresh.</div>';
      return;
    }
    logList.innerHTML = conversions.slice(0, 8).map(c => {
      const dt = new Date(c.created_at);
      const now = Date.now();
      const diffMs = Math.max(0, now - dt.getTime());
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);
      let timeStr = `${diffMins}m ago`;
      if (diffDays > 0) timeStr = `${diffDays}d ago`;
      else if (diffHours > 0) timeStr = `${diffHours}h ago`;
      else if (diffMins <= 0) timeStr = 'Just now';

      const game = c.offer_name || c.offer_id || 'Neverness to Everness';
      const country = c.country || 'JP';
      const payout = Number(c.payout || 0).toFixed(2);
      const curr = c.currency || 'USD';
      const tx = c.transaction_id || c.id;

      return `
        <div class="log-item">
          <div class="log-info">
            <h5>${escapeHtml(game)}</h5>
            <p>Geo: <strong style="color:#fff;">${escapeHtml(country)}</strong> · Postback #${escapeHtml(String(tx))} · <span style="color:var(--accent-emerald);">AFBooster Verified</span></p>
          </div>
          <div class="log-meta">
            <span class="log-price" style="color:var(--accent-emerald); font-weight:700;">+${payout} ${escapeHtml(curr)}</span>
            <span class="log-time">${escapeHtml(timeStr)}</span>
          </div>
        </div>
      `;
    }).join('');
  };

  // --- AFBOOSTER MCP REAL-TIME SYNC ENGINE ---
  const syncNetworkBtn = document.getElementById('sync-network-btn');
  const btnSyncAfbooster = document.getElementById('btn-sync-afbooster');
  const afboosterStatusDot = document.getElementById('afbooster-status-dot');
  const afboosterStatusText = document.getElementById('afbooster-status-text');
  const offersAfbDot = document.getElementById('offers-afb-dot');
  const offersAfbStatus = document.getElementById('offers-afb-status');
  const afboosterStatsPill = document.getElementById('afbooster-stats-pill');
  const filterOfferGeo = document.getElementById('filter-offer-geo');
  const filterOfferStatus = document.getElementById('filter-offer-status');

  async function syncAfboosterOffers(btnElement) {
    const btn = btnElement || btnSyncAfbooster || syncNetworkBtn;
    const originalHtml = btn ? btn.innerHTML : '';

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '⏳ Connecting & Syncing AFBooster MCP...';
    }
    if (afboosterStatusDot) {
      afboosterStatusDot.style.background = 'var(--accent-purple)';
      afboosterStatusDot.style.boxShadow = '0 0 10px var(--accent-purple)';
    }
    if (afboosterStatusText) afboosterStatusText.textContent = 'Synchronizing with AFBooster MCP...';
    if (offersAfbDot) {
      offersAfbDot.style.background = 'var(--accent-purple)';
      offersAfbDot.style.boxShadow = '0 0 10px var(--accent-purple)';
    }
    if (offersAfbStatus) offersAfbStatus.textContent = 'AFBooster MCP Sync in progress...';

    try {
      // 1. Sync Conversions to D1
      let syncResult = null;
      try {
        const sRes = await fetch('/api/admin/afbooster/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getAdminToken()
          }
        });
        if (sRes.ok) syncResult = await sRes.json();
      } catch (e) {
        console.warn('Conversions sync warning:', e);
      }

      // 2. Sync Gaming Offers
      const res = await fetch('/api/admin/afbooster/offers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + getAdminToken()
        },
        body: JSON.stringify({ action: 'sync' })
      });
      const data = await res.json();

      if (data.success && Array.isArray(data.offers)) {
        const currentList = safeGetJSON('Nexrivium_offers', defaultOffers);
        const currentMap = new Map(currentList.map(o => [String(o.offerId || o.id), o]));

        const enriched = data.offers.map(off => {
          const existing = currentMap.get(String(off.offerId || off.id));
          return {
            ...off,
            img: existing?.img || off.img || 'assets/nte_bg.webp',
            video: existing?.video || off.video || '',
            rating: existing?.rating || '★★★★★ 4.8',
            platforms: existing?.platforms || 'Windows PC',
            featured: existing?.featured || false
          };
        });

        localStorage.setItem('Nexrivium_offers', JSON.stringify(enriched));
        renderOffersTable();

        if (afboosterStatusDot) {
          afboosterStatusDot.style.background = 'var(--accent-emerald)';
          afboosterStatusDot.style.boxShadow = '0 0 8px var(--accent-emerald)';
        }
        if (afboosterStatusText) afboosterStatusText.textContent = 'AFBooster MCP Synced';
        if (offersAfbDot) {
          offersAfbDot.style.background = '#10b981';
          offersAfbDot.style.boxShadow = '0 0 8px #10b981';
        }
        if (offersAfbStatus) offersAfbStatus.textContent = 'AFBooster MCP Connected';

        if (typeof window.loadTrackingData === 'function') {
          await window.loadTrackingData();
        }
        if (typeof window.loadAnalyticsData === 'function') {
          await window.loadAnalyticsData();
        }
        const syncMsg = syncResult?.syncedCount !== undefined
          ? `✓ Synced: ${syncResult.syncedCount} new conversions, ${enriched.length} campaigns active.`
          : (data.message || `${enriched.length} campaigns synchronized successfully.`);
        showToast(syncMsg);
      } else {
        showToast(data.error || 'Error synchronizing with AFBooster MCP');
      }
    } catch (err) {
      console.error('AFBooster Sync failed:', err);
      showToast('Unable to connect to AFBooster MCP server');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
      }
    }
  }

  if (btnSyncAfbooster) btnSyncAfbooster.addEventListener('click', () => syncAfboosterOffers(btnSyncAfbooster));
  if (syncNetworkBtn) syncNetworkBtn.addEventListener('click', () => syncAfboosterOffers(syncNetworkBtn));
  if (filterOfferGeo) filterOfferGeo.addEventListener('change', () => renderOffersTable());
  if (filterOfferStatus) filterOfferStatus.addEventListener('change', () => renderOffersTable());

  async function initAfboosterOffers() {
    try {
      const res = await fetch('/api/admin/afbooster/offers', {
        headers: { 'Authorization': 'Bearer ' + getAdminToken() }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.offers) && data.offers.length > 0) {
          const currentList = safeGetJSON('Nexrivium_offers', defaultOffers);
          const currentMap = new Map(currentList.map(o => [String(o.offerId || o.id), o]));

          const enriched = data.offers.map(off => {
            const existing = currentMap.get(String(off.offerId || off.id));
            return {
              ...off,
              img: existing?.img || off.img || 'assets/nte_bg.webp',
              video: existing?.video || off.video || '',
              rating: existing?.rating || '★★★★★ 4.8',
              platforms: existing?.platforms || 'Windows PC',
              featured: existing?.featured || false
            };
          });

          localStorage.setItem('Nexrivium_offers', JSON.stringify(enriched));
          renderOffersTable();
        }
      }
    } catch (e) {
      console.warn('Initial AFBooster offers fetch error:', e);
    }
  }
  initAfboosterOffers();

  // --- OFFERS / CAMPAIGNS DATAGRID ---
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

    const selectedGeo = filterOfferGeo ? filterOfferGeo.value : 'ALL';
    const selectedStatus = filterOfferStatus ? filterOfferStatus.value : 'all';

    const statCampaigns = document.getElementById('stat-campaigns');
    if (statCampaigns) statCampaigns.textContent = offers.length;

    const activeCount = offers.filter(o => (o.status || 'active') === 'active').length;
    const pausedCount = offers.filter(o => o.status === 'paused').length;

    if (afboosterStatsPill) {
      afboosterStatsPill.innerHTML = `<strong>${activeCount}</strong> active · <strong style="color:${pausedCount > 0 ? '#ef4444' : 'inherit'}">${pausedCount}</strong> paused · (${offers.length} total)`;
    }

    let filtered = offers;
    if (selectedGeo !== 'ALL') {
      filtered = filtered.filter(o => {
        const geos = o.geos || o.geo || ['ALL'];
        return geos.includes(selectedGeo) || geos.includes('ALL');
      });
    }
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(o => (o.status || 'active') === selectedStatus);
    }

    if (filtered.length === 0) {
      offersTableBody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align:center; padding:30px; color:var(--text-muted);">
            No campaigns match the selected filters (GEO: ${escapeHtml(selectedGeo)}, Status: ${escapeHtml(selectedStatus)}).
          </td>
        </tr>
      `;
      return;
    }

    filtered.forEach(o => {
      const tr = document.createElement('tr');
      const imageUrl = nxAdminSecurity.safeUrl(o.img);
      const imgStyle = imageUrl ? escapeHtml(`background-image: url(${JSON.stringify(imageUrl)});`) : 'background: linear-gradient(135deg, var(--accent), var(--accent-purple));';
      const isPaused = o.status === 'paused';
      const trackingUrl = escapeHtml(nxAdminSecurity.safeUrl(o.trackingLink || o.link || 'https://afb.nexrivium.com/?source=nxrv'));

      let payoutDisplay = o.payoutFormatted;
      if (!payoutDisplay) {
        const sym = (o.currency === 'EUR') ? '€' : '$';
        payoutDisplay = `${sym}${Number(o.payout || 0).toFixed(2)} ${o.currency || 'USD'}`;
      }

      let payoutTooltip = `Base Payout: ${payoutDisplay}`;
      if (Array.isArray(o.payouts) && o.payouts.length > 0) {
        payoutTooltip += '\nCountry Grid: ' + o.payouts.map(p => `${p.countries.join('/')}: $${p.payout}`).join(' | ');
      }

      const geos = Array.isArray(o.geos) ? o.geos : (Array.isArray(o.geo) ? o.geo : ['ALL']);
      let geosHtml = '';
      const maxGeosToShow = 4;
      const visibleGeos = geos.slice(0, maxGeosToShow);
      visibleGeos.forEach(g => {
        geosHtml += `<span style="font-size:10.5px; background:rgba(0,240,255,0.1); border:1px solid rgba(0,240,255,0.25); color:var(--accent); padding:2px 5px; border-radius:4px; font-weight:700; margin-right:3px; display:inline-block; margin-bottom:2px;">${escapeHtml(g)}</span>`;
      });
      if (geos.length > maxGeosToShow) {
        geosHtml += `<span style="font-size:10px; color:var(--text-muted); cursor:help;" title="${escapeHtml(geos.join(', '))}">+${geos.length - maxGeosToShow}</span>`;
      }

      tr.innerHTML = `
        <td><div class="search-result-thumb" style="${imgStyle}"></div></td>
        <td>
          <div style="font-weight:700; color:var(--text-main); font-size:13px;">${escapeHtml(o.gameTitle || o.name)}</div>
          <small style="color:var(--text-muted); font-size:11px; display:block; max-width:220px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;" title="${escapeHtml(o.name)}">${escapeHtml(o.name)}</small>
        </td>
        <td>
          ${isPaused
            ? '<span style="background:rgba(239,68,68,0.15); color:#ef4444; border:1px solid rgba(239,68,68,0.35); padding:3px 7px; border-radius:4px; font-size:11px; font-weight:700; white-space:nowrap;">🔴 Paused</span>'
            : '<span style="background:rgba(16,185,129,0.15); color:#10b981; border:1px solid rgba(16,185,129,0.35); padding:3px 7px; border-radius:4px; font-size:11px; font-weight:700; white-space:nowrap;">🟢 Active</span>'
          }
        </td>
        <td>
          <span class="game-badge badge-rpg" style="position:static; font-size:10px;">${escapeHtml((o.conversionFlow || 'CPP').toUpperCase())}</span>
        </td>
        <td style="max-width:180px;">${geosHtml}</td>
        <td>
          <span style="font-weight:700; color:var(--accent, #f69a4a); font-size:13px; cursor:help;" title="${escapeHtml(payoutTooltip)}">${escapeHtml(payoutDisplay)}</span>
        </td>
        <td>
          <div style="display:flex; align-items:center; gap:5px;">
            <input type="text" readonly value="${trackingUrl}" style="background:rgba(0,0,0,0.35); border:1px solid rgba(255,255,255,0.1); color:var(--text-muted); padding:4px 7px; font-size:11px; border-radius:4px; width:135px; font-family:monospace; text-overflow:ellipsis;" />
            <button class="btn btn-secondary action-btn-sm copy-tracking-btn" data-url="${trackingUrl}" title="Copy Link" style="padding:4px 8px; font-size:11px;">📋</button>
            <a href="${trackingUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost action-btn-sm" title="Test Link" style="padding:4px 7px; font-size:11px;">🔗</a>
          </div>
        </td>
        <td style="font-family:monospace; font-weight:600; font-size:12px; color:var(--text-muted);">#${escapeHtml(o.offerId || o.id)}</td>
        <td>
          <div class="action-btn-group">
            <button class="action-btn edit-offer-btn" data-id="${escapeHtml(o.id)}">Edit</button>
            <button class="action-btn delete-offer-btn" data-id="${escapeHtml(o.id)}">Delete</button>
          </div>
        </td>
      `;
      offersTableBody.appendChild(tr);
    });

    // Copy tracking buttons
    offersTableBody.querySelectorAll('.copy-tracking-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const url = btn.dataset.url;
        navigator.clipboard.writeText(url).then(() => {
          showToast('✓ Tracking link copied to clipboard!');
        });
      });
    });

    // Edit & Delete
    offersTableBody.querySelectorAll('.edit-offer-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        openOfferModal(btn.dataset.id);
      });
    });

    offersTableBody.querySelectorAll('.delete-offer-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const offerId = btn.dataset.id;
        if (confirm('Are you sure you want to permanently delete this campaign?')) {
          let offersList = safeGetJSON('Nexrivium_offers', defaultOffers);
          offersList = offersList.filter(o => String(o.id) !== String(offerId));
          localStorage.setItem('Nexrivium_offers', JSON.stringify(offersList));
          showToast('✓ Campaign deleted');
          renderOffersTable();
        }
      });
    });
  }

  function openOfferModal(offerId = null) {
    if (!offerModal) return;
    if (offerForm) offerForm.reset();

    const modalTitle = document.getElementById('modal-title');
    const editIdInput = document.getElementById('offer-edit-id');

    if (offerId) {
      if (modalTitle) modalTitle.textContent = 'Edit Gaming Campaign';
      if (editIdInput) editIdInput.value = offerId;

      const offers = safeGetJSON('Nexrivium_offers', defaultOffers);
      const offer = offers.find(o => o.id === offerId);

      if (offer) {
        if (document.getElementById('offer-name')) document.getElementById('offer-name').value = offer.name;
        if (document.getElementById('offer-category')) document.getElementById('offer-category').value = offer.category;
        if (document.getElementById('offer-platforms')) document.getElementById('offer-platforms').value = offer.platforms;
        if (document.getElementById('offer-rating')) document.getElementById('offer-rating').value = offer.rating || '';
        if (document.getElementById('offer-link')) document.getElementById('offer-link').value = offer.link;
        if (document.getElementById('offer-id-num')) document.getElementById('offer-id-num').value = offer.offerId;
        if (document.getElementById('offer-image')) document.getElementById('offer-image').value = offer.img || '';
        if (document.getElementById('offer-excerpt')) document.getElementById('offer-excerpt').value = offer.excerpt;
        if (document.getElementById('offer-review-text')) document.getElementById('offer-review-text').value = offer.reviewText || '';
        if (document.getElementById('offer-geos')) document.getElementById('offer-geos').value = (offer.geos || ['ALL']).join(', ');
        if (document.getElementById('offer-featured')) document.getElementById('offer-featured').checked = offer.featured;
      }
    } else {
      if (modalTitle) modalTitle.textContent = 'Add New Gaming Campaign';
      if (editIdInput) editIdInput.value = '';
    }

    offerModal.classList.add('active');
  }

  function closeOfferModal() {
    if (offerModal) offerModal.classList.remove('active');
  }

  if (addOfferBtn) addOfferBtn.addEventListener('click', () => openOfferModal());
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
        const index = offersList.findIndex(o => o.id === editId);
        if (index !== -1) {
          offersList[index] = { ...offersList[index], name, category, platforms, rating, link, offerId: offerIdNum, img, excerpt, reviewText, featured };
          showToast(`✓ Campaign ${name} updated`);
        }
      } else {
        const id = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        if (offersList.some(o => o.id === id)) {
          alert('A campaign with this name already exists!');
          return;
        }

        offersList.push({ id, name, category, platforms, rating, link, offerId: offerIdNum, img, excerpt, reviewText, featured });
        showToast(`✓ New campaign ${name} added`);
      }

      localStorage.setItem('Nexrivium_offers', JSON.stringify(offersList));
      closeOfferModal();
      renderOffersTable();
      renderPermissionsPanel();
    });
  }

  renderOffersTable();

  // --- REVIEWER PERMISSIONS PANEL ---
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
        const disabled = userObj.role === 'Admin' ? 'disabled' : '';

        listCheckboxes += `
          <label class="permission-checkbox-label">
            <input type="checkbox" data-user="${escapeHtml(userObj.username)}" data-game-id="${escapeHtml(game.id)}" ${checked} ${disabled}>
            ${escapeHtml(game.name)}
          </label>
        `;
      });

      card.innerHTML = `
        <div class="reviewer-header">
          <div>
            <span class="reviewer-name">${escapeHtml(userObj.username)}</span>
            <p style="font-size:12px; color:var(--text-muted); margin-top:2px;">Role: ${escapeHtml(userObj.role)}</p>
          </div>
          <span class="reviewer-role">${escapeHtml(userObj.role)}</span>
        </div>
        <p style="font-size:12px; color:var(--text-muted); margin-bottom:12px; font-weight:600;">Campaign Access Permissions:</p>
        <div class="permissions-checkbox-list">
          ${listCheckboxes}
        </div>
      `;
      permissionsContainer.appendChild(card);
    });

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

  // --- BANNERS & POPUPS SETTINGS ---
  const bannerActiveToggle = document.getElementById('banner-active-toggle');
  const bannerActiveLabel = document.getElementById('banner-active-label');
  const bannerSettingsForm = document.getElementById('banner-settings-form');
  const popupActiveToggle = document.getElementById('popup-active-toggle');
  const popupActiveLabel = document.getElementById('popup-active-label');
  const popupSettingsForm = document.getElementById('popup-settings-form');

  function initBannersForms() {
    const bannerData = safeGetJSON('Nexrivium_banner', defaultBanner);
    const popupData = safeGetJSON('Nexrivium_popup', defaultPopup);

    if (bannerData && bannerActiveToggle) {
      bannerActiveToggle.checked = bannerData.active;
      if (bannerActiveLabel) bannerActiveLabel.textContent = bannerData.active ? 'Active' : 'Inactive';
      if (document.getElementById('banner-text')) document.getElementById('banner-text').value = bannerData.text || '';
      if (document.getElementById('banner-img')) document.getElementById('banner-img').value = bannerData.img || '';
      if (document.getElementById('banner-link')) document.getElementById('banner-link').value = bannerData.link || '';
      if (document.getElementById('banner-style')) document.getElementById('banner-style').value = bannerData.style || 'purple-pink';
    }

    if (popupData && popupActiveToggle) {
      popupActiveToggle.checked = popupData.active;
      if (popupActiveLabel) popupActiveLabel.textContent = popupData.active ? 'Active' : 'Inactive';
      if (document.getElementById('popup-title')) document.getElementById('popup-title').value = popupData.title || '';
      if (document.getElementById('popup-img')) document.getElementById('popup-img').value = popupData.img || 'assets/nte_bg.png';
      if (document.getElementById('popup-text')) document.getElementById('popup-text').value = popupData.text || '';
      if (document.getElementById('popup-delay')) document.getElementById('popup-delay').value = popupData.delay || 3;
      if (document.getElementById('popup-btn-text')) document.getElementById('popup-btn-text').value = popupData.btnText || '';
      if (document.getElementById('popup-btn-link')) document.getElementById('popup-btn-link').value = popupData.btnLink || '';
    }
  }

  if (bannerActiveToggle) {
    bannerActiveToggle.addEventListener('change', () => {
      if (bannerActiveLabel) bannerActiveLabel.textContent = bannerActiveToggle.checked ? 'Active' : 'Inactive';
      let bannerData = safeGetJSON('Nexrivium_banner', defaultBanner);
      bannerData.active = bannerActiveToggle.checked;
      localStorage.setItem('Nexrivium_banner', JSON.stringify(bannerData));
      showToast(`Bannière : ${bannerData.active ? 'Active' : 'Inactive'}`);
    });
  }

  if (bannerSettingsForm) {
    bannerSettingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = document.getElementById('banner-text').value;
      const img = document.getElementById('banner-img') ? document.getElementById('banner-img').value : '';
      const link = document.getElementById('banner-link').value;
      const style = document.getElementById('banner-style').value;
      const active = bannerActiveToggle ? bannerActiveToggle.checked : false;

      const bannerData = { active, text, img, link, style };
      localStorage.setItem('Nexrivium_banner', JSON.stringify(bannerData));
      showToast('✓ Banner settings saved');
    });
  }

  if (popupActiveToggle) {
    popupActiveToggle.addEventListener('change', () => {
      if (popupActiveLabel) popupActiveLabel.textContent = popupActiveToggle.checked ? 'Active' : 'Inactive';
      let popupData = safeGetJSON('Nexrivium_popup', defaultPopup);
      popupData.active = popupActiveToggle.checked;
      localStorage.setItem('Nexrivium_popup', JSON.stringify(popupData));
      showToast(`Pop-up: ${popupData.active ? 'Active' : 'Inactive'}`);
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
      const active = popupActiveToggle ? popupActiveToggle.checked : false;

      const popupData = { active, title, img, text, delay, btnText, btnLink };
      localStorage.setItem('Nexrivium_popup', JSON.stringify(popupData));
      showToast('✓ Pop-up settings saved');
    });
  }

  initBannersForms();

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
      playUrl: "https://afb.nexrivium.com/5J0D/2J2B7/?source=nxrv",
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
      playUrl: "https://afb.nexrivium.com/5J0D/2J1A2/?source=nxrv",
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
      playUrl: "https://afb.nexrivium.com/5J0D/2J1J9/?source=nxrv",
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
  }

  document.querySelectorAll('.theme-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = btn.getAttribute('data-color');
      updateColorUI(c);
      showToast('Accent color selected: ' + c);
    });
  });

  if (accentPicker) accentPicker.addEventListener('input', (e) => updateColorUI(e.target.value));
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
      card.style.background = 'var(--surface-1, #121216)';
      card.style.border = '1px solid var(--border, rgba(255, 255, 255, 0.08))';
      card.style.marginBottom = '16px';
      card.style.padding = '18px';

      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid var(--border, rgba(255, 255, 255, 0.08)); padding-bottom:8px;">
          <h4 style="color:var(--accent); font-family:monospace; margin:0; font-size:14px;">[SLIDE 0${idx + 1}] ${escapeHtml(slide.title.replace(/<[^>]*>/g, ''))}</h4>
          <span style="font-size:11px; background:rgba(246, 154, 74, 0.14); color:var(--accent); padding:3px 8px; border-radius:2px; font-family:monospace;">${escapeHtml(slide.genre || 'Action RPG')}</span>
        </div>

        <div class="form-control-row">
          <div class="form-group" style="flex:2;">
            <label>Titre de la Slide</label>
            <input type="text" class="form-control slide-field-title" data-idx="${idx}" value="${escapeHtml(slide.title || '')}">
          </div>
          <div class="form-group" style="flex:1;">
            <label>Genre / Catégorie</label>
            <input type="text" class="form-control slide-field-genre" data-idx="${idx}" value="${escapeHtml(slide.genre || '')}">
          </div>
        </div>

        <div class="form-group">
          <label>Accroche / Tagline</label>
          <input type="text" class="form-control slide-field-tagline" data-idx="${idx}" value="${escapeHtml(slide.tagline || '')}">
        </div>

        <div class="form-control-row">
          <div class="form-group">
            <label>URL Vidéo (MP4 Stream)</label>
            <input type="url" class="form-control slide-field-videourl" data-idx="${idx}" value="${escapeHtml(slide.videoUrl || '')}">
          </div>
          <div class="form-group">
            <label>URL Poster (WebP / PNG)</label>
            <input type="text" class="form-control slide-field-posterurl" data-idx="${idx}" value="${escapeHtml(slide.posterUrl || '')}">
          </div>
        </div>

        <div class="form-control-row">
          <div class="form-group">
            <label>Lien Bouton Jouer / Play CTA</label>
            <input type="url" class="form-control slide-field-playurl" data-idx="${idx}" value="${escapeHtml(slide.playUrl || '')}">
          </div>
          <div class="form-group">
            <label>Lien Bouton Review / Guide</label>
            <input type="text" class="form-control slide-field-reviewurl" data-idx="${idx}" value="${escapeHtml(slide.reviewUrl || '')}">
          </div>
        </div>

        <div class="form-control-row">
          <div class="form-group">
            <label>Texte de la Pillule / Beacon</label>
            <input type="text" class="form-control slide-field-pilltext" data-idx="${idx}" value="${escapeHtml(slide.pillText || '')}">
          </div>
          <div class="form-group">
            <label>Badge Statut (ex: Available Now)</label>
            <input type="text" class="form-control slide-field-badgetext" data-idx="${idx}" value="${escapeHtml(slide.badgeText || '')}">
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
        if (tickerToggle) tickerToggle.checked = !!hp.announcement_bar.active;
        if (tickerTextInput) tickerTextInput.value = hp.announcement_bar.text || '';
        if (tickerLinkInput) tickerLinkInput.value = hp.announcement_bar.link || '';
        if (tickerStatusStat) tickerStatusStat.textContent = hp.announcement_bar.active ? 'Actif' : 'Inactif';
      }

      if (Array.isArray(hp.hero_slides) && hp.hero_slides.length > 0) {
        currentHeroSlides = hp.hero_slides;
      }
      renderHeroSlidesForms();
    } catch (err) {
      console.warn('loadDesignSettings error:', err);
    }
  };

  renderHeroSlidesForms();

  if (saveDesignBtn) {
    saveDesignBtn.addEventListener('click', async () => {
      saveDesignBtn.disabled = true;
      saveDesignBtn.textContent = 'Déploiement en cours...';

      const updatedSlides = [...currentHeroSlides];
      const titleInputs = document.querySelectorAll('.slide-field-title');
      const genreInputs = document.querySelectorAll('.slide-field-genre');
      const taglineInputs = document.querySelectorAll('.slide-field-tagline');
      const videoInputs = document.querySelectorAll('.slide-field-videourl');
      const posterInputs = document.querySelectorAll('.slide-field-posterurl');
      const playInputs = document.querySelectorAll('.slide-field-playurl');
      const reviewInputs = document.querySelectorAll('.slide-field-reviewurl');
      const pillInputs = document.querySelectorAll('.slide-field-pilltext');
      const badgeInputs = document.querySelectorAll('.slide-field-badgetext');

      titleInputs.forEach(input => {
        const idx = parseInt(input.dataset.idx);
        if (updatedSlides[idx]) updatedSlides[idx].title = input.value;
      });
      genreInputs.forEach(input => {
        const idx = parseInt(input.dataset.idx);
        if (updatedSlides[idx]) updatedSlides[idx].genre = input.value;
      });
      taglineInputs.forEach(input => {
        const idx = parseInt(input.dataset.idx);
        if (updatedSlides[idx]) updatedSlides[idx].tagline = input.value;
      });
      videoInputs.forEach(input => {
        const idx = parseInt(input.dataset.idx);
        if (updatedSlides[idx]) updatedSlides[idx].videoUrl = input.value;
      });
      posterInputs.forEach(input => {
        const idx = parseInt(input.dataset.idx);
        if (updatedSlides[idx]) updatedSlides[idx].posterUrl = input.value;
      });
      playInputs.forEach(input => {
        const idx = parseInt(input.dataset.idx);
        if (updatedSlides[idx]) updatedSlides[idx].playUrl = input.value;
      });
      reviewInputs.forEach(input => {
        const idx = parseInt(input.dataset.idx);
        if (updatedSlides[idx]) updatedSlides[idx].reviewUrl = input.value;
      });
      pillInputs.forEach(input => {
        const idx = parseInt(input.dataset.idx);
        if (updatedSlides[idx]) updatedSlides[idx].pillText = input.value;
      });
      badgeInputs.forEach(input => {
        const idx = parseInt(input.dataset.idx);
        if (updatedSlides[idx]) updatedSlides[idx].badgeText = input.value;
      });

      const payload = {
        theme_settings: {
          accent_color: accentHexInput ? accentHexInput.value : '#f69a4a',
          theme_mode: themeModeSelect ? themeModeSelect.value : 'dark-default',
          custom_css: customCssEditor ? customCssEditor.value : ''
        },
        homepage_config: {
          announcement_bar: {
            active: tickerToggle ? tickerToggle.checked : false,
            text: tickerTextInput ? tickerTextInput.value : '',
            link: tickerLinkInput ? tickerLinkInput.value : '',
            glow: true
          },
          hero_slides: updatedSlides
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
          showToast('✓ Settings & Design deployed live to Edge!');
          if (tickerStatusStat) tickerStatusStat.textContent = payload.homepage_config.announcement_bar.active ? 'Active' : 'Inactive';
        } else {
          showToast('Error: ' + (result.error || 'Failed to save'));
        }
      } catch (err) {
        showToast('Network error while saving settings');
      } finally {
        saveDesignBtn.disabled = false;
        saveDesignBtn.textContent = 'Save & Deploy to Edge';
      }
    });
  }

  // --- MCP API KEYS MANAGEMENT ---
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
    mcpTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px; color:var(--text-muted);">Loading API keys...</td></tr>';

    try {
      const res = await fetch('/api/admin/mcp-keys', {
        headers: {
          'Authorization': 'Bearer ' + getAdminToken(),
          'Accept': 'application/json'
        }
      });
      if (!res.ok) {
        mcpTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px; color:#f87171;">Unable to load keys (Error ' + res.status + ')</td></tr>';
        return;
      }
      const data = await res.json();
      const keys = data.keys || [];

      let activeCount = 0;
      if (keys.length === 0) {
        mcpTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px; color:var(--text-muted);">No custom API keys configured. Click "+ Generate MCP API Key" to create one.</td></tr>';
      } else {
        mcpTbody.innerHTML = '';
        keys.forEach(k => {
          if (k.status === 'active') activeCount++;
          const tr = document.createElement('tr');
          const isAct = k.status === 'active';
          const permBadge = k.permissions === 'read_only'
            ? '<span class="badge badge-muted" style="font-size:11px;">Read Only</span>'
            : '<span class="badge badge-cyan" style="font-size:11px;">Full Access</span>';

          const statusBadge = isAct
            ? '<span class="badge badge-emerald" style="font-size:10px;">Active</span>'
            : '<span class="badge badge-red" style="font-size:10px;">Revoked</span>';

          tr.innerHTML = `
            <td style="font-weight:600; color:var(--text-primary);"><span style="color:var(--accent); margin-right:6px;">🤖</span>${escapeHtml(k.name)}</td>
            <td>
              <span style="font-family:'JetBrains Mono', monospace; font-size:12px; background:var(--bg, #09090b); border:1px solid var(--border, rgba(255, 255, 255, 0.08)); padding:4px 8px; border-radius:3px; color:#a5b4fc;">
                ${escapeHtml(k.masked_key)}
              </span>
            </td>
            <td>${permBadge}</td>
            <td style="color:var(--text-muted); font-size:12px;">${(k.created_at || '').slice(0, 10)}</td>
            <td style="color:var(--text-muted); font-size:12px;">${k.last_used_at ? k.last_used_at.slice(0, 16).replace('T', ' ') : 'Never'}</td>
            <td>${statusBadge}</td>
            <td>
              <div style="display:flex; gap:8px; align-items:center;">
                <button class="btn btn-secondary action-btn-sm btn-toggle-mcp-status" data-id="${k.id}" data-status="${k.status}" style="font-size:11px; padding:3px 8px;">
                  ${isAct ? 'Revoke' : 'Activate'}
                </button>
                <button class="btn btn-danger action-btn-sm btn-delete-mcp-key" data-id="${k.id}" data-name="${escapeHtml(k.name)}" style="font-size:11px; padding:3px 8px;">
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
      mcpTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:30px; color:#f87171;">Network error loading MCP keys</td></tr>';
    }
  };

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
            showToast('✓ Key ' + (newStatus === 'active' ? 'activated' : 'revoked') + ' successfully');
            window.loadMcpKeys();
          }
        } catch {
          showToast('Error updating key status');
        }
        return;
      }

      const deleteBtn = e.target.closest('.btn-delete-mcp-key');
      if (deleteBtn) {
        const id = deleteBtn.getAttribute('data-id');
        const name = deleteBtn.getAttribute('data-name');
        if (!confirm('Are you sure you want to permanently delete API key "' + name + '"?')) return;

        try {
          const res = await fetch('/api/admin/mcp-keys?id=' + id, {
            method: 'DELETE',
            headers: {
              'Authorization': 'Bearer ' + getAdminToken()
            }
          });
          if (res.ok) {
            showToast('✓ Key deleted');
            window.loadMcpKeys();
          }
        } catch {
          showToast('Error deleting key');
        }
      }
    });
  }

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
    showToast('✓ Key list refreshed');
  });
  if (mcpModalClose) mcpModalClose.addEventListener('click', closeMcpModal);
  if (mcpModalCancel) mcpModalCancel.addEventListener('click', closeMcpModal);
  if (btnCloseMcpResult) btnCloseMcpResult.addEventListener('click', closeMcpModal);

  if (mcpKeyForm) {
    mcpKeyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('mcp-key-name-input')?.value.trim() || 'AI Assistant';
      const permissions = document.getElementById('mcp-key-perm-input')?.value || 'all';

      const submitBtn = document.getElementById('mcp-modal-submit');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Generating...';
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
          showToast('✓ MCP API key generated successfully!');
          window.loadMcpKeys();
        } else {
          showToast('Error: ' + (data.error || 'Failed to create key'));
        }
      } catch (err) {
        showToast('Network error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Generate Key';
        }
      }
    });
  }

  if (btnCopyNewKey && newlyCreatedKeyInput) {
    btnCopyNewKey.addEventListener('click', () => {
      navigator.clipboard.writeText(newlyCreatedKeyInput.value).then(() => {
        showToast('✓ API key copied to clipboard!');
      });
    });
  }

  // ==========================================
  // TRACKING, GTM & S2S POSTBACK HUD CONTROLLER
  // ==========================================
  window._latestClickId = '';

  const gtmInput = document.getElementById('gtm-container-id-input');
  const ga4Input = document.getElementById('ga4-measurement-id-input');
  const btnSaveGtm = document.getElementById('btn-save-gtm-settings');
  const btnRefreshTracking = document.getElementById('btn-refresh-tracking');
  const btnCopyPostbackUrl = document.getElementById('btn-copy-postback-url');
  const postbackUrlInput = document.getElementById('afbooster-postback-url-input');

  const simForm = document.getElementById('postback-simulator-form');
  const simClickIdInput = document.getElementById('sim-click-id');
  const simPayoutInput = document.getElementById('sim-payout');
  const simStatusSelect = document.getElementById('sim-status');
  const simOfferInput = document.getElementById('sim-offer-id');
  const btnUseLatestClick = document.getElementById('btn-use-latest-click');
  const simResultSpan = document.getElementById('sim-postback-result');

  const trackingClicksTbody = document.getElementById('tracking-clicks-tbody');
  const trackingConvsTbody = document.getElementById('tracking-convs-tbody');
  const trackingLinksTbody = document.getElementById('tracking-links-tbody');

  const trackingStatClicks = document.getElementById('tracking-stat-clicks');
  const trackingStatClicks24h = document.getElementById('tracking-stat-clicks-24h');
  const trackingStatConvs = document.getElementById('tracking-stat-convs');
  const trackingStatConvs24h = document.getElementById('tracking-stat-convs-24h');
  const trackingStatRevenue = document.getElementById('tracking-stat-revenue');
  const trackingStatRevenue24h = document.getElementById('tracking-stat-revenue-24h');
  const trackingStatCr = document.getElementById('tracking-stat-cr');

  const trackingLinkModal = document.getElementById('tracking-link-modal');
  const btnOpenCreateLink = document.getElementById('btn-open-create-link');
  const btnAddTrackingLinkAction = document.getElementById('btn-add-tracking-link-action');
  const btnCloseLinkModal = document.getElementById('btn-close-link-modal');
  const btnCancelLinkModal = document.getElementById('btn-cancel-link-modal');
  const trackingLinkForm = document.getElementById('tracking-link-form');

  window.loadTrackingData = async function() {
    const token = getAdminToken();
    if (!token) return;

    try {
      // 1. Fetch Analytics & Click Streams
      const res = await fetch('/api/admin/analytics/clicks', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.ok) {
        const data = await res.json();
        const s = data.stats || {};

        if (trackingStatClicks) trackingStatClicks.textContent = (s.totalClicks || 0).toLocaleString();
        if (trackingStatClicks24h) trackingStatClicks24h.textContent = `${s.clicks24h || 0} clicks (last 24h)`;
        if (trackingStatConvs) trackingStatConvs.textContent = (s.totalConversions || 0).toLocaleString();
        if (trackingStatConvs24h) trackingStatConvs24h.textContent = `${s.conversions24h || 0} validated (24h)`;
        if (trackingStatRevenue) trackingStatRevenue.textContent = `$${(s.totalRevenue || 0).toFixed(2)}`;
        if (trackingStatRevenue24h) trackingStatRevenue24h.textContent = `+$${(s.revenue24h || 0).toFixed(2)} recorded today`;
        if (trackingStatCr) trackingStatCr.textContent = `${(s.crPercent || 0).toFixed(2)}%`;

        // Update Overview stat cards
        const ovClicks = document.getElementById('stat-clicks');
        if (ovClicks) ovClicks.innerHTML = `${(s.totalClicks || 0).toLocaleString()} <span>+${s.clicks24h || 0} 24h</span>`;
        const ovRev = document.getElementById('stat-earnings');
        if (ovRev) ovRev.innerHTML = `$${(s.totalRevenue || 0).toFixed(2)} <span>+$${(s.revenue24h || 0).toFixed(2)}</span>`;
        const ovCr = document.getElementById('stat-conversion');
        if (ovCr) ovCr.textContent = `${(s.crPercent || 0).toFixed(2)}%`;
        const ovCamp = document.getElementById('stat-campaigns');
        if (ovCamp) {
          const offs = safeGetJSON('Nexrivium_offers', defaultOffers);
          ovCamp.textContent = offs?.length || 8;
        }
        if (afboosterStatusText) {
          afboosterStatusText.innerHTML = `Live Network: <strong style="color:var(--accent-emerald);">${s.totalConversions || 0} convs</strong> ($${(s.totalRevenue || 0).toFixed(2)})`;
        }
        if (typeof window.renderLiveConversionLogs === 'function') {
          window.renderLiveConversionLogs(data.recentConversions);
        }

        // Render Recent Clicks Table
        if (trackingClicksTbody) {
          const clicks = data.recentClicks || [];
          if (clicks.length > 0) {
            window._latestClickId = clicks[0].click_id || '';
            trackingClicksTbody.innerHTML = clicks.map(c => {
              const dt = new Date(c.created_at);
              const timeStr = dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' ' + dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              const isConv = c.converted === 1 || c.converted === true;
              return `
                <tr>
                  <td style="font-family:var(--font-mono, monospace); font-size:11px; color:var(--text-muted);">${timeStr}</td>
                  <td><span class="badge badge-cyan" style="font-size:11px;">/${escapeHtml(c.link_slug)}/play</span></td>
                  <td><span style="font-weight:700; color:#fff;">${escapeHtml(c.country || 'XX')}</span></td>
                  <td style="color:var(--text-muted); font-size:11px;">${escapeHtml(c.placement || 'direct')}</td>
                  <td>${isConv ? '<span class="badge badge-emerald" style="font-size:10px;">✓ Converted</span>' : '<span class="badge badge-muted" style="font-size:10px;">Click</span>'}</td>
                </tr>
              `;
            }).join('');
          } else {
            trackingClicksTbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:20px;">No outbound clicks recorded yet. Test by opening <a href="/nte/play" target="_blank" style="color:var(--accent);">/nte/play</a>!</td></tr>';
          }
        }

        // Render Recent Conversions Table
        if (trackingConvsTbody) {
          const convs = data.recentConversions || [];
          if (convs.length > 0) {
            trackingConvsTbody.innerHTML = convs.map(c => {
              const dt = new Date(c.created_at);
              const timeStr = dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' ' + dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              const shortClickId = (c.click_id || '').slice(0, 14) + '...';
              return `
                <tr>
                  <td style="font-family:var(--font-mono, monospace); font-size:11px; color:var(--text-muted);">${timeStr}</td>
                  <td style="font-family:var(--font-mono, monospace); font-size:11px;" title="${escapeHtml(c.click_id)}">${escapeHtml(shortClickId)}</td>
                  <td><strong style="color:#fff;" title="${escapeHtml(c.offer_id || '')}">${escapeHtml(c.offer_name || c.offer_id || 'nte')}</strong></td>
                  <td><span style="color:var(--accent-emerald); font-weight:700;">+$${Number(c.payout || 0).toFixed(2)} ${escapeHtml(c.currency || 'USD')}</span></td>
                  <td><span class="badge ${c.status === 'approved' || c.status === 'approve' ? 'badge-emerald' : (c.status === 'pending' ? 'badge-amber' : 'badge-red')}" style="font-size:10px;">${escapeHtml(c.status || 'approved')}</span></td>
                </tr>
              `;
            }).join('');
          } else {
            trackingConvsTbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:20px;">No conversions recorded yet. Use the S2S postback simulator above to test!</td></tr>';
          }
        }
      }

      // 2. Fetch Tracking Links
      const linksRes = await fetch('/api/admin/links', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (linksRes.ok) {
        const linksData = await linksRes.json();
        const links = linksData.links || [];

        if (trackingLinksTbody) {
          if (links.length > 0) {
            trackingLinksTbody.innerHTML = links.map(l => {
              const fullGoUrl = `https://nexrivium.com/${l.slug}/play`;
              const isActive = l.active === 1 || l.active === true;
              return `
                <tr>
                  <td>
                    <div style="display:flex; align-items:center; gap:6px;">
                      <a href="/${escapeHtml(l.slug)}/play" target="_blank" style="color:var(--accent); font-family:var(--font-mono, monospace); font-size:12px; font-weight:700;">/${escapeHtml(l.slug)}/play ↗</a>
                      <button class="btn-copy-go-link" data-url="${escapeHtml(fullGoUrl)}" title="Copy Link" style="background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:12px;">📋</button>
                    </div>
                  </td>
                  <td><strong style="color:#fff;">${escapeHtml(l.title)}</strong></td>
                  <td style="max-width:220px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-family:var(--font-mono, monospace); font-size:11px; color:var(--text-muted);" title="${escapeHtml(l.destination_url)}">${escapeHtml(l.destination_url)}</td>
                  <td><span style="font-weight:700; color:#fff;">${(l.clicks_count || 0).toLocaleString()}</span></td>
                  <td><span style="font-weight:700; color:var(--accent-emerald);">${(l.conversions_count || 0).toLocaleString()}</span></td>
                  <td><span class="badge ${isActive ? 'badge-cyan' : 'badge-muted'}">${isActive ? 'Active' : 'Paused'}</span></td>
                  <td>
                    <div style="display:flex; gap:6px;">
                      <button class="btn btn-secondary action-btn-sm btn-copy-go-link" data-url="${escapeHtml(fullGoUrl)}">Copy</button>
                      <button class="btn btn-danger action-btn-sm btn-delete-tracking-link" data-id="${l.id}" data-slug="${escapeHtml(l.slug)}">✕</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('');
          } else {
            trackingLinksTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:20px;">No tracking links created. Click "+ Create Link" to start!</td></tr>';
          }
        }
      }

      // 3. Fetch Settings for GTM container ID
      const settingsRes = await fetch('/api/admin/site-settings', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (settingsRes.ok) {
        const setts = await settingsRes.json();
        const an = setts.settings?.analytics_settings || {};
        if (gtmInput && an.gtm_id) gtmInput.value = an.gtm_id;
        if (ga4Input && an.ga4_id) ga4Input.value = an.ga4_id;
      }
    } catch (e) {
      console.warn('Error loading tracking data:', e);
    }
  };

  // Save GTM Settings
  if (btnSaveGtm) {
    btnSaveGtm.addEventListener('click', async () => {
      const gtmVal = gtmInput ? gtmInput.value.trim() : '';
      const ga4Val = ga4Input ? ga4Input.value.trim() : '';

      btnSaveGtm.disabled = true;
      btnSaveGtm.textContent = 'Saving...';

      try {
        const res = await fetch('/api/admin/site-settings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getAdminToken()
          },
          body: JSON.stringify({
            analytics_settings: {
              gtm_id: gtmVal,
              ga4_id: ga4Val,
              updated_at: new Date().toISOString()
            }
          })
        });

        if (res.ok) {
          showToast('✓ GTM telemetry saved and deployed live on edge!');
          const badge = document.getElementById('gtm-active-badge');
          if (badge) badge.textContent = gtmVal ? 'Active: ' + gtmVal : 'Not Configured';
        } else {
          showToast('Error saving GTM settings');
        }
      } catch {
        showToast('Network error');
      } finally {
        btnSaveGtm.disabled = false;
        btnSaveGtm.textContent = 'Save GTM Settings';
      }
    });
  }

  // Copy Postback URL
  if (btnCopyPostbackUrl && postbackUrlInput) {
    btnCopyPostbackUrl.addEventListener('click', () => {
      navigator.clipboard.writeText(postbackUrlInput.value).then(() => {
        showToast('✓ S2S Postback webhook URL copied to clipboard!');
      });
    });
  }

  // Simulator Use Latest Click
  if (btnUseLatestClick && simClickIdInput) {
    btnUseLatestClick.addEventListener('click', () => {
      if (window._latestClickId) {
        simClickIdInput.value = window._latestClickId;
        showToast('✓ Latest Click ID inserted');
      } else {
        showToast('No recent clicks found. Open a game /play link first!');
      }
    });
  }

  // Fire Simulator S2S Postback
  if (simForm) {
    simForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const clickId = simClickIdInput?.value.trim() || '';
      const payout = simPayoutInput?.value.trim() || '2.50';
      const status = simStatusSelect?.value || 'approved';
      const offerId = simOfferInput?.value.trim() || 'nte';

      if (!clickId) {
        showToast('Please enter a Click ID');
        return;
      }

      const fireBtn = document.getElementById('btn-fire-sim-postback');
      if (fireBtn) {
        fireBtn.disabled = true;
        fireBtn.textContent = 'Firing...';
      }
      if (simResultSpan) simResultSpan.textContent = '';

      try {
        const testUrl = `/api/postback/afbooster?click_id=${encodeURIComponent(clickId)}&payout=${encodeURIComponent(payout)}&status=${encodeURIComponent(status)}&offer_id=${encodeURIComponent(offerId)}&tx_id=test_${Date.now()}`;
        const res = await fetch(testUrl, {
          headers: { 'Authorization': 'Bearer ' + getAdminToken() }
        });
        const data = await res.json();

        if (res.ok && data.success) {
          if (simResultSpan) simResultSpan.textContent = `✓ Validated (+$${data.payout})`;
          showToast(`✓ S2S Postback verified: +$${data.payout} USD!`);
          window.loadTrackingData();
        } else {
          if (simResultSpan) {
            simResultSpan.style.color = '#ef4444';
            simResultSpan.textContent = '✕ ' + (data.error || 'Error');
          }
          showToast('Postback error: ' + (data.error || 'Failed'));
        }
      } catch {
        showToast('Network error');
      } finally {
        if (fireBtn) {
          fireBtn.disabled = false;
          fireBtn.textContent = '🚀 Fire Test Postback';
        }
      }
    });
  }

  // Tracking Links Modal Handlers
  function openLinkModal() {
    if (!trackingLinkModal) return;
    if (trackingLinkForm) trackingLinkForm.reset();
    trackingLinkModal.classList.add('active');
  }

  function closeLinkModal() {
    if (trackingLinkModal) trackingLinkModal.classList.remove('active');
  }

  if (btnOpenCreateLink) btnOpenCreateLink.addEventListener('click', openLinkModal);
  if (btnAddTrackingLinkAction) btnAddTrackingLinkAction.addEventListener('click', openLinkModal);
  if (btnCloseLinkModal) btnCloseLinkModal.addEventListener('click', closeLinkModal);
  if (btnCancelLinkModal) btnCancelLinkModal.addEventListener('click', closeLinkModal);
  if (btnRefreshTracking) btnRefreshTracking.addEventListener('click', () => {
    window.loadTrackingData();
    showToast('✓ Tracking telemetry refreshed');
  });

  if (trackingLinkForm) {
    trackingLinkForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const slug = document.getElementById('link-form-slug')?.value.trim() || '';
      const title = document.getElementById('link-form-title')?.value.trim() || '';
      const destinationUrl = document.getElementById('link-form-destination')?.value.trim() || '';
      const active = document.getElementById('link-form-active')?.checked !== false;

      const subBtn = document.getElementById('btn-submit-link');
      if (subBtn) {
        subBtn.disabled = true;
        subBtn.textContent = 'Saving...';
      }

      try {
        const res = await fetch('/api/admin/links', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getAdminToken()
          },
          body: JSON.stringify({ slug, title, destinationUrl, active })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          showToast(`✓ Route /${slug}/play deployed & active on edge!`);
          closeLinkModal();
          window.loadTrackingData();
        } else {
          showToast('Error: ' + (data.error || 'Failed'));
        }
      } catch {
        showToast('Network error');
      } finally {
        if (subBtn) {
          subBtn.disabled = false;
          subBtn.textContent = 'Save Tracking Link';
        }
      }
    });
  }

  // Delegation for Copy & Delete Link buttons
  document.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('.btn-copy-go-link');
    if (copyBtn) {
      const url = copyBtn.getAttribute('data-url');
      if (url) {
        navigator.clipboard.writeText(url).then(() => {
          showToast('✓ Link copied to clipboard: ' + url);
        });
      }
      return;
    }

    const delBtn = e.target.closest('.btn-delete-tracking-link');
    if (delBtn) {
      const id = delBtn.getAttribute('data-id');
      const slug = delBtn.getAttribute('data-slug');
      if (!confirm(`Are you sure you want to permanently delete redirect route /${slug}/play?`)) return;

      try {
        const res = await fetch(`/api/admin/links?id=${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + getAdminToken() }
        });
        if (res.ok) {
          showToast('✓ Tracking link deleted');
          window.loadTrackingData();
        }
      } catch {
        showToast('Error deleting tracking link');
      }
    }
  });


  // ==========================================
  // TARGETED SPONSORED CAMPAIGNS CONTROLLER
  // ==========================================
  const campaignModal = document.getElementById('campaign-modal');
  const btnOpenCampaignModal = document.getElementById('btn-open-campaign-modal');
  const btnCloseCampaignModal = document.getElementById('btn-close-campaign-modal');
  const btnCancelCampaignModal = document.getElementById('btn-cancel-campaign-modal');
  const btnRefreshCampaigns = document.getElementById('btn-refresh-campaigns');
  const campaignForm = document.getElementById('campaign-form');
  const campaignsTableBody = document.getElementById('campaigns-table-body');
  const campaignsCountPill = document.getElementById('campaigns-count-pill');
  const filterCampaignType = document.getElementById('filter-campaign-type');
  const filterCampaignTarget = document.getElementById('filter-campaign-target');
  const filterCampaignStatus = document.getElementById('filter-campaign-status');

  const btnTestPopupPreview = document.getElementById('btn-test-popup-preview');
  const simPopupModal = document.getElementById('simulation-popup-modal');
  const btnCloseSimPopup = document.getElementById('btn-close-sim-popup');
  const btnDismissSimPopup = document.getElementById('btn-dismiss-sim-popup');

  const campaignTargetSelect = document.getElementById('campaign-form-target');
  const targetCategoryWrap = document.getElementById('target-category-wrap');
  const targetSlugsWrap = document.getElementById('target-slugs-wrap');
  const campaignSlugSelect = document.getElementById('campaign-form-slug');

  // Toggle conditional targeting fields
  if (campaignTargetSelect) {
    campaignTargetSelect.addEventListener('change', () => {
      const val = campaignTargetSelect.value;
      if (targetCategoryWrap) targetCategoryWrap.style.display = val === 'category_only' ? 'block' : 'none';
      if (targetSlugsWrap) targetSlugsWrap.style.display = val === 'specific_articles' ? 'block' : 'none';
    });
  }

  function openCampaignModal(campaignToEdit = null) {
    if (!campaignModal || !campaignForm) return;
    campaignForm.reset();

    if (campaignToEdit) {
      document.getElementById('campaign-modal-title').textContent = 'Edit Sponsored Campaign';
      document.getElementById('campaign-form-id').value = campaignToEdit.id || '';
      document.getElementById('campaign-form-name').value = campaignToEdit.name || '';
      document.getElementById('campaign-form-type').value = campaignToEdit.type || 'banner_leaderboard';
      document.getElementById('campaign-form-slug').value = campaignToEdit.tracking_slug || 'nte';
      document.getElementById('campaign-form-target').value = campaignToEdit.target_placement || 'all_site';
      document.getElementById('campaign-form-category').value = campaignToEdit.target_category || 'guides';
      document.getElementById('campaign-form-slugs').value = Array.isArray(campaignToEdit.target_slugs) ? campaignToEdit.target_slugs.join(', ') : '';
      document.getElementById('campaign-form-title').value = campaignToEdit.title || '';
      document.getElementById('campaign-form-badge').value = campaignToEdit.badge || 'SPONSORED PARTNER';
      document.getElementById('campaign-form-description').value = campaignToEdit.description || '';
      document.getElementById('campaign-form-image').value = campaignToEdit.image_url || '';
      document.getElementById('campaign-form-cta').value = campaignToEdit.cta_text || 'PLAY FREE NOW ↗';
      document.getElementById('campaign-form-active').checked = campaignToEdit.active !== false;

      // Trigger change for conditional wraps
      if (campaignTargetSelect) campaignTargetSelect.dispatchEvent(new Event('change'));
    } else {
      document.getElementById('campaign-modal-title').textContent = 'Configure Sponsored Campaign';
      document.getElementById('campaign-form-id').value = '';
      if (campaignTargetSelect) campaignTargetSelect.dispatchEvent(new Event('change'));
    }

    campaignModal.classList.add('active');
  }

  function closeCampaignModal() {
    if (campaignModal) campaignModal.classList.remove('active');
  }

  if (btnOpenCampaignModal) btnOpenCampaignModal.addEventListener('click', () => openCampaignModal(null));
  if (btnCloseCampaignModal) btnCloseCampaignModal.addEventListener('click', closeCampaignModal);
  if (btnCancelCampaignModal) btnCancelCampaignModal.addEventListener('click', closeCampaignModal);
  if (btnRefreshCampaigns) btnRefreshCampaigns.addEventListener('click', () => {
    window.loadCampaignsData();
    showToast('✓ Sponsored campaigns refreshed');
  });

  // Client Simulation Popup handlers
  function closeSimPopup() {
    if (simPopupModal) simPopupModal.classList.remove('active');
  }

  if (btnCloseSimPopup) btnCloseSimPopup.addEventListener('click', closeSimPopup);
  if (btnDismissSimPopup) btnDismissSimPopup.addEventListener('click', closeSimPopup);
  if (simPopupModal) {
    simPopupModal.addEventListener('click', (e) => {
      if (e.target === simPopupModal) closeSimPopup();
    });
  }

  if (btnTestPopupPreview) {
    btnTestPopupPreview.addEventListener('click', () => {
      const activePop = (window._currentCampaigns || []).find(c => c.active && (c.type === 'popup_interstitial' || c.type === 'popup')) || (window._currentCampaigns || [])[0];
      if (activePop) {
        const titleEl = document.getElementById('sim-pop-title');
        const descEl = document.getElementById('sim-pop-desc');
        const btnEl = document.getElementById('sim-pop-btn');
        if (titleEl) titleEl.textContent = activePop.title || activePop.name || 'Neverness to Everness';
        if (descEl) descEl.textContent = activePop.description || 'Download the official PC client now and claim exclusive pre-registration rewards.';
        if (btnEl) {
          btnEl.textContent = activePop.cta_text || 'PLAY FREE NOW ↗';
          btnEl.href = `/${activePop.tracking_slug || 'nte'}/play?placement=sim_popup`;
        }
      }
      if (simPopupModal) simPopupModal.classList.add('active');
    });
  }

  window._currentCampaigns = [];

  function updateLivePreviews(campaigns) {
    const activeLeaderboard = campaigns.find(c => c.active && (c.type === 'banner_leaderboard' || c.type === 'all'));
    const leaderboardBox = document.getElementById('preview-leaderboard-box');
    if (leaderboardBox && activeLeaderboard) {
      leaderboardBox.innerHTML = `
        <div>
          <span style="font-size:9px; font-family:'JetBrains Mono', monospace; color:var(--accent); font-weight:700;">[ ${escapeHtml(activeLeaderboard.badge || 'SPONSORED PARTNER')} ]</span>
          <h4 style="font-size:13px; color:#fff; margin:2px 0 0 0; font-weight:700;">${escapeHtml(activeLeaderboard.title || activeLeaderboard.name)}</h4>
          <p style="font-size:11px; color:#94a3b8; margin:0;">${escapeHtml(activeLeaderboard.description || 'Official Launch')}</p>
        </div>
        <span style="background:#15191e; color:#ffffff; border:1px solid #bdc4ce; font-size:10px; font-family:'Plus Jakarta Sans', sans-serif; font-weight:700; padding:6px 12px; border-radius:3px; white-space:nowrap;">${escapeHtml(activeLeaderboard.cta_text || 'PLAY FREE ↗')}</span>
      `;
    }

    const activeSidebar = campaigns.find(c => c.active && c.type === 'banner_sidebar');
    const sidebarBox = document.getElementById('preview-sidebar-box');
    if (sidebarBox && activeSidebar) {
      sidebarBox.innerHTML = `
        <span style="font-size:9px; font-family:'JetBrains Mono', monospace; color:var(--accent); font-weight:700;">[ ${escapeHtml(activeSidebar.badge || 'RECOMMENDED GAME')} ]</span>
        <h4 style="font-size:14px; color:#fff; margin:6px 0; font-weight:700;">${escapeHtml(activeSidebar.title || activeSidebar.name)}</h4>
        <p style="font-size:11.5px; color:#94a3b8; margin-bottom:10px;">${escapeHtml(activeSidebar.description || 'Featured Game')}</p>
        <span style="display:inline-block; background:#10b981; color:#022c22; font-size:10px; font-family:'Plus Jakarta Sans', sans-serif; font-weight:700; padding:6px 14px; border-radius:3px;">${escapeHtml(activeSidebar.cta_text || 'DOWNLOAD ↗')}</span>
      `;
    }
  }

  function renderCampaigns() {
    if (!campaignsTableBody) return;
    const all = window._currentCampaigns || [];
    const typeFilter = filterCampaignType ? filterCampaignType.value : 'all';
    const targetFilter = filterCampaignTarget ? filterCampaignTarget.value : 'all';
    const statusFilter = filterCampaignStatus ? filterCampaignStatus.value : 'all';

    const filtered = all.filter(c => {
      if (typeFilter !== 'all') {
        if (typeFilter === 'popup_interstitial' && c.type !== 'popup_interstitial' && c.type !== 'popup') return false;
        if (typeFilter !== 'popup_interstitial' && c.type !== typeFilter && c.type !== 'all') return false;
      }
      if (targetFilter !== 'all' && c.target_placement !== targetFilter) return false;
      if (statusFilter === 'active' && c.active === false) return false;
      if (statusFilter === 'paused' && c.active !== false) return false;
      return true;
    });

    if (campaignsCountPill) {
      campaignsCountPill.textContent = `${filtered.length} of ${all.length} campaigns configured`;
    }

    if (filtered.length === 0) {
      campaignsTableBody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align:center; padding:36px 20px; color:var(--text-muted);">
            <div style="font-size:13px; margin-bottom:8px;">No sponsored campaigns match the selected filters.</div>
            <button type="button" class="btn btn-cyan btn-sm" onclick="document.getElementById('btn-open-campaign-modal').click()">+ Create New Campaign</button>
          </td>
        </tr>
      `;
      return;
    }

    campaignsTableBody.innerHTML = filtered.map(c => {
      const isPop = c.type === 'popup_interstitial' || c.type === 'popup';
      let formatBadge = '<span class="badge badge-cyan" style="font-size:10px;">Leaderboard (728×90)</span>';
      if (c.type === 'banner_sidebar') formatBadge = '<span class="badge badge-emerald" style="font-size:10px;">Sidebar (300×250)</span>';
      if (isPop) formatBadge = '<span class="badge badge-purple" style="font-size:10px;">Popup Overlay</span>';

      let targetBadge = '<span class="badge badge-cyan" style="font-size:10.5px;">🌐 Sitewide</span>';
      if (c.target_placement === 'home_only') targetBadge = '<span class="badge badge-purple" style="font-size:10.5px;">🏠 Homepage Only</span>';
      if (c.target_placement === 'all_articles') targetBadge = '<span class="badge badge-emerald" style="font-size:10.5px;">📰 All Articles</span>';
      if (c.target_placement === 'category_only') targetBadge = `<span class="badge badge-amber" style="font-size:10.5px;">📂 ${escapeHtml(c.target_category || 'Category')}</span>`;
      if (c.target_placement === 'specific_articles') {
        const count = Array.isArray(c.target_slugs) ? c.target_slugs.length : 1;
        targetBadge = `<span class="badge badge-amber" style="font-size:10.5px;" title="${escapeHtml(Array.isArray(c.target_slugs) ? c.target_slugs.join(', ') : '')}">🎯 ${count} Article(s)</span>`;
      }

      const isActive = c.active !== false;
      const thumbUrl = c.image_url || 'assets/nte_bg.png';

      return `
        <tr>
          <td>
            <div style="width:64px; height:36px; border-radius:3px; overflow:hidden; border:1px solid #1f2736; background:#040508; display:flex; align-items:center; justify-content:center;">
              <img src="${escapeHtml(nxAdminSecurity.safeUrl(thumbUrl))}" class="admin-table-thumb" style="width:100%; height:100%; object-fit:cover;" onerror="this.onerror=null; this.style.display='none'; this.nextElementSibling.style.display='inline';">
              <span style="display:none; font-size:14px;">🎮</span>
            </div>
          </td>
          <td>
            <strong style="color:var(--text-primary); font-size:13px;">${escapeHtml(c.name || c.title || 'Campaign')}</strong>
            <div style="font-family:'JetBrains Mono', monospace; font-size:11px; color:var(--accent); margin-top:2px;">
              Route: /${escapeHtml(c.tracking_slug || 'nte')}/play
            </div>
          </td>
          <td>${formatBadge}</td>
          <td>${targetBadge}</td>
          <td>
            <span class="badge badge-muted" style="font-size:9.5px; font-family:'JetBrains Mono', monospace;">[ ${escapeHtml(c.badge || 'SPONSORED')} ]</span>
            <div style="font-weight:600; color:#fff; font-size:12.5px; margin-top:3px;">${escapeHtml(c.title || '')}</div>
          </td>
          <td>
            <span style="background:rgba(246, 154, 74, 0.14); border:1px solid rgba(246, 154, 74, 0.35); color:var(--accent); font-size:10px; font-family:'Plus Jakarta Sans', sans-serif; font-weight:700; padding:4px 8px; border-radius:3px; white-space:nowrap;">
              ${escapeHtml(c.cta_text || 'PLAY ↗')}
            </span>
          </td>
          <td>
            <label class="switch" title="Toggle Campaign Active/Paused" style="transform:scale(0.85); transform-origin:left center;">
              <input type="checkbox" class="campaign-toggle-active" data-id="${c.id}" ${isActive ? 'checked' : ''}>
              <span class="slider"></span>
            </label>
          </td>
          <td>
            <div style="display:flex; gap:6px; align-items:center;">
              <button type="button" class="btn btn-secondary action-btn-sm btn-edit-campaign" data-id="${c.id}" style="font-size:11px; padding:3px 8px;">Edit</button>
              <button type="button" class="btn btn-danger action-btn-sm btn-delete-campaign" data-id="${c.id}" style="font-size:11px; padding:3px 8px;">✕</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  if (filterCampaignType) filterCampaignType.addEventListener('change', renderCampaigns);
  if (filterCampaignTarget) filterCampaignTarget.addEventListener('change', renderCampaigns);
  if (filterCampaignStatus) filterCampaignStatus.addEventListener('change', renderCampaigns);

  window.loadCampaignsData = async function() {
    const token = getAdminToken();
    if (!token) return;

    try {
      const res = await fetch('/api/admin/campaigns', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (!res.ok) return;

      const data = await res.json();
      const campaigns = data.campaigns || [];
      window._currentCampaigns = campaigns;

      // Update available tracking links in the modal select
      if (campaignSlugSelect && data.availableLinks && data.availableLinks.length > 0) {
        campaignSlugSelect.innerHTML = data.availableLinks.map(l => `
          <option value="${escapeHtml(l.slug)}">${escapeHtml(l.title)} (${escapeHtml(l.slug)})</option>
        `).join('');
      }

      // Stats counts
      const activeBanners = campaigns.filter(c => c.active && (c.type === 'banner_leaderboard' || c.type === 'banner_sidebar' || c.type === 'all')).length;
      const activePopups = campaigns.filter(c => c.active && (c.type === 'popup_interstitial' || c.type === 'popup')).length;
      const targetedArticles = campaigns.filter(c => c.target_placement === 'specific_articles').length;

      const statBanners = document.getElementById('stat-active-banners');
      const statPopups = document.getElementById('stat-active-popups');
      const statTargeted = document.getElementById('stat-targeted-articles');

      if (statBanners) statBanners.textContent = activeBanners;
      if (statPopups) statPopups.textContent = activePopups;
      if (statTargeted) statTargeted.textContent = targetedArticles;

      // Render Table & Live Previews
      renderCampaigns();
      updateLivePreviews(campaigns);
    } catch (e) {
      console.warn('Error loading campaigns:', e);
    }
  };

  // Submit Campaign Form (Create / Edit)
  if (campaignForm) {
    campaignForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('campaign-form-id')?.value || undefined;
      const name = document.getElementById('campaign-form-name')?.value.trim() || '';
      const type = document.getElementById('campaign-form-type')?.value || 'banner_leaderboard';
      const tracking_slug = document.getElementById('campaign-form-slug')?.value.trim() || 'nte';
      const target_placement = document.getElementById('campaign-form-target')?.value || 'all_site';
      const target_category = document.getElementById('campaign-form-category')?.value || '';
      const rawSlugs = document.getElementById('campaign-form-slugs')?.value || '';
      const target_slugs = rawSlugs.split(',').map(s => s.trim()).filter(Boolean);
      const title = document.getElementById('campaign-form-title')?.value.trim() || '';
      const badge = document.getElementById('campaign-form-badge')?.value.trim() || 'SPONSORED PARTNER';
      const description = document.getElementById('campaign-form-description')?.value.trim() || '';
      const image_url = document.getElementById('campaign-form-image')?.value.trim() || '';
      const cta_text = document.getElementById('campaign-form-cta')?.value.trim() || 'PLAY FREE NOW ↗';
      const active = document.getElementById('campaign-form-active')?.checked !== false;

      const submitBtn = document.getElementById('btn-submit-campaign');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving Campaign...';
      }

      try {
        const res = await fetch('/api/admin/campaigns', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getAdminToken()
          },
          body: JSON.stringify({
            id,
            name,
            type,
            tracking_slug,
            target_placement,
            target_category,
            target_slugs,
            title,
            badge,
            description,
            image_url,
            cta_text,
            active
          })
        });

        const data = await res.json();
        if (res.ok && data.success) {
          showToast('✓ Sponsored campaign deployed live on edge!');
          closeCampaignModal();
          window.loadCampaignsData();
        } else {
          showToast('Error: ' + (data.error || 'Failed'));
        }
      } catch {
        showToast('Network error while saving campaign');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Save Campaign';
        }
      }
    });
  }

  // Campaign List Event Delegation (Toggle, Edit, Delete)
  document.addEventListener('click', async (e) => {
    // Edit campaign
    const editBtn = e.target.closest('.btn-edit-campaign');
    if (editBtn) {
      const id = editBtn.getAttribute('data-id');
      const campaign = (window._currentCampaigns || []).find(c => c.id === id);
      if (campaign) openCampaignModal(campaign);
      return;
    }

    // Delete campaign
    const delBtn = e.target.closest('.btn-delete-campaign');
    if (delBtn) {
      const id = delBtn.getAttribute('data-id');
      if (!confirm('Are you sure you want to permanently delete this sponsored campaign?')) return;

      try {
        const res = await fetch(`/api/admin/campaigns?id=${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + getAdminToken() }
        });
        if (res.ok) {
          showToast('✓ Sponsored campaign deleted');
          window.loadCampaignsData();
        }
      } catch {
        showToast('Error deleting campaign');
      }
    }
  });

  // Campaign Active Toggle Switch
  document.addEventListener('change', async (e) => {
    if (e.target.classList.contains('campaign-toggle-active')) {
      const id = e.target.getAttribute('data-id');
      const active = e.target.checked;
      const campaign = (window._currentCampaigns || []).find(c => c.id === id);
      if (!campaign) return;

      try {
        await fetch('/api/admin/campaigns', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getAdminToken()
          },
          body: JSON.stringify({ ...campaign, active })
        });
        showToast(active ? '✓ Campaign activated live on edge' : 'Campaign paused');
      } catch {
        showToast('Error updating campaign status');
      }
    }
  });

  // Helper escape
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Preload settings if already logged in
  if (sessionStorage.getItem('nx_admin_logged_in') === 'true') {
    setTimeout(() => {
      if (typeof window.loadDesignSettings === 'function') window.loadDesignSettings();
      if (typeof window.loadMcpKeys === 'function') window.loadMcpKeys();
      if (typeof window.loadTrackingData === 'function') window.loadTrackingData();
      if (typeof window.loadCampaignsData === 'function') window.loadCampaignsData();
      if (typeof window.loadAnalyticsData === 'function') window.loadAnalyticsData();
    }, 200);
  }

  // =========================================================================
  // GOOGLE ANALYTICS 4 TELEMETRY CONTROLLER
  // =========================================================================
  let currentGA4Range = '30d';
  let currentGA4Report = null;

  async function loadAnalyticsData(range) {
    if (range) currentGA4Range = range;
    const adminToken = getAdminToken();
    if (!adminToken) return;

    const tbody = document.getElementById('ga4-daily-tbody');
    const refreshIcon = document.getElementById('ga4-refresh-icon');

    if (refreshIcon) refreshIcon.style.animation = 'spin 1s linear infinite';
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align:center; color:var(--text-muted); padding:32px;">
            <div style="display:inline-flex; align-items:center; gap:8px;">
              <span style="display:inline-block; animation:spin 1s linear infinite;">⏳</span>
              <span>Synchronisation en direct avec Google Analytics Data API (${currentGA4Range})...</span>
            </div>
          </td>
        </tr>
      `;
    }

    try {
      const res = await fetch(`/api/admin/analytics/ga4?range=${currentGA4Range}`, {
        headers: {
          'Authorization': 'Bearer ' + adminToken,
          'Content-Type': 'application/json'
        }
      });

      const data = await res.json();
      if (refreshIcon) refreshIcon.style.animation = 'none';

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors de la récupération des statistiques.');
      }

      currentGA4Report = data;
      renderGA4Dashboard(data);
    } catch (err) {
      if (refreshIcon) refreshIcon.style.animation = 'none';
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="9" style="text-align:center; color:#f87171; padding:24px;">
              ⚠️ Erreur GA4 : ${escapeHtml(err.message)}
            </td>
          </tr>
        `;
      }
      showToast('Erreur Analytics: ' + err.message);
    }
  }
  window.loadAnalyticsData = loadAnalyticsData;

  function renderGA4Dashboard(report) {
    if (!report) return;

    // 1. KPI Cards
    const statUsers = document.getElementById('ga4-stat-users');
    const statSessions = document.getElementById('ga4-stat-sessions');
    const statPageviews = document.getElementById('ga4-stat-pageviews');
    const statGo2Offer = document.getElementById('ga4-stat-go2offer');
    const subCr = document.getElementById('ga4-sub-cr');
    const subPps = document.getElementById('ga4-sub-pps');
    const statRealtime = document.getElementById('ga4-stat-realtime');
    const lastSync = document.getElementById('ga4-last-sync-time');

    if (statUsers) statUsers.textContent = (report.totals?.activeUsers || 0).toLocaleString();
    if (statSessions) statSessions.textContent = (report.totals?.sessions || 0).toLocaleString();
    if (statPageviews) statPageviews.textContent = (report.totals?.pageviews || 0).toLocaleString();
    if (statGo2Offer) statGo2Offer.textContent = (report.totals?.go2offerEvents || 0).toLocaleString();
    if (subCr) subCr.textContent = `Clics par session: ${report.totals?.conversionRate || 0}%`;
    if (subPps) subPps.textContent = `${report.totals?.pagesPerSession || 0} pages / session`;
    if (statRealtime) statRealtime.textContent = (report.realtimeUsers || 0).toLocaleString();
    if (lastSync) lastSync.textContent = new Date().toLocaleTimeString();

    // 2. Daily rows
    renderGA4TableRows(report.daily || []);

    // 3. Totals row in tfoot
    const tfoot = document.getElementById('ga4-daily-tfoot');
    if (tfoot && report.totals) {
      const t = report.totals;
      tfoot.innerHTML = `
        <tr>
          <td colspan="2" style="color:#ffffff; text-transform:uppercase; letter-spacing:0.05em; padding:12px 14px;">
            TOTAL (${report.daily?.length || 0} jours)
          </td>
          <td style="text-align:right; color:#ffffff; padding:12px 14px;">${(t.activeUsers || 0).toLocaleString()}</td>
          <td style="text-align:right; color:#ffffff; padding:12px 14px;">${(t.sessions || 0).toLocaleString()}</td>
          <td style="text-align:right; color:var(--accent); font-weight:700; padding:12px 14px;">${(t.pageviews || 0).toLocaleString()}</td>
          <td style="text-align:right; color:#ffffff; padding:12px 14px;">${t.pagesPerSession || 0}</td>
          <td style="text-align:right; color:var(--accent-emerald); font-weight:700; padding:12px 14px;">${(t.go2offerEvents || 0).toLocaleString()}</td>
          <td style="text-align:right; padding:12px 14px;">
            <span class="cr-badge ${t.conversionRate > 10 ? 'cr-badge-high' : t.conversionRate > 2 ? 'cr-badge-mid' : 'cr-badge-low'}">
              ${t.conversionRate || 0}%
            </span>
          </td>
          <td style="text-align:right; color:#94a3b8; padding:12px 14px;">${(t.totalEvents || 0).toLocaleString()}</td>
        </tr>
      `;
    }

    // 4. Top Pages
    const pagesTbody = document.getElementById('ga4-top-pages-tbody');
    if (pagesTbody) {
      const pages = report.topPages || [];
      if (pages.length === 0) {
        pagesTbody.innerHTML = '<tr><td colspan="3" style="text-align:center; color:var(--text-muted); padding:16px;">Aucune page enregistrée</td></tr>';
      } else {
        pagesTbody.innerHTML = pages.map(p => `
          <tr>
            <td style="font-family:'JetBrains Mono', monospace; font-size:12px;">
              <a href="${escapeHtml(nxAdminSecurity.safeUrl(p.path))}" target="_blank" style="color:var(--accent); text-decoration:none;">
                ${escapeHtml(p.path)} ↗
              </a>
            </td>
            <td style="text-align:right; font-weight:700; color:#fff;">${p.views.toLocaleString()}</td>
            <td style="text-align:right; color:var(--text-muted);">${p.users.toLocaleString()}</td>
          </tr>
        `).join('');
      }
    }

    // 5. Device distribution
    const devContainer = document.getElementById('ga4-devices-container');
    if (devContainer) {
      const devices = report.devices || [];
      if (devices.length === 0) {
        devContainer.innerHTML = '<div style="color:var(--text-muted); font-size:12px; padding:12px;">Aucun appareil enregistré sur la période.</div>';
      } else {
        const colors = {
          desktop: '#f69a4a',
          mobile: '#10b981',
          tablet: '#bd00ff'
        };
        devContainer.innerHTML = devices.map(d => {
          const key = d.device.toLowerCase();
          const color = colors[key] || '#f69a4a';
          const icon = key === 'mobile' ? '📱' : key === 'tablet' ? '💻' : '🖥️';
          return `
            <div class="device-row">
              <div class="device-row-header">
                <span>${icon} <strong style="color:#ffffff;">${escapeHtml(d.device)}</strong></span>
                <span style="color:${color}; font-weight:700;">${d.percentage}% (${d.sessions.toLocaleString()} sessions)</span>
              </div>
              <div class="device-bar-track">
                <div class="device-bar-fill" style="width:${d.percentage}%; background:${color};"></div>
              </div>
            </div>
          `;
        }).join('');
      }
    }
  }

  function renderGA4TableRows(rows) {
    const tbody = document.getElementById('ga4-daily-tbody');
    if (!tbody) return;

    if (!rows || rows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align:center; color:var(--text-muted); padding:32px;">
            Aucune session enregistrée pour cette plage de dates.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = rows.map(r => {
      const crClass = r.conversionRate > 10 ? 'cr-badge-high' : r.conversionRate > 2 ? 'cr-badge-mid' : 'cr-badge-low';
      return `
        <tr>
          <td style="font-family:'JetBrains Mono', monospace; font-weight:700; color:#fff;">
            ${escapeHtml(r.formattedDate)}
          </td>
          <td style="color:var(--text-muted); font-size:12px;">
            ${escapeHtml(r.dayOfWeek)}
          </td>
          <td style="text-align:right; font-weight:600; color:#e2e8f0;">
            ${r.activeUsers.toLocaleString()}
          </td>
          <td style="text-align:right; color:#e2e8f0;">
            ${r.sessions.toLocaleString()}
          </td>
          <td style="text-align:right; font-weight:700; color:var(--accent);">
            ${r.pageviews.toLocaleString()}
          </td>
          <td style="text-align:right; color:var(--text-muted); font-family:'JetBrains Mono', monospace;">
            ${r.pagesPerSession}
          </td>
          <td style="text-align:right;">
            <span style="font-weight:700; color:var(--accent-emerald); font-family:'JetBrains Mono', monospace;">
              ${r.go2offerEvents.toLocaleString()}
            </span>
          </td>
          <td style="text-align:right;">
            <span class="cr-badge ${crClass}">
              ${r.conversionRate}%
            </span>
          </td>
          <td style="text-align:right; color:var(--text-muted); font-family:'JetBrains Mono', monospace; font-size:12px;">
            ${r.totalEvents.toLocaleString()}
          </td>
        </tr>
      `;
    }).join('');
  }

  // Filter input on daily table
  const ga4SearchInput = document.getElementById('ga4-table-search');
  if (ga4SearchInput) {
    ga4SearchInput.addEventListener('input', (e) => {
      const term = (e.target.value || '').trim().toLowerCase();
      if (!currentGA4Report || !currentGA4Report.daily) return;
      if (!term) {
        renderGA4TableRows(currentGA4Report.daily);
        return;
      }
      const filtered = currentGA4Report.daily.filter(r => 
        (r.formattedDate && r.formattedDate.toLowerCase().includes(term)) ||
        (r.dayOfWeek && r.dayOfWeek.toLowerCase().includes(term)) ||
        (r.date && r.date.includes(term))
      );
      renderGA4TableRows(filtered);
    });
  }

  // Range buttons
  const rangeBtns = document.querySelectorAll('#ga4-range-selector .range-btn');
  rangeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      rangeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const r = btn.dataset.range || '30d';
      loadAnalyticsData(r);
    });
  });

  // Refresh button
  const refreshGA4Btn = document.getElementById('btn-refresh-ga4');
  if (refreshGA4Btn) {
    refreshGA4Btn.addEventListener('click', () => {
      loadAnalyticsData(currentGA4Range);
      showToast('Actualisation des données GA4...');
    });
  }

  // Export CSV button
  const exportCsvBtn = document.getElementById('btn-export-ga4-csv');
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      if (!currentGA4Report || !currentGA4Report.daily || currentGA4Report.daily.length === 0) {
        showToast('Aucune donnée à exporter.');
        return;
      }
      const rows = currentGA4Report.daily;
      const headers = ['Date', 'Jour', 'Visiteurs', 'Sessions', 'Pages Vues', 'Pages/Session', 'Clics go2offer', 'Clics par session (%)', 'Total Evenements'];
      const csvLines = [headers.join(',')];

      rows.forEach(r => {
        csvLines.push([
          `"${r.formattedDate}"`,
          `"${r.dayOfWeek}"`,
          r.activeUsers,
          r.sessions,
          r.pageviews,
          r.pagesPerSession,
          r.go2offerEvents,
          r.conversionRate,
          r.totalEvents
        ].join(','));
      });

      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `nexrivium-analytics-${currentGA4Range}-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('✓ Rapport CSV téléchargé');
    });
  }
});
