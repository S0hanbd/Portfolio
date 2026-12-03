/**
 * DriftWall — 3D Infinite Drifting Gallery Component
 * Vanilla JavaScript implementation for non-React websites
 */

(function () {
  const CREATIVE_ITEMS = [
    // Artwork
    { image: 'images/thumbs/campfire-by-the-lake.webp' },
    { image: 'images/thumbs/blossom-tree-waterfall.webp' },
    { image: 'images/thumbs/bengali-bookmarks.webp' },
    { image: 'images/thumbs/shaheed-minar-sketchbook.webp' },

    // Card Design
    { image: 'images/thumbs/shbo-id-card-front.webp' },
    { image: 'images/thumbs/shbo-id-card-back.webp' },

    // Digital Art
    { image: 'images/thumbs/portrait-sohan.webp' },
    { image: 'images/thumbs/portrait-rakib.webp' },
    { image: 'images/thumbs/portrait-shakil.webp' },
    { image: 'images/thumbs/portrait-hillside-reader.webp' },

    // Logos
    { image: 'images/thumbs/shbo-logo.webp' },
    { image: 'images/thumbs/ecf-logo.webp' },

    // Poster Designs
    { image: 'images/thumbs/victory-day-16-december.webp' },
    { image: 'images/thumbs/womens-day-karate-2024.webp' },
    { image: 'images/thumbs/wall-of-humanity.webp' },
    { image: 'images/thumbs/shc-committee-welcome-light.webp' },
    { image: 'images/thumbs/shc-media-announcement-blue.webp' },
    { image: 'images/thumbs/shbo-hsc-congratulation.webp' },
    { image: 'images/thumbs/shbo-new-volunteer.webp' },
    { image: 'images/thumbs/eid-mubarak-lanterns.webp' },
    { image: 'images/thumbs/earth-day-2024.webp' },
    { image: 'images/thumbs/climate-strike-april-2024.webp' },
    { image: 'images/thumbs/workers-day.webp' },
    { image: 'images/thumbs/renewable-energy-sculpture.webp' },
    { image: 'images/thumbs/green-recycling-competition.webp' },
    { image: 'images/thumbs/climate-justice-banner-flag.webp' },
    { image: 'images/thumbs/climate-justice-banner-globe.webp' },
    { image: 'images/thumbs/eid-al-adha-greeting.webp' },

    // Typography
    { image: 'images/thumbs/sky-lettering.webp' },
    { image: 'images/thumbs/sunset-deer-lettering.webp' },
    { image: 'images/thumbs/seated-figure-lettering.webp' },
    { image: 'images/thumbs/walking-figure-lettering.webp' },
    { image: 'images/thumbs/canvas-of-life-lettering.webp' },
    { image: 'images/thumbs/flute-player-lettering.webp' },
    { image: 'images/thumbs/watchtower-lettering.webp' },
    { image: 'images/thumbs/forest-path-lettering.webp' },
    { image: 'images/thumbs/prayer-silhouette-lettering.webp' },
    { image: 'images/thumbs/starry-bus-lettering.webp' },
    { image: 'images/thumbs/lamp-room-couplets.webp' },
    { image: 'images/thumbs/city-night-lettering.webp' }
  ];

  function columnFactor(index, variance) {
    const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
    return 1 + variance * pseudo;
  }

  function initDriftWall(container, config = {}) {
    if (!container || container.dataset.driftWallInit) return;
    container.dataset.driftWallInit = 'true';

    const items = config.items || CREATIVE_ITEMS;
    const columns = config.columns || 5;
    const tileWidth = config.tileWidth || 200;
    const tileHeight = config.tileHeight || 132;
    const gap = config.gap || 18;
    const tilt = config.tilt !== undefined ? config.tilt : 16;
    const turn = config.turn !== undefined ? config.turn : -14;
    const roll = config.roll !== undefined ? config.roll : 0;
    const perspective = config.perspective || 1200;
    const depth = config.depth || 120;
    const speed = config.speed || 42;
    const direction = config.direction || 'up';
    const variance = config.variance !== undefined ? config.variance : 0.45;
    const parallax = config.parallax !== undefined ? config.parallax : 0.6;
    const lift = config.lift || 64;
    const fade = config.fade !== undefined ? config.fade : 0.6;
    const dim = config.dim !== undefined ? config.dim : 0.28;
    const radius = config.radius || 14;
    const pauseOnHover = !!config.pauseOnHover;

    container.classList.add('drift-wall');
    container.style.setProperty('--dw-tile-w', `${tileWidth}px`);
    container.style.setProperty('--dw-tile-h', `${tileHeight}px`);
    container.style.setProperty('--dw-gap', `${gap}px`);
    container.style.setProperty('--dw-radius', `${radius}px`);
    container.style.setProperty('--dw-perspective', `${perspective}px`);
    container.style.setProperty('--dw-lift', `${lift}px`);
    container.style.setProperty('--dw-dim', dim);
    if (config.overlayColor) {
      container.style.setProperty('--dw-overlay', config.overlayColor);
    }
    container.style.setProperty('--dw-edge', `${Math.max(0, (1 - fade) * 100)}%`);

    const planeEl = document.createElement('div');
    planeEl.className = 'drift-wall__plane';
    // decorative: the "Visit the Studio" link is the keyboard route
    planeEl.setAttribute('aria-hidden', 'true');
    container.appendChild(planeEl);

    const maskLeft = document.createElement('div');
    maskLeft.className = 'drift-wall__mask drift-wall__mask--left';
    container.appendChild(maskLeft);

    const maskRight = document.createElement('div');
    maskRight.className = 'drift-wall__mask drift-wall__mask--right';
    container.appendChild(maskRight);

    // Group items into columns
    const columnItems = Array.from({ length: columns }, () => []);
    items.forEach((item, i) => columnItems[i % columns].push(item));

    let containerHeight = container.clientHeight || 600;

    const columnMeta = columnItems.map(col => {
      const unit = tileHeight + gap;
      const copyHeight = Math.max(unit, col.length * unit);
      const copies = Math.max(2, Math.ceil((containerHeight * 1.6) / copyHeight) + 1);
      return { copyHeight, copies };
    });

    const dirSign = direction === 'up' ? 1 : -1;
    const baseVelocities = columnItems.map((_, c) => {
      const altSign = c % 2 === 0 ? 1 : -1;
      return speed * columnFactor(c, variance) * dirSign * altSign;
    });

    const offsets = columnMeta.map((meta, c) => meta.copyHeight * ((c * 0.37) % 1));
    const velocities = columnItems.map(() => 0);
    const trackRefs = [];

    // Render HTML Columns & Tracks
    columnItems.forEach((col, c) => {
      const meta = columnMeta[c];
      const colEl = document.createElement('div');
      colEl.className = 'drift-wall__col';

      const trackEl = document.createElement('div');
      trackEl.className = 'drift-wall__track';
      trackRefs.push(trackEl);

      for (let copy = 0; copy < meta.copies; copy++) {
        col.map((item, itemIdx) => {
          const tileId = `${c}-${copy}-${itemIdx}`;
          const tileEl = document.createElement('a');
          tileEl.className = 'drift-wall__tile';
          tileEl.dataset.tileId = tileId;
          tileEl.dataset.col = c;
          tileEl.href = 'creative.html';
          tileEl.tabIndex = -1;

          tileEl.innerHTML = `
            <span class="drift-wall__inner">
              <img src="${item.image}" alt="" loading="lazy" decoding="async" draggable="false" />
              <span class="drift-wall__overlay" aria-hidden="true"></span>
            </span>
          `;

          trackEl.appendChild(tileEl);
        });
      }

      colEl.appendChild(trackEl);
      planeEl.appendChild(colEl);
    });

    // Motion & Pointer Animation Logic
    let pointer = { x: 0, y: 0 };
    let pointerDamped = { x: 0, y: 0 };
    let hoveredCol = -1;
    let wallHovered = false;
    let activeTileId = null;
    let lastTs = null;
    let rafId = null;

    function applyPlaneTransform(px, py) {
      planeEl.style.transform =
        `translate(-50%, -50%) scale(1.18) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) ` +
        `translateZ(${-depth}px)`;
    }

    function animate(ts) {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0, ts - lastTs) / 1000);
      lastTs = ts;

      const maxTilt = parallax * 8;
      const targetX = pointer.x * maxTilt;
      const targetY = -pointer.y * maxTilt;
      const damp = 1 - Math.exp(-dt / 0.12);

      pointerDamped.x += (targetX - pointerDamped.x) * damp;
      pointerDamped.y += (targetY - pointerDamped.y) * damp;
      applyPlaneTransform(pointerDamped.x, pointerDamped.y);

      for (let c = 0; c < trackRefs.length; c++) {
        const meta = columnMeta[c];
        if (!meta) continue;

        const paused = wallHovered && pauseOnHover;
        const factor = paused || hoveredCol === c ? 0 : 1;
        const target = baseVelocities[c] * factor;

        const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28));
        velocities[c] += (target - velocities[c]) * ease;
        let next = (offsets[c] || 0) + velocities[c] * dt;
        next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight;
        offsets[c] = next;

        const el = trackRefs[c];
        if (el) el.style.transform = `translate3d(0, ${-next}px, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyPlaneTransform(0, 0);
      trackRefs.forEach((el, c) => { el.style.transform = `translate3d(0, ${-offsets[c]}px, 0)`; });
      return;
    }

    // Run the loop only while the wall is on screen
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !rafId) {
        lastTs = null;
        rafId = requestAnimationFrame(animate);
      } else if (!entry.isIntersecting && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }).observe(container);

    // Event Listeners
    container.addEventListener('pointermove', e => {
      const rect = container.getBoundingClientRect();
      if (parallax > 0) {
        pointer.x = (e.clientX - rect.left) / rect.width - 0.5;
        pointer.y = (e.clientY - rect.top) / rect.height - 0.5;
      }
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const tile = hit ? hit.closest('[data-tile-id]') : null;
      if (tile) {
        const id = tile.dataset.tileId;
        if (id !== activeTileId) {
          activeTileId = id;
          hoveredCol = Number(tile.dataset.col);
          container.querySelectorAll('.drift-wall__tile.is-active').forEach(t => t.classList.remove('is-active'));
          tile.classList.add('is-active');
        }
      }
    });

    container.addEventListener('pointerenter', () => {
      wallHovered = true;
    });

    container.addEventListener('pointerleave', () => {
      wallHovered = false;
      pointer = { x: 0, y: 0 };
      hoveredCol = -1;
      activeTileId = null;
      container.querySelectorAll('.drift-wall__tile.is-active').forEach(t => t.classList.remove('is-active'));
    });
  }

  // Auto-init on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', () => {
    const wallElem = document.getElementById('creative-drift-wall');
    if (!wallElem) return;

    // Build the wall only when it is close to the viewport
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearby.disconnect();
      initDriftWall(wallElem, {
        columns: 5,
        tileWidth: 200,
        tileHeight: 132,
        gap: 18,
        tilt: 16,
        turn: -14,
        perspective: 1200,
        depth: 120,
        speed: 42,
        direction: 'up',
        variance: 0.45,
        parallax: 0.6,
        lift: 64,
        fade: 0.6,
        dim: 0.28,
        radius: 14
      });
    }, { rootMargin: '400px 0px' });
    nearby.observe(wallElem);
  });

  window.initDriftWall = initDriftWall;
})();
