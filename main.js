/* =========================================
   VISIO SITES – MAIN.JS
   ========================================= */

'use strict';

/* --- NAVIGAATIO --- */

const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
const header    = document.querySelector('.site-header');

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('active', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    hamburger.focus();
  }
});

/* --- HEADER SCROLL-VARJO --- */

const onScroll = () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
};

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* --- FOOTER-VUOSI --- */

const yearEl = document.getElementById('currentYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* --- SCROLL-REVEAL --- */

const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll(
  '.service-card, .pricing-card, .faq-item, .process-step, .about-layout, .contact-layout, .section-header'
).forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = `${(i % 4) * 0.07}s`;
  revealObserver.observe(el);
});

/* --- YHTEYDENOTTOLOMAKE --- */

const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');
const submitBtn   = document.getElementById('submitBtn');

if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();

    if (!validateForm()) return;

    const btnText    = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');

    submitBtn.disabled     = true;
    btnText.style.display  = 'none';
    btnLoading.style.display = 'inline';
    formMessage.className  = 'form-message';
    formMessage.textContent = '';

    try {
      const response = await fetch(contactForm.action, {
        method:  'POST',
        body:    new FormData(contactForm),
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        showMessage('Viesti lähetetty. Vastataan 24 tunnin sisällä arkisin.', 'success');
        contactForm.reset();
      } else {
        const data = await response.json().catch(() => ({}));
        const msg  = data?.errors?.[0]?.message || 'Lähetys epäonnistui. Yritä uudelleen tai ota yhteyttä sähköpostilla.';
        showMessage(msg, 'error');
      }
    } catch {
      showMessage('Verkkovirhe. Tarkista yhteytesi ja yritä uudelleen.', 'error');
    } finally {
      submitBtn.disabled      = false;
      btnText.style.display   = 'inline';
      btnLoading.style.display = 'none';
    }
  });
}

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className   = `form-message ${type}`;
  formMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* --- LOMAKKEEN VALIDOINTI --- */

function validateForm() {
  clearErrors();

  const nimi    = document.getElementById('nimi');
  const email   = document.getElementById('email');
  const viesti  = document.getElementById('viesti');
  let   valid   = true;

  if (!nimi.value.trim()) {
    showFieldError(nimi, 'Kirjoita nimesi.');
    valid = false;
  }

  if (!email.value.trim()) {
    showFieldError(email, 'Kirjoita sähköpostiosoitteesi.');
    valid = false;
  } else if (!isValidEmail(email.value.trim())) {
    showFieldError(email, 'Tarkista sähköpostiosoite.');
    valid = false;
  }

  if (!viesti.value.trim()) {
    showFieldError(viesti, 'Kirjoita viesti.');
    valid = false;
  }

  if (!valid) {
    const firstError = contactForm.querySelector('.field-error');
    if (firstError) firstError.previousElementSibling?.focus();
  }

  return valid;
}

function showFieldError(input, message) {
  input.classList.add('input-error');
  input.setAttribute('aria-invalid', 'true');

  const errorEl = document.createElement('span');
  errorEl.className   = 'field-error';
  errorEl.textContent = message;
  errorEl.setAttribute('role', 'alert');
  errorEl.style.cssText = 'display:block;font-size:0.78rem;color:#f87171;margin-top:0.25rem;';

  input.parentNode.appendChild(errorEl);
}

function clearErrors() {
  contactForm.querySelectorAll('.field-error').forEach(el => el.remove());
  contactForm.querySelectorAll('.input-error').forEach(el => {
    el.classList.remove('input-error');
    el.removeAttribute('aria-invalid');
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* --- INPUT-VIRHETYYLIN POISTO KIRJOITTAESSA --- */

if (contactForm) {
  contactForm.querySelectorAll('input, textarea, select').forEach(input => {
    input.addEventListener('input', () => {
      if (input.classList.contains('input-error')) {
        input.classList.remove('input-error');
        input.removeAttribute('aria-invalid');
        const errorEl = input.parentNode.querySelector('.field-error');
        if (errorEl) errorEl.remove();
      }
    });
  });
}

/* --- AKTIIVINEN NAV-LINKKI SCROLLAUKSEN MUKAAN --- */

const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

const activeObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navItems.forEach(link => {
          const isActive = link.getAttribute('href') === `#${id}`;
          link.classList.toggle('nav-active', isActive);
          link.style.color = isActive ? 'var(--accent-bright)' : '';
        });
      }
    });
  },
  { threshold: 0.35 }
);

sections.forEach(section => activeObserver.observe(section));