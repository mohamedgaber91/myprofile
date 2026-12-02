(function () {
  'use strict';

  document.documentElement.classList.add('js');

  // Scroll progress
  var bar = document.getElementById('progress-bar');
  var ticking = false;
  var paintProgress = function () {
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
    }
    ticking = false;
  };
  var queueProgress = function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(paintProgress); }
  };
  paintProgress();
  window.addEventListener('scroll', queueProgress, { passive: true });
  window.addEventListener('resize', queueProgress);

  // Header border on scroll
  var header = document.getElementById('site-header');
  var onScroll = function () {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  var menuBtn = document.getElementById('menu-btn');
  var nav = document.getElementById('nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        menuBtn.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      }
    });
  }

  // Project filters
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#work-grid .card'));
  var status = document.getElementById('filter-status');
  var labels = { all: 'all', ride: 'ride-hailing', commerce: 'commerce', enterprise: 'enterprise', web: 'websites' };

  function applyFilter(key) {
    var shown = 0;
    cards.forEach(function (card) {
      var match = key === 'all' || card.getAttribute('data-cat') === key;
      card.classList.toggle('is-hidden', !match);
      if (match) shown++;
    });
    chips.forEach(function (chip) {
      var active = chip.getAttribute('data-filter') === key;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    if (status) {
      status.textContent = key === 'all'
        ? 'Showing all ' + shown + ' projects'
        : 'Showing ' + shown + ' ' + (shown === 1 ? 'project' : 'projects') + ' in ' + labels[key];
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      applyFilter(chip.getAttribute('data-filter'));
    });
  });

  // Reveal on scroll
  var revealables = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var show = function (el) { el.classList.add('is-in'); };
  var showVisible = function () {
    var limit = window.innerHeight * 0.94;
    revealables.forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      if (el.getBoundingClientRect().top < limit) show(el);
    });
  };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(show);
  }
  showVisible();
  window.addEventListener('load', showVisible);
  window.addEventListener('scroll', showVisible, { passive: true });
  window.addEventListener('resize', showVisible);
  setTimeout(showVisible, 400);

  // Current section in nav
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = links.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle('is-current', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (section) { spy.observe(section); });
  }

  // Cairo clock
  var clock = document.getElementById('clock');
  if (clock) {
    var tick = function () {
      try {
        clock.textContent = new Intl.DateTimeFormat('en-GB', {
          hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Africa/Cairo'
        }).format(new Date()) + ' in Cairo';
      } catch (err) {
        clock.textContent = 'Cairo (GMT+2)';
      }
    };
    tick();
    setInterval(tick, 30000);
  }
})();
