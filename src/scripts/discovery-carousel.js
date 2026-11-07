// Approved V3 coverflow; backed by the current catalog.
  const cfWrap = document.getElementById('trending-coverflow');
  if (cfWrap) {
    const stage = cfWrap.querySelector('.coverflow-stage');
    const cards = Array.from(cfWrap.querySelectorAll('.coverflow-card'));
    const count = cards.length;

    if (count > 0) {
      let pos = 0;
      let target = 0;
      let raf = null;
      const rotate = 46;
      const depth = 0.58;
      const falloff = 0.56;
      const fade = 0.12;
      const gap = 0.08;

      const captionGenre = document.getElementById('cf-genre');
      const captionTitle = document.getElementById('cf-title');
      const actionGuide = document.getElementById('cf-action-guide');
      const actionPlay = document.getElementById('cf-action-play');
      const dots = Array.from(cfWrap.querySelectorAll('.cf-dot'));

      function updateCaption(index) {
        const card = cards[index];
        if (!card) return;
        if (captionGenre) captionGenre.textContent = card.dataset.genre || '';
        if (captionTitle) captionTitle.textContent = card.dataset.title || '';
        if (actionGuide) actionGuide.href = card.dataset.href || '/search';
        if (actionPlay) {
          actionPlay.hidden = !card.dataset.play;
          if (card.dataset.play) actionPlay.href = card.dataset.play;
          if (card.dataset.offer) {
            actionPlay.dataset.trackingSlug = card.dataset.game;
            actionPlay.dataset.offerId = card.dataset.offer;
            actionPlay.rel = 'sponsored nofollow noopener';
          } else {
            delete actionPlay.dataset.trackingSlug;
            delete actionPlay.dataset.offerId;
            actionPlay.rel = 'noopener';
          }
          actionPlay.dataset.gameName = card.dataset.title || '';
        }
        dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
      }

      function paint() {
        const cardWidth = cards[0].offsetWidth || 280;
        const pitch = cardWidth * (1 + gap);

        cards.forEach((card, index) => {
          let offset = index - pos;
          offset = ((offset % count) + count) % count;
          if (offset > count / 2) offset -= count;

          const distance = Math.abs(offset);
          const ramp = Math.pow(distance, falloff);
          const tilt = Math.min(rotate * ramp, 82) * Math.sign(offset);

          card.style.transform = `translateX(calc(-50% + ${offset * pitch}px)) translateZ(${-depth * cardWidth * ramp}px) rotateY(${-tilt}deg)`;
          card.style.opacity = String(Math.max(0.12, 1 - fade * distance));
          card.style.zIndex = String(100 - Math.round(distance * 10));

          if (distance < 0.45) card.classList.add('is-center');
          else card.classList.remove('is-center');
        });
      }

      function settle(t) {
        if (raf) cancelAnimationFrame(raf);
        target = t;
        const curIndex = ((Math.round(target) % count) + count) % count;
        updateCaption(curIndex);

        function step() {
          const remaining = target - pos;
          if (Math.abs(remaining) < 0.001) {
            pos = target;
            paint();
            raf = null;
            return;
          }
          pos += remaining * 0.18;
          paint();
          raf = requestAnimationFrame(step);
        }
        raf = requestAnimationFrame(step);
      }

      function goTo(index) {
        const delta = index + Math.round((target - index) / count) * count;
        settle(delta);
      }

      function nudge(by) {
        settle(Math.round(target) + by);
      }

      let drag = null;
      let suppressClickUntil = 0;
      stage.addEventListener('pointerdown', e => {
        if (raf) cancelAnimationFrame(raf);

        drag = { id: e.pointerId, startX: e.clientX, startPos: pos, v: 0, t: performance.now(), moved: false };
      });

      stage.addEventListener('pointermove', e => {
        if (!drag || drag.id !== e.pointerId) return;
        if (!drag.moved && Math.abs(e.clientX - drag.startX) < 6) return;
        if (!drag.moved) { drag.moved = true; stage.setPointerCapture(e.pointerId); }
        const cardWidth = cards[0].offsetWidth || 280;
        const pitch = cardWidth * (1 + gap);
        const now = performance.now();
        const prevPos = pos;
        pos = drag.startPos - (e.clientX - drag.startX) / pitch;
        drag.v = ((pos - prevPos) / Math.max(now - drag.t, 1)) * 1000;
        drag.t = now;
        const nearest = ((Math.round(pos) % count) + count) % count;
        updateCaption(nearest);
        paint();
      });

      const endDrag = e => {
        if (!drag || drag.id !== e.pointerId) return;
        if (!drag.moved) { drag = null; return; }
        suppressClickUntil = performance.now() + 350;
        const carried = Math.max(-2, Math.min(2, drag.v * 0.18));
        drag = null;
        settle(Math.round(pos + carried));
      };
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);

      cards.forEach((card, i) => {
        card.addEventListener('click', () => {
          if (performance.now() < suppressClickUntil) return;
          const curIndex = ((Math.round(pos) % count) + count) % count;
          if (curIndex === i) {
            const href = card.dataset.href;
            if (href) location.href = href;
          } else {
            goTo(i);
          }
        });
      });

      document.getElementById('cf-prev')?.addEventListener('click', () => nudge(-1));
      document.getElementById('cf-next')?.addEventListener('click', () => nudge(1));
      dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

      stage.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); nudge(-1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); nudge(1); }
      });

      window.addEventListener('resize', paint);
      paint();
      updateCaption(0);
      document.getElementById('cf-pause')?.addEventListener('click', event => {
        const button = event.currentTarget;
        const paused = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(paused));
        button.setAttribute('aria-label', paused ? 'Reprendre le carrousel' : 'Mettre le carrousel en pause');
        button.textContent = paused ? 'Reprendre' : 'Pause';
      });
      setInterval(() => {
        if (!document.hidden && !drag && !cfWrap.matches(':focus-within') && document.getElementById('cf-pause')?.getAttribute('aria-pressed') !== 'true') nudge(1);
      }, 3000);
    }
  }

