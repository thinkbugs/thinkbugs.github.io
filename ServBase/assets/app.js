(function () {
  'use strict';

  var header = document.getElementById('header');
  var menuToggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');

  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function closeMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      var open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileMenu.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 920) closeMenu();
    });
  }

  var yearEls = document.querySelectorAll('[data-year]');
  var year = String(new Date().getFullYear());
  yearEls.forEach(function (el) {
    el.textContent = year;
  });

  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('in');
    });
  }

  var REPO = 'thinkbugs/ServBase';
  var RELEASES = 'https://github.com/' + REPO + '/releases';
  var tagEl = document.querySelector('[data-release-tag]');
  var metaEl = document.querySelector('[data-release-meta]');
  var digestEl = document.querySelector('[data-release-digest]');
  var downloadLinks = document.querySelectorAll('[data-download-link]');

  function formatSize(bytes) {
    if (!bytes) return '';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function formatDate(value) {
    if (!value) return '';
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }

  fetch('https://api.github.com/repos/' + REPO + '/releases/latest', {
    headers: { Accept: 'application/vnd.github+json' }
  })
    .then(function (response) {
      if (!response.ok) throw new Error('release request failed');
      return response.json();
    })
    .then(function (release) {
      var tag = release.tag_name || release.name || '';
      var assets = Array.isArray(release.assets) ? release.assets : [];
      var installer = assets.find(function (asset) {
        return /\.(exe|msi)$/i.test(asset.name) && !/arm64/i.test(asset.name);
      });
      if (tag && tagEl) tagEl.textContent = 'ServBase ' + tag;
      if (metaEl) {
        var bits = ['Windows x64'];
        if (installer && installer.size) bits.push(formatSize(installer.size));
        var published = formatDate(release.published_at);
        if (published) bits.push(published);
        metaEl.textContent = bits.join(' · ');
      }
      if (installer && installer.browser_download_url) {
        downloadLinks.forEach(function (link) {
          link.href = installer.browser_download_url;
        });
        if (digestEl && installer.digest) {
          digestEl.hidden = false;
          digestEl.textContent = 'SHA-256 · ' + String(installer.digest).replace(/^sha256:/i, '');
        }
      }
    })
    .catch(function () {
      downloadLinks.forEach(function (link) {
        link.href = RELEASES + '/latest';
      });
    });
})();
