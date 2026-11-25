const section = document.querySelector('.ui-games');
if (section) {
  const shelf = section.querySelector('.ui-shelf');
  const pause = section.querySelector('[data-games-pause]');
  const prevBtn = section.querySelector('[data-games-prev]');
  const nextBtn = section.querySelector('[data-games-next]');
  const progressBar = section.querySelector('[data-games-progress]');
  const controls = [...section.querySelectorAll('.ui-shelf-controls button')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  if (shelf && pause) {
    let paused = reduced.matches;
    let visible = false;
    let hovered = false;
    let isDragging = false;
    let didDrag = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let suppressClickUntil = 0;

    const syncPause = () => {
      pause.setAttribute('aria-pressed', String(paused));
      pause.setAttribute('aria-label', paused ? 'Play game carousel' : 'Pause game carousel');
      pause.textContent = paused ? '▶' : 'Ⅱ';
    };

    const updateProgress = () => {
      if (!progressBar) return;
      const max = shelf.scrollWidth - shelf.clientWidth;
      if (max <= 1) {
        progressBar.style.width = '100%';
        return;
      }
      const visibleRatio = Math.min(1, shelf.clientWidth / Math.max(1, shelf.scrollWidth));
      const minPct = Math.max(12, Math.round(visibleRatio * 100));
      const ratio = Math.min(1, Math.max(0, shelf.scrollLeft / max));
      const pct = Math.round(minPct + ratio * (100 - minPct));
      progressBar.style.width = `${pct}%`;
    };

    const updateControls = () => {
      const fits = shelf.scrollWidth <= shelf.clientWidth + 1;
      controls.forEach((button) => {
        button.disabled = fits;
      });
      updateProgress();
    };

    const move = (direction) => {
      const card = shelf.querySelector('.ui-game');
      if (!card) return;
      const gap = parseFloat(getComputedStyle(shelf).columnGap) || 20;
      const step = card.getBoundingClientRect().width + gap;
      const max = shelf.scrollWidth - shelf.clientWidth;
      if (max <= 1) return;
      const left =
        direction > 0 && shelf.scrollLeft >= max - 2
          ? 0
          : direction < 0 && shelf.scrollLeft <= 2
            ? max
            : Math.max(0, Math.min(max, shelf.scrollLeft + direction * step));
      shelf.scrollTo({ left, behavior: reduced.matches ? 'instant' : 'smooth' });
    };

    prevBtn?.addEventListener('click', () => move(-1));
    nextBtn?.addEventListener('click', () => move(1));
    pause.addEventListener('click', () => {
      paused = !paused;
      syncPause();
    });

    new ResizeObserver(updateControls).observe(shelf);
    shelf.addEventListener('scroll', updateProgress, { passive: true });
    updateControls();

    shelf.addEventListener('keydown', (e) => {
      if (e.target !== shelf) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        move(e.key === 'ArrowRight' ? 1 : -1);
      }
    });

    // Smooth mouse drag-to-scroll without breaking card or PLAY FREE link clicks
    shelf.addEventListener('dragstart', (e) => {
      if (isDragging) e.preventDefault();
    });

    shelf.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      isDragging = true;
      didDrag = false;
      dragStartX = e.clientX;
      dragStartScroll = shelf.scrollLeft;
      paused = true;
      syncPause();
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      if (!didDrag && Math.abs(dx) > 6) {
        didDrag = true;
        shelf.classList.add('is-dragging');
      }
      if (didDrag) {
        shelf.scrollLeft = dragStartScroll - dx * 1.15;
        updateProgress();
      }
    });

    const endDrag = () => {
      if (!isDragging) return;
      if (didDrag) {
        suppressClickUntil = Date.now() + 100;
      }
      isDragging = false;
      didDrag = false;
      shelf.classList.remove('is-dragging');
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    shelf.addEventListener(
      'click',
      (e) => {
        if (Date.now() < suppressClickUntil) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );

    section.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') hovered = true;
    });
    section.addEventListener('pointerleave', () => {
      hovered = false;
    });

    new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.5 }
    ).observe(shelf);

    setInterval(() => {
      if (!paused && !isDragging && visible && !hovered && !document.hidden && !section.contains(document.activeElement)) {
        move(1);
      }
    }, 4500);

    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        paused = true;
        syncPause();
      }
    });
    syncPause();
  }
}
