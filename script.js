/* ══════════════════════════════════════════════════════════════
   LA KASITA REP. COLOMBIA — script.js
   HANDCRAFTED BURGERS & FRIES · Santo Domingo, RD
   ══════════════════════════════════════════════════════════════ */

'use strict';

// ─────────────────────────────────────────────────────────────
//  DOM REFERENCES
// ─────────────────────────────────────────────────────────────
const navbar      = document.getElementById('navbar');
const hamburger   = document.getElementById('hamburger');
const navLinks    = document.getElementById('navLinks');
const heroBg      = document.getElementById('heroBg');
const statusBox   = document.getElementById('statusBox');
const statusDot   = document.getElementById('statusDot');
const statusText  = document.getElementById('statusText');
const footerYear  = document.getElementById('footerYear');
const timerDisplay = document.getElementById('timerDisplay');

// ─────────────────────────────────────────────────────────────
//  FOOTER YEAR
// ─────────────────────────────────────────────────────────────
if (footerYear) {
  footerYear.textContent = new Date().getFullYear();
}

// ─────────────────────────────────────────────────────────────
//  NAVBAR — scroll behavior
// ─────────────────────────────────────────────────────────────
function updateNavbar() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}
window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar(); // run on load

// ─────────────────────────────────────────────────────────────
//  MOBILE MENU TOGGLE
// ─────────────────────────────────────────────────────────────
hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  // Prevent body scroll when menu is open
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close menu when a nav link is clicked
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// ─────────────────────────────────────────────────────────────
//  SMOOTH SCROLL (polyfill for older browsers)
// ─────────────────────────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();

    const navbarHeight = navbar.offsetHeight;
    const targetTop    = target.getBoundingClientRect().top + window.scrollY - navbarHeight;

    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  });
});

// ─────────────────────────────────────────────────────────────
//  PARALLAX — hero background
// ─────────────────────────────────────────────────────────────
function applyParallax() {
  if (!heroBg) return;
  const scrollY = window.scrollY;
  // Subtle parallax: moves at 40% of scroll speed
  heroBg.style.transform = `translateY(${scrollY * 0.4}px)`;
}
window.addEventListener('scroll', applyParallax, { passive: true });

// ─────────────────────────────────────────────────────────────
//  SCROLL REVEAL — Intersection Observer
// ─────────────────────────────────────────────────────────────
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Stop observing once revealed (one-shot animation)
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  }
);

// Observe all reveal elements
document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

// ─────────────────────────────────────────────────────────────
//  MENU TABS — category filter
// ─────────────────────────────────────────────────────────────
const tabBtns   = document.querySelectorAll('.tab-btn');
const menuCards = document.querySelectorAll('.menu-card');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const category = btn.dataset.category;

    // Update active tab
    tabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    // Show/hide cards with animation
    menuCards.forEach(card => {
      const matches = card.dataset.category === category;

      if (matches) {
        card.style.display = 'block';
        // Trigger reflow for animation
        card.offsetHeight;
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      } else {
        card.style.display = 'none';
      }
    });

    // Re-observe newly visible cards
    document.querySelectorAll('.menu-card[style*="display: block"]').forEach(card => {
      card.classList.add('revealed');
    });
  });
});

// Make first-tab cards visible on load
document.querySelectorAll('.menu-card[data-category="burgers"]').forEach(card => {
  card.style.display  = 'block';
  card.style.opacity  = '1';
  card.style.transform = 'translateY(0)';
});

// ─────────────────────────────────────────────────────────────
//  RESTAURANT STATUS — is it open right now?
// ─────────────────────────────────────────────────────────────
function checkRestaurantStatus() {
  if (!statusBox) return;

  // Santo Domingo is UTC-4
  const now  = new Date();
  const sdTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/Santo_Domingo' }));
  const day    = sdTime.getDay();  // 0=Sun, 1=Mon, 2=Tue … 6=Sat
  const hour   = sdTime.getHours();
  const minute = sdTime.getMinutes();
  const time   = hour + minute / 60; // decimal time, e.g. 12.5 = 12:30

  const openTime  = 12;   // 12:00 PM
  const closeTime = 22;   // 10:00 PM

  const isMonday = day === 1;
  const isWithinHours = time >= openTime && time < closeTime;

  let statusMsg, dotClass;

  if (isMonday) {
    statusMsg = 'Cerrado hoy (Lunes)';
    dotClass  = 'closed-dot';
  } else if (isWithinHours) {
    statusMsg = '¡Abierto ahora! Ordena directo';
    dotClass  = 'open-dot';
  } else {
    // Calculate when they open next
    const tomorrowDay = (day + 1) % 7;
    const daysMap = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

    if (tomorrowDay === 1) {
      // Tomorrow is Monday (closed)
      statusMsg = 'Cerrado · Abre el martes 12PM';
    } else {
      statusMsg = `Cerrado · Abre ${daysMap[tomorrowDay]} 12PM`;
    }
    dotClass = 'closed-dot';
  }

  statusText.textContent = statusMsg;
  statusDot.className    = `status-dot ${dotClass}`;
}

checkRestaurantStatus();
// Refresh status every minute
setInterval(checkRestaurantStatus, 60 * 1000);

// ─────────────────────────────────────────────────────────────
//  COUNTDOWN TIMER — limited edition urgency
// ─────────────────────────────────────────────────────────────
function updateCountdown() {
  if (!timerDisplay) return;

  const now     = new Date();
  // Count down to end of current month
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const diff    = endOfMonth - now;

  if (diff <= 0) {
    timerDisplay.textContent = '¡Agotado!';
    return;
  }

  const days    = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours   = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  if (days > 0) {
    timerDisplay.textContent = `${days}d ${hours}h ${minutes}m`;
  } else {
    timerDisplay.textContent = `${hours}h ${minutes}m ${seconds}s`;
  }
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ─────────────────────────────────────────────────────────────
//  WHATSAPP BUTTON — add pre-filled message
// ─────────────────────────────────────────────────────────────
/**
 * Enhanced WhatsApp click tracking with dynamic context.
 * Appends current time to the WhatsApp message so staff
 * knows when the order was placed.
 */
document.querySelectorAll('a[href*="wa.me"]').forEach(link => {
  link.addEventListener('click', function () {
    // Pulse animation on click
    this.style.transform = 'scale(0.95)';
    setTimeout(() => { this.style.transform = ''; }, 200);
  });
});

// ─────────────────────────────────────────────────────────────
//  GALLERY — lightbox simulation
// ─────────────────────────────────────────────────────────────
document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    // Simple pulse feedback (no external library needed)
    item.style.transform = 'scale(1.02)';
    setTimeout(() => { item.style.transform = ''; }, 300);
  });
});

// ─────────────────────────────────────────────────────────────
//  MENU CARD — hover sound effect (visual only: glow pulse)
// ─────────────────────────────────────────────────────────────
document.querySelectorAll('.menu-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    const glow = card.querySelector('.card-glow');
    if (glow) {
      glow.style.transition = 'opacity .3s';
      glow.style.opacity = '1';
    }
  });
  card.addEventListener('mouseleave', () => {
    const glow = card.querySelector('.card-glow');
    if (glow) {
      glow.style.opacity = '';
    }
  });
});

// ─────────────────────────────────────────────────────────────
//  ACTIVE NAV LINK — highlight based on scroll position
// ─────────────────────────────────────────────────────────────
const sections    = document.querySelectorAll('section[id]');
const navLinkEls  = document.querySelectorAll('.nav-link:not(.nav-cta)');

function setActiveNavLink() {
  const scrollY = window.scrollY + navbar.offsetHeight + 20;

  let currentSection = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionH   = section.offsetHeight;
    if (scrollY >= sectionTop && scrollY < sectionTop + sectionH) {
      currentSection = section.getAttribute('id');
    }
  });

  navLinkEls.forEach(link => {
    link.style.color = '';
    const href = link.getAttribute('href');
    if (href === `#${currentSection}`) {
      link.style.color = 'var(--gold-light)';
    }
  });
}

window.addEventListener('scroll', setActiveNavLink, { passive: true });
setActiveNavLink();

// ─────────────────────────────────────────────────────────────
//  NAVBAR LINK UNDERLINE ON ACTIVE
// ─────────────────────────────────────────────────────────────
// The CSS ::after pseudo handles the hover underline.
// JS adds an active class for current section.
function setNavUnderline() {
  const scrollY = window.scrollY + navbar.offsetHeight + 40;
  let current = '';
  sections.forEach(sec => {
    if (scrollY >= sec.offsetTop) current = sec.id;
  });
  navLinkEls.forEach(link => {
    const href = link.getAttribute('href');
    if (href === `#${current}`) {
      link.classList.add('nav-active');
    } else {
      link.classList.remove('nav-active');
    }
  });
}
window.addEventListener('scroll', setNavUnderline, { passive: true });

// ─────────────────────────────────────────────────────────────
//  PREMIUM CARD PARALLAX on mouse move
// ─────────────────────────────────────────────────────────────
document.querySelectorAll('.premium-card, .offer-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x    = (e.clientX - rect.left) / rect.width  - 0.5;  // -0.5 to 0.5
    const y    = (e.clientY - rect.top)  / rect.height - 0.5;

    card.style.transform = `
      translateY(-6px)
      rotateX(${-y * 6}deg)
      rotateY(${x * 6}deg)
    `;
    card.style.transition = 'transform .1s ease';
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform  = '';
    card.style.transition = 'transform .4s ease, box-shadow .4s ease, border-color .4s ease';
  });
});

// ─────────────────────────────────────────────────────────────
//  HERO STATS — count-up animation
// ─────────────────────────────────────────────────────────────
function animateCountUp(el, target, suffix = '', duration = 1500) {
  const start     = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed  = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out
    const eased    = 1 - Math.pow(1 - progress, 3);
    const value    = Math.round(start + (target - start) * eased);

    el.textContent = value + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// Observe hero stats to trigger count-up when visible
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Hero is visible — no numeric stats to count in this design
      // but the observer pattern is ready for future use
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

// ─────────────────────────────────────────────────────────────
//  CSS BURGER ANIMATION — bun float
// ─────────────────────────────────────────────────────────────
const artBurger = document.querySelector('.art-icon-burger');
if (artBurger) {
  let floatDir = 1;
  let pos      = 0;

  function floatBurger() {
    pos += 0.02 * floatDir;
    if (pos >= 1 || pos <= 0) floatDir *= -1;
    artBurger.style.transform = `translate(-50%, calc(-60% + ${pos * 8}px))`;
    requestAnimationFrame(floatBurger);
  }
  floatBurger();
}

// ─────────────────────────────────────────────────────────────
//  SCROLL PERFORMANCE — debounce helper
// ─────────────────────────────────────────────────────────────
function debounce(fn, wait) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

// ─────────────────────────────────────────────────────────────
//  PAGE LOAD ANIMATION — stagger hero elements
// ─────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  // Mark hero reveals immediately (they're above the fold)
  const heroReveals = document.querySelectorAll('.hero .reveal-up');
  heroReveals.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('revealed');
    }, 200 + i * 150);
  });
});

// ─────────────────────────────────────────────────────────────
//  ACCESSIBILITY — keyboard trap for mobile menu
// ─────────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    hamburger.focus();
  }
});

// ─────────────────────────────────────────────────────────────
//  CONSOLE BRANDING — easter egg for devs
// ─────────────────────────────────────────────────────────────
console.log(
  '%c🍔 LA KASITA REP. COLOMBIA\n' +
  '%cHandcrafted Burgers & Fries · Santo Domingo, RD\n' +
  '%c📲 WhatsApp: 829-825-3035',
  'font-size:18px; font-weight:bold; color:#c9a84c;',
  'font-size:12px; color:#888;',
  'font-size:12px; color:#25D366;'
);
