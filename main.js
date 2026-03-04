/* ============================================
   MASS INSTITUTE – Main JavaScript
   ============================================ */

(function () {
  'use strict';

  // ── DOM Helpers ──
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  // ── Shared Data Store ──
  let courseData = null;

  // ── Load Course Data ──
  async function loadCourseData() {
    try {
      const res = await fetch('data/courses.json');
      courseData = await res.json();
      return courseData;
    } catch (e) {
      console.error('Failed to load course data:', e);
      return null;
    }
  }

  // ── Sticky Header ──
  function initStickyHeader() {
    const header = $('.header');
    if (!header) return;

    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      header.classList.toggle('scrolled', scrollY > 60);
      lastScroll = scrollY;
    }, { passive: true });
  }

  // ── Mobile Navigation ──
  function initMobileNav() {
    const hamburger = $('.hamburger');
    const nav = $('.nav');
    if (!hamburger || !nav) return;

    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      nav.classList.toggle('open');
      document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });

    // Close on link click
    $$('.nav__link', nav).forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        nav.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // ── Active Nav Link ──
  function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    $$('.nav__link').forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  }

  // ── Scroll Reveal Animations ──
  function initScrollReveal() {
    const reveals = $$('.reveal, .reveal-left, .reveal-right, .reveal-scale');
    if (!reveals.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(el => observer.observe(el));
  }

  // ── Counter Animation ──
  function initCounters() {
    const counters = $$('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
  }

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  // ── Hero Particles ──
  function initHeroParticles() {
    const container = $('.hero__particles');
    if (!container) return;

    for (let i = 0; i < 30; i++) {
      const particle = document.createElement('div');
      particle.className = 'hero__particle';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.top = Math.random() * 100 + '%';
      particle.style.setProperty('--tx', (Math.random() - 0.5) * 200 + 'px');
      particle.style.setProperty('--ty', (Math.random() - 0.5) * 200 + 'px');
      particle.style.animationDelay = Math.random() * 15 + 's';
      particle.style.animationDuration = 10 + Math.random() * 10 + 's';
      container.appendChild(particle);
    }
  }

  // ── Back To Top ──
  function initBackToTop() {
    const btn = $('.back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ── Course Tabs (Courses Page) ──
  function initCourseTabs() {
    const tabs = $$('.courses-tab');
    const grid = $('.courses-grid');
    if (!tabs.length || !grid) return;

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const branch = tab.dataset.branch;
        renderCourses(branch);
      });
    });
  }

  // ── Render Course Cards ──
  function renderCourses(branchId) {
    const grid = $('.courses-grid');
    if (!grid || !courseData) return;

    let courses = [];
    if (branchId === 'all') {
      courseData.branches.forEach(b => {
        b.courses.forEach(c => courses.push({ ...c, branchName: b.name }));
      });
    } else {
      const branch = courseData.branches.find(b => b.id === branchId);
      if (branch) {
        branch.courses.forEach(c => courses.push({ ...c, branchName: branch.name }));
      }
    }

    grid.innerHTML = courses.map((course, i) => `
      <div class="course-card reveal" style="transition-delay: ${i * 80}ms">
        <div class="course-card__header">
          <div class="course-card__icon">${course.icon}</div>
          <h3 class="course-card__title">${course.title}</h3>
        </div>
        <div class="course-card__meta">
          <span class="course-card__meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            ${course.duration}
          </span>
          <span class="course-card__meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
            ${course.eligibility}
          </span>
        </div>
        <div class="course-card__body">
          <p class="course-card__desc">${course.description}</p>
          <div class="course-card__careers">
            <div class="course-card__careers-title">Career Opportunities</div>
            <div class="course-card__careers-list">
              ${course.careers.map(c => `<span class="career-tag">${c}</span>`).join('')}
            </div>
          </div>
        </div>
        <div class="course-card__footer">
          <button class="btn btn--primary btn--sm course-card__apply-btn" onclick="openRegistration('${course.title}')">Apply Now</button>
        </div>
      </div>
    `).join('');

    // Re-observe for animation
    setTimeout(() => {
      $$('.course-card.reveal', grid).forEach(el => {
        const observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1 });
        observer.observe(el);
      });
    }, 50);
  }

  // ── Registration Modal ──
  window.openRegistration = function (courseName) {
    const overlay = $('.modal-overlay');
    if (!overlay) return;

    const courseSelect = $('#reg-course');
    if (courseSelect && courseName) {
      // Try to find matching option
      const options = $$('option', courseSelect);
      options.forEach(opt => {
        if (opt.value === courseName || opt.textContent.includes(courseName)) {
          opt.selected = true;
        }
      });
    }

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  window.closeRegistration = function () {
    const overlay = $('.modal-overlay');
    if (!overlay) return;
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  function initModal() {
    const overlay = $('.modal-overlay');
    if (!overlay) return;

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeRegistration();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeRegistration();
    });
  }

  // ── Populate Registration Select ──
  function populateRegistrationCourses() {
    const select = $('#reg-course');
    if (!select || !courseData) return;

    select.innerHTML = '<option value="">-- Select a Course --</option>';
    courseData.branches.forEach(branch => {
      const group = document.createElement('optgroup');
      group.label = branch.name;
      branch.courses.forEach(course => {
        const opt = document.createElement('option');
        opt.value = course.title;
        opt.textContent = course.title;
        group.appendChild(opt);
      });
      select.appendChild(group);
    });
  }

  // ── Contact Form ──
  function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('✅', 'Thank you! Your message has been sent. We will contact you shortly.');
      form.reset();
    });
  }

  // ── Registration Form ──
  function initRegistrationForm() {
    const form = $('#registration-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      closeRegistration();
      showToast('🎉', 'Registration submitted successfully! We will call you soon.');
      form.reset();
    });
  }

  // ── Toast Notification ──
  function showToast(icon, message) {
    let toast = $('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.innerHTML = `<span class="toast__icon"></span><span class="toast__text"></span>`;
      document.body.appendChild(toast);
    }
    toast.querySelector('.toast__icon').textContent = icon;
    toast.querySelector('.toast__text').textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4000);
  }

  // ── Smooth Scroll for Anchor Links ──
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const target = $(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // ── Home Page: Render Branches Dynamically ──
  function renderHomeBranches() {
    const grid = $('.branches__grid');
    if (!grid || !courseData) return;

    grid.innerHTML = courseData.branches.map((branch, i) => `
      <div class="branch-card reveal" style="transition-delay: ${i * 150}ms">
        <div class="branch-card__image">
          <img src="${branch.image}" alt="${branch.name}" loading="lazy">
        </div>
        <div class="branch-card__overlay"></div>
        <div class="branch-card__content">
          <span class="branch-card__badge">${branch.courses.length} Courses Available</span>
          <h3 class="branch-card__name">${branch.name}</h3>
          <p class="branch-card__desc">${branch.description}</p>
          <a href="courses.html" class="branch-card__link">
            Explore Courses <span>→</span>
          </a>
        </div>
      </div>
    `).join('');
  }

  // ── Home Page: Render Highlights ──
  function renderHighlights() {
    const grid = $('.highlights__grid');
    if (!grid || !courseData) return;

    grid.innerHTML = courseData.institute.highlights.map((h, i) => `
      <div class="highlight-card reveal" style="transition-delay: ${i * 100}ms">
        <span class="highlight-card__icon">${h.icon}</span>
        <h3 class="highlight-card__title">${h.title}</h3>
        <p class="highlight-card__desc">${h.description}</p>
      </div>
    `).join('');
  }

  // ── Initialize Everything ──
  async function init() {
    // Load data
    await loadCourseData();

    // Core
    initStickyHeader();
    initMobileNav();
    setActiveNavLink();
    initBackToTop();
    initSmoothScroll();
    initModal();

    // Animations
    initHeroParticles();
    initScrollReveal();
    initCounters();

    // Page-specific
    renderHomeBranches();
    renderHighlights();
    initCourseTabs();
    populateRegistrationCourses();

    // Forms
    initContactForm();
    initRegistrationForm();

    // If on courses page, render all courses by default
    if ($('.courses-grid')) {
      renderCourses('all');
    }
  }

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
