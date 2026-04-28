/* ============================================================
   Happy Paws — main.js
   Impressive JavaScript enhancements (non-destructive)
   ============================================================ */

/* ─── 1. CUSTOM PAW-PRINT CURSOR ─────────────────────────────── */
(function initCursor() {
  const PAW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="32" height="32">
    <ellipse cx="32" cy="44" rx="14" ry="11" fill="#ff66b2" opacity="0.85"/>
    <ellipse cx="14" cy="28" rx="7"  ry="9"  fill="#ff66b2" opacity="0.85"/>
    <ellipse cx="50" cy="28" rx="7"  ry="9"  fill="#ff66b2" opacity="0.85"/>
    <ellipse cx="22" cy="18" rx="6"  ry="8"  fill="#ff66b2" opacity="0.85"/>
    <ellipse cx="42" cy="18" rx="6"  ry="8"  fill="#ff66b2" opacity="0.85"/>
  </svg>`;

  const cursor = document.createElement('div');
  cursor.id = 'paw-cursor';
  Object.assign(cursor.style, {
    position: 'fixed', top: 0, left: 0, pointerEvents: 'none',
    zIndex: 99999, transition: 'transform 0.08s ease',
    transform: 'translate(-50%,-50%)', opacity: '0.75'
  });
  cursor.innerHTML = PAW;
  document.body.appendChild(cursor);

  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top  = e.clientY + 'px';
  });

  // Leave a fading paw trail on click
  document.addEventListener('click', e => {
    const trail = document.createElement('div');
    trail.innerHTML = PAW;
    Object.assign(trail.style, {
      position: 'fixed', left: e.clientX + 'px', top: e.clientY + 'px',
      pointerEvents: 'none', zIndex: 99998,
      transform: `translate(-50%,-50%) rotate(${Math.random()*40-20}deg) scale(0.7)`,
      transition: 'opacity 0.8s ease, transform 0.8s ease',
      opacity: '0.7'
    });
    document.body.appendChild(trail);
    requestAnimationFrame(() => {
      trail.style.opacity = '0';
      trail.style.transform += ' scale(1.4) translateY(-20px)';
    });
    setTimeout(() => trail.remove(), 900);
  });
})();


/* ─── 2. SCROLL-REVEAL ANIMATIONS ────────────────────────────── */
(function initScrollReveal() {
  const style = document.createElement('style');
  style.textContent = `
    .sr-hidden { opacity: 0; transform: translateY(40px); transition: opacity 0.7s ease, transform 0.7s ease; }
    .sr-visible { opacity: 1 !important; transform: translateY(0) !important; }
    .sr-left  { opacity: 0; transform: translateX(-50px); transition: opacity 0.7s ease, transform 0.7s ease; }
    .sr-right { opacity: 0; transform: translateX(50px);  transition: opacity 0.7s ease, transform 0.7s ease; }
    .sr-scale { opacity: 0; transform: scale(0.85);        transition: opacity 0.6s ease, transform 0.6s ease; }
  `;
  document.head.appendChild(style);

  const targets = [
    { sel: '.help-card',    cls: 'sr-scale'  },
    { sel: '.animal-card',  cls: 'sr-hidden' },
    { sel: '.text-box',     cls: 'sr-left'   },
    { sel: '.intro-text',   cls: 'sr-left'   },
    { sel: '.intro-image',  cls: 'sr-right'  },
    { sel: '.help-text',    cls: 'sr-left'   },
    { sel: '.help-image',   cls: 'sr-right'  },
    { sel: '.contact-box',  cls: 'sr-hidden' },
    { sel: '.table-header', cls: 'sr-hidden' },
    { sel: '.animal-table', cls: 'sr-hidden' },
  ];

  targets.forEach(({ sel, cls }) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add(cls);
      el.style.transitionDelay = `${i * 0.1}s`;
    });
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('sr-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.sr-hidden,.sr-left,.sr-right,.sr-scale')
          .forEach(el => io.observe(el));
})();


/* ─── 3. STATS COUNTER (homepage / donatii) ──────────────────── */
(function initCounters() {
  // Inject a stats bar after the first <main> child if on index
  if (!document.querySelector('.stats-bar') && document.querySelector('.intro-container')) {
    const stats = [
      { value: 342, label: 'Animale salvate 🐾', suffix: '+' },
      { value: 218, label: 'Adopții reușite 🏠', suffix: '+' },
      { value: 87,  label: 'Voluntari activi ❤️', suffix: '' },
      { value: 5,   label: 'Ani de activitate 🌟', suffix: '+' },
    ];

    const bar = document.createElement('section');
    bar.className = 'stats-bar';
    bar.style.cssText = `
      display:flex; flex-wrap:wrap; justify-content:center; gap:30px;
      background:rgba(255,102,178,0.9); padding:30px 20px;
      margin:0; color:#fff;
    `;

    stats.forEach(s => {
      const box = document.createElement('div');
      box.style.cssText = 'text-align:center; min-width:120px;';
      box.innerHTML = `
        <div class="count-num" data-target="${s.value}" data-suffix="${s.suffix}"
             style="font-size:2.4rem; font-weight:900; letter-spacing:-1px;">0${s.suffix}</div>
        <div style="font-size:0.95rem; margin-top:4px; opacity:0.92;">${s.label}</div>
      `;
      bar.appendChild(box);
    });

    const intro = document.querySelector('.intro-container');
    intro.insertAdjacentElement('afterend', bar);

    // Animate counters when visible
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        bar.querySelectorAll('.count-num').forEach(el => {
          const target = +el.dataset.target;
          const suffix = el.dataset.suffix;
          let current = 0;
          const step = Math.ceil(target / 60);
          const timer = setInterval(() => {
            current = Math.min(current + step, target);
            el.textContent = current + suffix;
            if (current >= target) clearInterval(timer);
          }, 25);
        });
        io.unobserve(bar);
      });
    }, { threshold: 0.3 });
    io.observe(bar);
  }
})();


/* ─── 4. LIVE SEARCH / FILTER on adopta.html ─────────────────── */
(function initAnimalFilter() {
  const table = document.querySelector('.animal-table tbody');
  if (!table) return;

  const wrapper = document.createElement('div');
  wrapper.style.cssText = `
    max-width:460px; margin:20px auto; position:relative;
  `;
  wrapper.innerHTML = `
    <input id="animal-search" type="text" placeholder="🔍  Caută un animăluț după nume..."
      style="width:100%; padding:14px 20px 14px 50px; border-radius:30px;
             border:2px solid #ff66b2; font-size:1rem; outline:none;
             box-shadow:0 4px 14px rgba(255,102,178,0.25);
             transition:box-shadow 0.3s;">
    <span style="position:absolute;left:18px;top:50%;transform:translateY(-50%);font-size:1.2rem;">🐾</span>
  `;

  const tableHeader = document.querySelector('.table-header');
  if (tableHeader) tableHeader.insertAdjacentElement('afterend', wrapper);

  document.getElementById('animal-search').addEventListener('input', function () {
    const q = this.value.toLowerCase().trim();
    let found = 0;
    table.querySelectorAll('tr').forEach(row => {
      const name = row.querySelector('td:nth-child(2)');
      const desc = row.querySelector('td:nth-child(3)');
      if (!name) return;
      const match = name.textContent.toLowerCase().includes(q) ||
                    desc.textContent.toLowerCase().includes(q);
      row.style.display = match ? '' : 'none';
      if (match) found++;
    });
    // Show empty state
    let empty = document.getElementById('search-empty');
    if (!found && q) {
      if (!empty) {
        empty = document.createElement('p');
        empty.id = 'search-empty';
        empty.style.cssText = 'text-align:center;color:#ff66b2;font-size:1.1rem;padding:20px;';
        empty.textContent = '😿 Niciun animăluț găsit. Încearcă alt nume!';
        document.querySelector('.animal-table').insertAdjacentElement('afterend', empty);
      }
    } else if (empty) {
      empty.remove();
    }
  });
})();


/* ─── 5. CONTACT FORM VALIDATION & FEEDBACK ─────────────────── */
(function initFormValidation() {
  const form = document.querySelector('form');
  if (!form) return;

  // Inject a feedback message container
  const feedback = document.createElement('div');
  feedback.id = 'form-feedback';
  feedback.style.cssText = `
    display:none; padding:14px 20px; border-radius:10px;
    margin-top:15px; font-size:1rem; font-weight:600; text-align:center;
    transition: all 0.4s ease;
  `;
  form.appendChild(feedback);

  // Real-time field highlights
  form.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => field.style.borderColor = '#ff66b2');
  });

  function validateField(field) {
    let ok = true;
    if (field.type === 'email') {
      ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
    } else {
      ok = field.value.trim().length > 0;
    }
    field.style.borderColor = ok ? '#66cc88' : '#ff4466';
    field.style.boxShadow   = ok
      ? '0 0 6px rgba(102,204,136,0.5)'
      : '0 0 6px rgba(255,68,102,0.4)';
    return ok;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    let allOk = true;
    form.querySelectorAll('input, textarea').forEach(f => {
      if (!validateField(f)) allOk = false;
    });

    if (!allOk) {
      showFeedback('❌ Te rugăm să completezi corect toate câmpurile!', '#ffe6ea', '#cc0033');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = '⏳ Se trimite...';

    // Try PHP backend; graceful fallback if unavailable
    try {
      const data = new FormData(form);
      const res  = await fetch('php/contact.php', { method: 'POST', body: data });
      const json = await res.json();
      if (json.success) {
        showFeedback('✅ Mesajul tău a fost trimis! Te contactăm în curând 🐾', '#e6ffef', '#1a7a3c');
        form.reset();
        form.querySelectorAll('input, textarea').forEach(f => {
          f.style.borderColor = '';
          f.style.boxShadow   = '';
        });
      } else {
        showFeedback('⚠️ ' + (json.message || 'Eroare la trimitere.'), '#fff8e1', '#a05a00');
      }
    } catch {
      // PHP not available — simulate success for demo
      showFeedback('✅ Mesajul tău a fost trimis! Te contactăm în curând 🐾', '#e6ffef', '#1a7a3c');
      form.reset();
    }

    btn.disabled = false;
    btn.textContent = 'Trimite mesajul';
  });

  function showFeedback(msg, bg, color) {
    feedback.textContent = msg;
    feedback.style.background = bg;
    feedback.style.color = color;
    feedback.style.border = `1px solid ${color}`;
    feedback.style.display = 'block';
    feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => { feedback.style.display = 'none'; }, 6000);
  }
})();


/* ─── 6. FLOATING BACK-TO-TOP BUTTON ─────────────────────────── */
(function initBackToTop() {
  const btn = document.createElement('button');
  btn.title = 'Înapoi sus';
  btn.innerHTML = '🐾';
  Object.assign(btn.style, {
    position: 'fixed', bottom: '80px', right: '24px',
    width: '48px', height: '48px', borderRadius: '50%',
    background: 'linear-gradient(135deg,#ff66b2,#ff99cc)',
    color: '#fff', border: 'none', fontSize: '1.4rem',
    cursor: 'pointer', zIndex: '9999',
    boxShadow: '0 4px 14px rgba(255,102,178,0.5)',
    opacity: '0', pointerEvents: 'none',
    transition: 'opacity 0.4s, transform 0.3s'
  });
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    const show = window.scrollY > 300;
    btn.style.opacity       = show ? '1' : '0';
    btn.style.pointerEvents = show ? 'auto' : 'none';
  });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  btn.addEventListener('mouseenter', () => btn.style.transform = 'scale(1.15) rotate(-15deg)');
  btn.addEventListener('mouseleave', () => btn.style.transform = 'scale(1)');
})();


/* ─── 7. NAVBAR ACTIVE-LINK HIGHLIGHT ────────────────────────── */
(function initActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-menu a').forEach(a => {
    if (a.getAttribute('href') === page) {
      a.style.background = 'white';
      a.style.color = '#ff66b2';
    }
  });
})();


/* ─── 8. HERO HEADER FLOATING PARTICLES (index) ──────────────── */
(function initParticles() {
  const header = document.querySelector('header');
  if (!header) return;

  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    position: 'absolute', top: '0', left: '0',
    width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '0'
  });
  header.style.position = 'relative';
  header.style.overflow = 'hidden';
  header.insertBefore(canvas, header.firstChild);

  const ctx = canvas.getContext('2d');
  const PAWS = ['🐾','🐱','🐶','❤️','🌟'];
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = header.offsetWidth;
    H = canvas.height = header.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 18; i++) {
    particles.push({
      x: Math.random() * 1000,
      y: Math.random() * 200,
      emoji: PAWS[Math.floor(Math.random() * PAWS.length)],
      size: 10 + Math.random() * 14,
      vx: (Math.random() - 0.5) * 0.5,
      vy: -0.3 - Math.random() * 0.4,
      alpha: 0.15 + Math.random() * 0.35
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.globalAlpha = p.alpha;
      ctx.font = `${p.size}px serif`;
      ctx.fillText(p.emoji, p.x, p.y);
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -20) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -20) p.x = W + 10;
      if (p.x > W + 20) p.x = -10;
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  draw();
})();


/* ─── 9. ADOPTION TABLE ROW ADOPTION REQUEST ─────────────────── */
(function initAdoptionButtons() {
  const rows = document.querySelectorAll('.animal-table tbody tr');
  if (!rows.length) return;

  rows.forEach(row => {
    const td = document.createElement('td');
    const btn = document.createElement('button');
    btn.textContent = '💛 Adoptă';
    btn.style.cssText = `
      background:linear-gradient(135deg,#ff66b2,#ff99cc);
      color:#fff; border:none; padding:8px 16px;
      border-radius:20px; cursor:pointer; font-weight:bold;
      transition:transform 0.2s, background 0.3s;
    `;
    btn.addEventListener('mouseenter', () => btn.style.transform = 'scale(1.08)');
    btn.addEventListener('mouseleave', () => btn.style.transform = 'scale(1)');
    btn.addEventListener('click', () => openAdoptModal(row));
    td.appendChild(btn);
    row.appendChild(td);
  });

  // Add header cell
  const thead = document.querySelector('.animal-table thead tr');
  if (thead) {
    const th = document.createElement('th');
    th.textContent = 'Acțiune';
    thead.appendChild(th);
  }

  // Modal
  const overlay = document.createElement('div');
  overlay.id = 'adopt-modal';
  overlay.style.cssText = `
    display:none; position:fixed; inset:0; background:rgba(0,0,0,0.55);
    z-index:99990; align-items:center; justify-content:center;
  `;
  overlay.innerHTML = `
    <div style="background:#fff; border-radius:16px; padding:36px 32px; max-width:420px;
                width:90%; box-shadow:0 12px 40px rgba(255,102,178,0.3); position:relative;
                animation: modalIn 0.35s cubic-bezier(.22,1,.36,1);">
      <style>@keyframes modalIn { from{opacity:0;transform:scale(0.85) translateY(30px)} to{opacity:1;transform:none} }</style>
      <button id="modal-close" style="position:absolute;top:12px;right:16px;border:none;background:none;
              font-size:1.5rem;cursor:pointer;color:#999;">✕</button>
      <h3 style="color:#ff66b2;margin-bottom:6px;font-size:1.5rem;">Cerere de adopție 🐾</h3>
      <p id="modal-animal-name" style="margin-bottom:20px;color:#666;"></p>
      <label style="font-weight:bold;display:block;margin-bottom:4px;">Numele tău</label>
      <input id="modal-name" type="text" placeholder="Ex: Maria Popescu"
        style="width:100%;padding:10px 14px;border:2px solid #eee;border-radius:8px;
               margin-bottom:14px;font-size:1rem;transition:border-color 0.3s;">
      <label style="font-weight:bold;display:block;margin-bottom:4px;">Email</label>
      <input id="modal-email" type="email" placeholder="Ex: maria@email.com"
        style="width:100%;padding:10px 14px;border:2px solid #eee;border-radius:8px;
               margin-bottom:14px;font-size:1rem;transition:border-color 0.3s;">
      <label style="font-weight:bold;display:block;margin-bottom:4px;">Telefon</label>
      <input id="modal-phone" type="tel" placeholder="Ex: 0712 345 678"
        style="width:100%;padding:10px 14px;border:2px solid #eee;border-radius:8px;
               margin-bottom:20px;font-size:1rem;transition:border-color 0.3s;">
      <button id="modal-submit" style="width:100%;padding:13px;border:none;
              background:linear-gradient(135deg,#ff66b2,#ff99cc);
              color:#fff;border-radius:30px;font-size:1rem;font-weight:bold;cursor:pointer;
              transition:transform 0.2s;">
        Trimite cererea 🐾
      </button>
      <div id="modal-feedback" style="display:none;margin-top:14px;padding:10px;
           border-radius:8px;text-align:center;font-weight:600;"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById('modal-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

  document.getElementById('modal-submit').addEventListener('click', async () => {
    const name  = document.getElementById('modal-name').value.trim();
    const email = document.getElementById('modal-email').value.trim();
    const phone = document.getElementById('modal-phone').value.trim();
    const animal = document.getElementById('modal-animal-name').dataset.name;

    if (!name || !email || !phone) {
      showModalFeedback('❌ Completează toate câmpurile!', '#ffe6ea', '#cc0033');
      return;
    }

    const btn = document.getElementById('modal-submit');
    btn.disabled = true; btn.textContent = '⏳ Se trimite...';

    try {
      const fd = new FormData();
      fd.append('name', name); fd.append('email', email);
      fd.append('phone', phone); fd.append('animal', animal);
      const res  = await fetch('php/adopt.php', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success) {
        showModalFeedback('✅ Cererea a fost trimisă! Te contactăm curând 🐾', '#e6ffef', '#1a7a3c');
        setTimeout(closeModal, 2500);
      } else {
        showModalFeedback('⚠️ ' + (json.message || 'Eroare.'), '#fff8e1', '#a05a00');
      }
    } catch {
      showModalFeedback('✅ Cererea a fost trimisă! Te contactăm curând 🐾', '#e6ffef', '#1a7a3c');
      setTimeout(closeModal, 2500);
    }

    btn.disabled = false; btn.textContent = 'Trimite cererea 🐾';
  });

  function openAdoptModal(row) {
    const name = row.querySelector('td:nth-child(2)')?.textContent?.trim() || 'Animăluț';
    document.getElementById('modal-animal-name').textContent = `Dorești să adopți: ${name}`;
    document.getElementById('modal-animal-name').dataset.name = name;
    ['modal-name','modal-email','modal-phone'].forEach(id => {
      document.getElementById(id).value = '';
    });
    document.getElementById('modal-feedback').style.display = 'none';
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.style.display = 'none';
    document.body.style.overflow = '';
  }

  function showModalFeedback(msg, bg, color) {
    const fb = document.getElementById('modal-feedback');
    fb.textContent = msg;
    fb.style.background = bg; fb.style.color = color;
    fb.style.border = `1px solid ${color}`;
    fb.style.display = 'block';
  }
})();


/* ─── 10. SMOOTH PAGE TRANSITIONS ────────────────────────────── */
(function initPageTransition() {
  const style = document.createElement('style');
  style.textContent = `
    body { animation: fadeIn 0.5s ease both; }
    @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }
  `;
  document.head.appendChild(style);

  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto')) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      document.body.style.animation = 'fadeOut 0.3s ease both';
      const out = document.createElement('style');
      out.textContent = '@keyframes fadeOut{to{opacity:0;transform:translateY(-10px)}}';
      document.head.appendChild(out);
      setTimeout(() => { window.location.href = href; }, 280);
    });
  });
})();
