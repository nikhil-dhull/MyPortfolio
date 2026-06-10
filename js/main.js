/* ===== THEME MANAGEMENT ===== */
(function initTheme() {
  const saved = localStorage.getItem('ks-theme');
  if (saved) document.documentElement.setAttribute('data-theme', saved);
})();

function toggleTheme() {
  const html = document.documentElement;
  const overlay = document.getElementById('themeOverlay');
  const btn = document.getElementById('themeToggle');
  const current = html.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';

  if (btn && overlay) {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxDist = Math.max(
      Math.hypot(cx, cy),
      Math.hypot(window.innerWidth - cx, cy),
      Math.hypot(cx, window.innerHeight - cy),
      Math.hypot(window.innerWidth - cx, window.innerHeight - cy)
    );
    overlay.style.left = cx + 'px';
    overlay.style.top = cy + 'px';
    overlay.style.width = maxDist * 2 + 'px';
    overlay.style.height = maxDist * 2 + 'px';
    overlay.style.marginLeft = -maxDist + 'px';
    overlay.style.marginTop = -maxDist + 'px';

    overlay.className = 'theme-transition-overlay to-' + next + ' expanding';

    setTimeout(() => {
      html.setAttribute('data-theme', next);
      localStorage.setItem('ks-theme', next);
    }, 300);

    setTimeout(() => {
      overlay.className = 'theme-transition-overlay';
    }, 900);
  } else {
    html.setAttribute('data-theme', next);
    localStorage.setItem('ks-theme', next);
  }
}

/* ===== LOADER COUNTER ===== */
document.body.style.overflow = 'hidden';
const loaderCounter = document.getElementById('loaderCounter');
let loadProgress = 0;
const loadInterval = setInterval(() => {
  loadProgress += Math.random() * 18;
  if (loadProgress > 100) loadProgress = 100;
  if (loaderCounter) loaderCounter.textContent = Math.floor(loadProgress) + '%';
  if (loadProgress >= 100) clearInterval(loadInterval);
}, 120);

window.addEventListener('load', () => {
  loadProgress = 100;
  if (loaderCounter) loaderCounter.textContent = '100%';
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    document.body.style.overflow = 'auto';
    initAll();
  }, 1600);
});

function initAll() {
  initReveal();
  initCounters();
  initProfileGlow();
  initProjectHover();
  
  // Theme Toggle listener
  const toggleBtn = document.getElementById('themeToggle');
  if (toggleBtn) toggleBtn.addEventListener('click', toggleTheme);
}

/* ===== SCROLL PROGRESS BAR ===== */
window.addEventListener('scroll', () => {
  const el = document.getElementById('scrollProgress');
  if (!el) return;
  const h = document.documentElement.scrollHeight - window.innerHeight;
  el.style.width = h > 0 ? (window.scrollY / h * 100) + '%' : '0%';
}, { passive: true });

/* ===== CUSTOM CURSOR WITH TRAIL ===== */
const cursor = document.getElementById('cursor');
const cursorOuter = document.getElementById('cursorOuter');
let mx = 0, my = 0, ox = 0, oy = 0;

if (cursor && cursorOuter) {
  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
  });

  // Smooth follow interpolation (lerp) for the outer ring
  function animateCursor() {
    ox += (mx - ox) * 0.12;
    oy += (my - oy) * 0.12;
    cursorOuter.style.left = ox + 'px';
    cursorOuter.style.top = oy + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Cursor hover expansions
  document.querySelectorAll('a, button, input, textarea, .magnetic, .work-item').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('hovering');
      cursorOuter.classList.add('hovering');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('hovering');
      cursorOuter.classList.remove('hovering');
    });
  });
}

/* ===== MAGNETIC ELEMENTS ===== */
document.querySelectorAll('.magnetic').forEach(el => {
  const strength = parseInt(el.dataset.strength) || 12;
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / rect.width * strength;
    const dy = (e.clientY - cy) / rect.height * strength;
    el.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform = 'translate(0, 0)';
  });
});

/* ===== NAV SHOW/HIDE ON SCROLL ===== */
const nav = document.getElementById('nav');
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const cur = window.scrollY;
  if (nav) {
    nav.classList.toggle('scrolled', cur > 50);
    nav.classList.toggle('hidden', cur > lastScroll && cur > 180);
  }
  lastScroll = cur;
}, { passive: true });

/* ===== SCROLL REVEAL (INTERSECTION OBSERVER) ===== */
function initReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, i * 60);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal, .fade-up').forEach(el => obs.observe(el));
}

/* ===== HERO PROFILE INTERACTIVE GLOW ===== */
function initProfileGlow() {
  const profileContainer = document.getElementById('profileContainer');
  const profileGlow = document.getElementById('profileGlow');
  if (profileContainer && profileGlow) {
    profileContainer.addEventListener('mousemove', (e) => {
      const rect = profileContainer.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      profileGlow.style.left = `${x}px`;
      profileGlow.style.top = `${y}px`;
    });
    profileContainer.addEventListener('mouseleave', () => {
      profileGlow.style.left = '50%';
      profileGlow.style.top = '50%';
    });
  }
}

/* ===== SELECTED WORK HOVER IMAGE PREVIEW ===== */
function initProjectHover() {
  const workSection = document.getElementById('work');
  const hoverPreview = document.getElementById('hoverPreview');
  const hoverPreviewImg = document.getElementById('hoverPreviewImg');
  const workItems = document.querySelectorAll('.work-item');

  if (workSection && hoverPreview && hoverPreviewImg) {
    let px = 0, py = 0; // target mouse coordinates
    let cx = 0, cy = 0; // current interpolated coordinates
    let hoverActive = false;

    workItems.forEach(item => {
      item.addEventListener('mouseenter', () => {
        const imgUrl = item.getAttribute('data-image');
        if (imgUrl) {
          hoverPreviewImg.src = imgUrl;
          hoverPreview.classList.add('active');
          hoverActive = true;
        }
      });
      item.addEventListener('mouseleave', () => {
        hoverPreview.classList.remove('active');
        hoverActive = false;
      });
    });

    window.addEventListener('mousemove', (e) => {
      px = e.clientX;
      py = e.clientY;
    });

    // Lerp follow
    function animatePreview() {
      if (hoverActive) {
        cx += (px - cx) * 0.12;
        cy += (py - cy) * 0.12;
        hoverPreview.style.left = `${cx}px`;
        hoverPreview.style.top = `${cy}px`;
      }
      requestAnimationFrame(animatePreview);
    }
    animatePreview();
  }
}

/* ===== COUNTER DIGIT ANIMATION ===== */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const isDecimal = el.dataset.decimal === 'true';
        const duration = 1500;
        const start = performance.now();
        
        function update(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 4); // Quartic ease out
          const value = eased * target;
          
          el.textContent = isDecimal ? value.toFixed(2) : Math.floor(value) + '+';
          
          if (progress < 1) requestAnimationFrame(update);
          else el.textContent = isDecimal ? target.toFixed(2) : target + '+';
        }
        
        requestAnimationFrame(update);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.1 });
  counters.forEach(el => obs.observe(el));
}

/* ===== SMOOTH SCROLL FOR LINKS ===== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ===== CONTACT FORM SUBMISSION ===== */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');
    const submitLoader = document.getElementById('submitLoader');
    const feedback = document.getElementById('formFeedback');
    const form = e.target;

    btn.disabled = true;
    submitText.style.display = 'none';
    submitLoader.style.display = 'inline';
    feedback.className = 'form-feedback';
    feedback.style.display = 'none';

    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      subject: form.subject.value.trim(),
      message: form.message.value.trim()
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (res.ok && result.success) {
        feedback.textContent = '✓ Message sent! I\'ll get back to you within 24 hours.';
        feedback.className = 'form-feedback success';
        feedback.style.display = 'block';
        form.reset();
      } else {
        throw new Error(result.message || 'Something went wrong.');
      }
    } catch (err) {
      feedback.textContent = '✗ ' + (err.message || 'Failed to send. Please try emailing directly.');
      feedback.className = 'form-feedback error';
      feedback.style.display = 'block';
    } finally {
      btn.disabled = false;
      submitText.style.display = 'inline';
      submitLoader.style.display = 'none';
    }
  });
}
