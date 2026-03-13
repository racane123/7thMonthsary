

'use strict';

(function initCursor() {
  const cur = document.getElementById('cursor');
  if (!cur) return;

  let mx = -100, my = -100;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.left = mx + 'px';
    cur.style.top  = my + 'px';
  });

  // Enlarge on interactive elements
  const targets = 'a, button, .polaroid, .envelope-wrap, .progress-bar, [data-caption]';
  document.querySelectorAll(targets).forEach(el => {
    el.addEventListener('mouseenter', () => cur.classList.add('big'));
    el.addEventListener('mouseleave', () => cur.classList.remove('big'));
  });
})();

/* ─────────────────────────────────────────────────────
   2. FLOATING PARTICLES
───────────────────────────────────────────────────── */
(function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  const symbols = ['🌸','💕','🌷','✨','💗','🌺','💞','🪷','💓','🌼'];
  let active = 0;
  const MAX  = 30;

  function spawn() {
    if (active >= MAX) return;
    active++;

    const el  = document.createElement('span');
    el.className = 'fp';
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left         = Math.random() * 100 + 'vw';
    el.style.fontSize     = (Math.random() * 12 + 10) + 'px';
    const dur             = Math.random() * 12 + 10;
    el.style.animationDuration = dur + 's';
    el.style.animationDelay    = (Math.random() * 5) + 's';

    container.appendChild(el);
    setTimeout(() => { el.remove(); active--; }, (dur + 5) * 1000);
  }

  // Initial burst
  for (let i = 0; i < 20; i++) spawn();
  setInterval(spawn, 900);
})();

/* ─────────────────────────────────────────────────────
   3. RELATIONSHIP COUNTER
───────────────────────────────────────────────────── */
(function initCounter() {
  const START_DATE = new Date('2025-08-15T00:00:00');

  const elDays = document.getElementById('cnt-days');
  const elHrs  = document.getElementById('cnt-hours');
  const elMins = document.getElementById('cnt-minutes');
  const elSecs = document.getElementById('cnt-seconds');

  if (!elDays) return;

  function pad(n) { return String(Math.floor(n)).padStart(2, '0'); }

  function update() {
    const now   = new Date();
    const diff  = Math.max(0, now - START_DATE); // ms

    const totalSecs = Math.floor(diff / 1000);
    const secs  = totalSecs % 60;
    const totalMins = Math.floor(totalSecs / 60);
    const mins  = totalMins % 60;
    const totalHrs  = Math.floor(totalMins / 60);
    const hrs   = totalHrs % 24;
    const days  = Math.floor(totalHrs / 24);

    elDays.textContent = days;
    elHrs.textContent  = pad(hrs);
    elMins.textContent = pad(mins);
    elSecs.textContent = pad(secs);
  }

  update();
  setInterval(update, 1000);
})();

/* ─────────────────────────────────────────────────────
   4. POLAROID GALLERY + LIGHTBOX
───────────────────────────────────────────────────── */
(function initGallery() {
  const lightbox    = document.getElementById('lightbox');
  const lbBg        = document.getElementById('lightbox-bg');
  const lbImg       = document.getElementById('lightbox-img');
  const lbCaption   = document.getElementById('lightbox-caption');
  const lbClose     = document.getElementById('lightbox-close');

  if (!lightbox) return;

  function openLightbox(polaroid) {
    const imgEl   = polaroid.querySelector('.polaroid-img');
    const caption = polaroid.dataset.caption || '';

    // Clone the image block into lightbox
    lbImg.innerHTML = '';
    if (imgEl) {
      const clone = imgEl.cloneNode(true);
      lbImg.appendChild(clone);
      // Match the gradient
      lbImg.style.background = imgEl.style.background || '';
    }
    lbCaption.textContent = caption;
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    sparkleAt(window.innerWidth / 2, window.innerHeight / 2);
    playTick();
  }

  function closeLightbox() {
    lightbox.classList.add('hidden');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.polaroid').forEach(p => {
    p.addEventListener('click', () => openLightbox(p));
    p.addEventListener('keydown', e => { if (e.key === 'Enter') openLightbox(p); });
    p.setAttribute('role', 'button');
    p.setAttribute('tabindex', '0');
  });

  lbClose.addEventListener('click', closeLightbox);
  lbBg.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLightbox();
  });
})();

/* ─────────────────────────────────────────────────────
   5. ENVELOPE / LETTER
───────────────────────────────────────────────────── */
(function initEnvelope() {
  const wrap  = document.getElementById('envelope-wrap');
  const flap  = document.getElementById('env-flap');
  const paper = document.getElementById('letter-paper');
  if (!wrap) return;

  let opened = false;

  wrap.addEventListener('click', () => {
    if (!opened) {
      opened = true;
      flap.classList.add('open');
      setTimeout(() => {
        paper.classList.add('open');
        sparkleAt(
          wrap.getBoundingClientRect().left + wrap.offsetWidth / 2,
          wrap.getBoundingClientRect().top  + 50
        );
      }, 400);
      playChime();
    }
  });
})();

/* ─────────────────────────────────────────────────────
   6. AUDIO PLAYER
───────────────────────────────────────────────────── */
(function initPlayer() {
  const audio     = document.getElementById('audio');
  const btnPlay   = document.getElementById('btn-play');
  const playIcon  = document.getElementById('play-icon');
  const fill      = document.getElementById('progress-fill');
  const thumb     = document.getElementById('progress-thumb');
  const timeCur   = document.getElementById('time-cur');
  const timeDur   = document.getElementById('time-dur');
  const progressB = document.getElementById('progress-bar');
  const art       = document.querySelector('.player-art');

  if (!audio || !btnPlay) return;

  function fmt(s) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return m + ':' + String(sec).padStart(2, '0');
  }

  function updateProgress() {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    fill.style.width = pct + '%';
    thumb.style.left = pct + '%';
    timeCur.textContent = fmt(audio.currentTime);
  }

  audio.addEventListener('loadedmetadata', () => {
    timeDur.textContent = fmt(audio.duration);
  });
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('ended', () => {
    playIcon.textContent = '▶';
    art.classList.remove('spinning');
  });

  btnPlay.addEventListener('click', () => {
    // If no src, demo behaviour
    if (!audio.src || audio.src === window.location.href) {
      sparkleAt(
        btnPlay.getBoundingClientRect().left + btnPlay.offsetWidth / 2,
        btnPlay.getBoundingClientRect().top  + btnPlay.offsetHeight / 2
      );
      playTick();
      return;
    }
    if (audio.paused) {
      audio.play();
      playIcon.textContent = '⏸';
      art.classList.add('spinning');
    } else {
      audio.pause();
      playIcon.textContent = '▶';
      art.classList.remove('spinning');
    }
  });

  // Seek by clicking progress bar
  progressB.addEventListener('click', e => {
    if (!audio.duration) return;
    const rect = progressB.getBoundingClientRect();
    const pct  = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * audio.duration;
  });
})();

/* ─────────────────────────────────────────────────────
   7. SPARKLE EFFECT (global helper)
───────────────────────────────────────────────────── */
function sparkleAt(cx, cy) {
  const emojis = ['✨','💖','🌸','💕','⭐','💗'];
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('span');
    s.className = 'sparkle';
    s.textContent = emojis[i % emojis.length];
    const ang = (i / 10) * Math.PI * 2;
    const r   = 40 + Math.random() * 60;
    s.style.setProperty('--sx', Math.cos(ang) * r + 'px');
    s.style.setProperty('--sy', Math.sin(ang) * r + 'px');
    s.style.left = cx + 'px';
    s.style.top  = cy + 'px';
    document.body.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  }
}

/* ─────────────────────────────────────────────────────
   8. WEB AUDIO — CLICK SOUNDS
───────────────────────────────────────────────────── */
function playTick() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + .1);
    gain.gain.setValueAtTime(.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .25);
    osc.start(); osc.stop(ctx.currentTime + .25);
  } catch (_) {}
}

function playChime() {
  try {
    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * .12;
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(.12, t + .02);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .4);
      osc.start(t); osc.stop(t + .5);
    });
  } catch (_) {}
}

/* ─────────────────────────────────────────────────────
   9. CLICK-SPARKLE ON EVERY CLICK
───────────────────────────────────────────────────── */
document.addEventListener('click', e => {
  // only on interactive elements for performance
  const tag = e.target.closest('button, .polaroid, .back-btn, .envelope-wrap');
  if (tag) {
    sparkleAt(e.clientX, e.clientY);
    playTick();
  }
});

/* ─────────────────────────────────────────────────────
   10. SCROLL REVEAL
───────────────────────────────────────────────────── */
(function initReveal() {
  const items = document.querySelectorAll(
    '.counter-section, .section-title, .gallery-grid, .polaroid, .envelope-wrap, .player-card, .counter-block'
  );

  items.forEach(el => el.classList.add('reveal'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // stagger children
        const kids = entry.target.querySelectorAll('.reveal');
        kids.forEach((k, i) => {
          setTimeout(() => k.classList.add('visible'), i * 80);
        });
      }
    });
  }, { threshold: 0.12 });

  items.forEach(el => io.observe(el));
})();

/* ─────────────────────────────────────────────────────
   11. PAGE ENTRANCE ANIMATION
───────────────────────────────────────────────────── */
(function pageEntrance() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity .55s ease';
  window.addEventListener('load', () => {
    requestAnimationFrame(() => {
      document.body.style.opacity = '1';
    });
  });
})();
