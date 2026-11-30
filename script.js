
/* Samarth Sharma portfolio interactions */
'use strict';

const PORTFOLIO_CONFIG = Object.freeze({
  resumePath: 'Samarth_Sharma_Resume.pdf',
  resumeFileName: 'Samarth_Sharma_Resume.pdf',
  formSubmitEmail: 'samugsharma1111@gmail.com'
});

const navToggle = document.getElementById('navToggle');
const navPanel = document.getElementById('navLinks')?.closest('.navigation');
const navLinks = document.querySelectorAll('.navigation a[href^="#"]');

function closeMenu() {
  navPanel?.classList.remove('open');
  navToggle?.setAttribute('aria-expanded', 'false');
  navToggle?.setAttribute('aria-label', 'Open navigation');
  document.body.classList.remove('menu-open');
}

navToggle?.addEventListener('click', () => {
  const opening = navToggle.getAttribute('aria-expanded') !== 'true';
  navToggle.setAttribute('aria-expanded', String(opening));
  navToggle.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation');
  navPanel?.classList.toggle('open', opening);
  document.body.classList.toggle('menu-open', opening);
});

navLinks.forEach(link => link.addEventListener('click', closeMenu));

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 760) closeMenu();
});

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();

    target.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth'
    });

    history.replaceState(null, '', href);
  });
});

const backToTop = document.getElementById('backToTop');

function updateScrollUI() {
  backToTop?.classList.toggle('visible', window.scrollY > 500);

  const current = [...document.querySelectorAll('main section[id]')]
    .filter(section => section.getBoundingClientRect().top <= 160)
    .pop()?.id;

  document.querySelectorAll('.navigation a').forEach(link => {
    link.classList.toggle(
      'active',
      link.getAttribute('href') === `#${current}`
    );
  });
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -30px 0px'
  })
  : null;

document.querySelectorAll(
  '.section-heading, .journey-item, .project-card, .cert-card, .skill-category, .working-note, .qualities > div'
).forEach(el => {
  el.classList.add('js-reveal');

  if (revealObserver) {
    revealObserver.observe(el);
  } else {
    el.classList.add('is-visible');
  }
});

const filterButtons = document.querySelectorAll('.filter-btn');
const projectItems = document.querySelectorAll('.project-item');
const projectCount = document.getElementById('projectCount');

filterButtons.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter || 'all';

  filterButtons.forEach(btn => {
    const active = btn === button;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  let shown = 0;

  projectItems.forEach(item => {
    const categories = (item.dataset.category || '').split(/\s+/);
    const visible = filter === 'all' || categories.includes(filter);

    item.classList.toggle('hidden', !visible);

    if (visible) shown++;
  });

  if (projectCount) {
    projectCount.textContent =
      `Showing ${shown} project${shown === 1 ? '' : 's'}`;
  }
}));

const showCertificates = document.getElementById('showCertificates');
const certGrid = document.getElementById('certGrid');

showCertificates?.addEventListener('click', () => {
  const expanded = certGrid.classList.toggle('show-all');

  showCertificates.setAttribute('aria-expanded', String(expanded));

  showCertificates.innerHTML = expanded
    ? 'Show fewer certificates <i class="bi bi-arrow-up-right"></i>'
    : 'Show all certificates <i class="bi bi-arrow-down-right"></i>';
});

document.querySelectorAll('[data-resume-link]').forEach(link => {
  link.href = PORTFOLIO_CONFIG.resumePath;

  if (link.dataset.resumeLink === 'view') {
    link.target = '_blank';
    link.rel = 'noopener';
    link.removeAttribute('download');
  } else {
    link.removeAttribute('target');
    link.setAttribute('download', PORTFOLIO_CONFIG.resumeFileName);
  }
});

const contactForm = document.getElementById('contactForm');

if (contactForm) {
  const submitBtn = document.getElementById('submitBtn');
  const btnText = submitBtn?.querySelector('.btn-text');
  const btnLoader = submitBtn?.querySelector('.btn-loader');
  const formSuccess = document.getElementById('formSuccess');
  const formError = document.getElementById('formError');

  const fields = [
    { id: 'name', check: value => value.trim().length >= 2 },
    {
      id: 'email',
      check: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    },
    { id: 'subject', check: value => value.trim().length >= 3 },
    { id: 'message', check: value => value.trim().length >= 10 }
  ];

  function validateField(field) {
    const input = document.getElementById(field.id);
    const valid = Boolean(input && field.check(input.value));

    input?.classList.toggle('error', !valid);
    input?.setAttribute('aria-invalid', String(!valid));

    return valid;
  }

  contactForm.querySelectorAll('.cf-input').forEach(input => {
    input.addEventListener('input', () => {
      const field = fields.find(item => item.id === input.id);

      if (field) validateField(field);
      if (formError) formError.hidden = true;
    });
  });

  contactForm.addEventListener('submit', async event => {
    event.preventDefault();

    if (formError) formError.hidden = true;
    if (formSuccess) formSuccess.hidden = true;

    const invalid = fields.filter(field => !validateField(field));

    if (invalid.length) {
      document.getElementById(invalid[0].id)?.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (btnText) btnText.hidden = true;
    if (btnLoader) btnLoader.hidden = false;

    try {
      const payload = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        subject: document.getElementById('subject').value.trim(),
        message: document.getElementById('message').value.trim(),
        _captcha: 'false'
      };

      const response = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(PORTFOLIO_CONFIG.formSubmitEmail)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json().catch(() => ({}));

      if (
        !response.ok ||
        !(result.success === true || result.success === 'true')
      ) {
        throw new Error(
          result.message || 'Could not send your message. Please try again.'
        );
      }

      contactForm.reset();

      contactForm.querySelectorAll('.cf-input').forEach(input => {
        input.classList.remove('error');
        input.removeAttribute('aria-invalid');
      });

      if (formSuccess) formSuccess.hidden = false;
    } catch (error) {
      if (formError) {
        formError.textContent =
          error.message || 'Unable to send your message. Please try again.';
        formError.hidden = false;
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (btnText) btnText.hidden = false;
      if (btnLoader) btnLoader.hidden = true;
    }
  });
}

/* ========================================
   SEAMLESS, RESPONSIVE NEWS-STYLE TICKER
   ======================================== */

document.querySelectorAll('.ticker').forEach(ticker => {
  const track = ticker.querySelector('.ticker-track');
  const source = track?.querySelector('.ticker-group');

  if (!track || !source) return;

  let resizeObserver;
  let resizeFallback;

  function setupTicker() {
    // Keep the original sequence and remove previously generated copies.
    track.querySelectorAll('.ticker-group').forEach(group => {
      if (group !== source) group.remove();
    });

    source.removeAttribute('aria-hidden');
    source.style.removeProperty('width');
    source.style.flex = '0 0 auto';

    // Measure the entire original sequence, including its padding.
    const distance = source.getBoundingClientRect().width;
    const tickerWidth = ticker.getBoundingClientRect().width;

    if (!distance || !tickerWidth) return;

    // Add enough copies to cover the viewport and the full travel distance.
    const copyCount = Math.ceil(tickerWidth / distance) + 1;

    for (let i = 1; i < copyCount; i++) {
      const clone = source.cloneNode(true);

      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    }

    // One animation cycle moves exactly one sequence width.
    track.style.setProperty('--ticker-distance', `${distance}px`);

    // Constant speed: 45 pixels per second.
    track.style.setProperty('--ticker-duration', `${distance / 45}s`);
  }

  setupTicker();

  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(() => {
      setupTicker();
    });

    resizeObserver.observe(ticker);
    resizeObserver.observe(source);
  } else {
    resizeFallback = () => setupTicker();
    window.addEventListener('resize', resizeFallback);
  }
});
