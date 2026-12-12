(function () {
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* Header + mobile menu */
  var header = $('#header');
  var onScroll = function () {
    if (header) header.classList.toggle('scrolled', window.scrollY > 14);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var menu = $('#mobileMenu');
  var menuToggle = $('#menuToggle');
  function closeMenu() {
    if (!menu || !menuToggle) return;
    menu.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
  if (menu && menuToggle) {
    menuToggle.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    $$('a, button', menu).forEach(function (el) {
      el.addEventListener('click', closeMenu);
    });
    var desktopMq = window.matchMedia('(min-width: 981px)');
    var syncMenu = function () { if (desktopMq.matches) closeMenu(); };
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', syncMenu);
    else if (desktopMq.addListener) desktopMq.addListener(syncMenu);
  }

  /* Reveal on scroll */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = $$('[data-reveal]');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -7% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Scrollspy */
  var navLinks = $$('.nav-links a[href^="#"]');
  var spySections = navLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && spySections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id); });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    spySections.forEach(function (sec) { spy.observe(sec); });
  }

  /* Hero: swap industry brain */
  var stage = $('#kbStage');
  var modeBtns = $$('.mode-btn');
  var MODES = {
    edu: {
      name: '教培版', speech: '\u201C我们开始今天的口语跟读吧。\u201D',
      ak: '课堂助教 · 三年级', av: '口语跟读', as: '正确率 86% · 课堂报告已生成',
      bk: '家长端 · 今日学情', bv: '已推送到小程序', bs: '下节课 周三 16:30',
      ck: '课后任务', cv: '已下发 3 项', cs: '跟读 · 单词 · 亲子任务'
    },
    family: {
      name: '亲子版', speech: '\u201C今天想听恐龙，还是宇宙的故事？\u201D',
      ak: '情绪陪伴', av: '先聊聊今天', as: '情绪记录已加入成长档案',
      bk: '成长档案 · 本周', bv: '学会 5 个新词', bs: '睡前故事 20:30',
      ck: '亲子任务', cv: '周末一起完成', cs: '拼图 · 自然观察'
    },
    care: {
      name: '康养版', speech: '\u201C九点啦，该吃降压药了，我陪您记一下。\u201D',
      ak: '用药提醒', av: '09:00 降压药', as: '已提醒 · 待确认',
      bk: '子女端 · 健康日报', bv: '今日指标平稳', bs: '已同步给家人',
      ck: '异常联动', cv: '已通知子女', cs: '同时推送社区驿站'
    },
    service: {
      name: '顾问版', speech: '\u201C您好，办理业务请往这边，我先帮您取号。\u201D',
      ak: '迎宾接待', av: '识别到 3 位访客', as: '已引导至等候区',
      bk: '访客取号', bv: '当前 A012', bs: '预计等待 6 分钟',
      ck: '工单转接', cv: '复杂问题转人工', cs: '已同步至服务 APP'
    }
  };
  function setText(key, value) {
    var el = document.querySelector('[data-f="' + key + '"]');
    if (el) el.textContent = value;
  }
  function setMode(key) {
    var m = MODES[key];
    if (!m || !stage) return;
    stage.dataset.mode = key;
    modeBtns.forEach(function (btn) {
      var on = btn.dataset.mode === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    var nameEl = $('#kbModeName');
    var speechEl = $('#kbSpeech');
    if (nameEl) nameEl.textContent = m.name;
    if (speechEl) speechEl.textContent = m.speech;
    ['ak', 'av', 'as', 'bk', 'bv', 'bs', 'ck', 'cv', 'cs'].forEach(function (k) { setText(k, m[k]); });
  }
  modeBtns.forEach(function (btn) { btn.addEventListener('click', function () { setMode(btn.dataset.mode); }); });

  /* Generic tab group */
  function bindTabs(tabSel, panelSel, dataKey, panelAttr, onActivate) {
    var tabs = $$(tabSel);
    var panels = $$('[' + panelAttr + ']');
    function activate(key, focus) {
      tabs.forEach(function (tab) {
        var on = tab.getAttribute(dataKey) === key;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        if (on && focus) {
          tab.focus();
          if (tab.scrollIntoView) tab.scrollIntoView({ block: 'nearest', inline: 'center' });
        }
      });
      panels.forEach(function (panel) {
        var on = panel.getAttribute(panelAttr) === key;
        panel.classList.toggle('is-active', on);
        panel.hidden = !on;
      });
      if (onActivate) onActivate(key);
    }
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { activate(tab.getAttribute(dataKey)); });
      tab.addEventListener('keydown', function (e) {
        var forward = e.key === 'ArrowDown' || e.key === 'ArrowRight';
        var back = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
        if (!forward && !back) return;
        e.preventDefault();
        var idx = tabs.indexOf(tab);
        var next = tabs[(idx + (forward ? 1 : tabs.length - 1)) % tabs.length];
        activate(next.getAttribute(dataKey), true);
      });
    });
    return activate;
  }

  bindTabs('.layer-tab', '.layer-panel', 'data-layer', 'data-layer-panel');
  bindTabs('.ind-tab', '.ind-panel', 'data-ind', 'data-ind-panel', function (key) {
    if (key === 'custom' || !window.matchMedia('(max-width: 980px)').matches) return;
    var panel = $('.ind-panel.is-active');
    if (!panel) return;
    var rect = panel.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.72) panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* Plan modal */
  var modal = $('#planModal');
  var template = $('#planTemplate');
  var baseTemplate = template ? template.textContent.trim() : '';
  var lastFocus = null;
  var closeTimer = null;
  function openModal(industry) {
    if (!modal) return;
    if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
    if (template && baseTemplate) {
      template.textContent = industry
        ? baseTemplate.replace('行业方向是 ___', '行业方向是 ' + industry)
        : baseTemplate;
    }
    lastFocus = document.activeElement;
    modal.hidden = false;
    requestAnimationFrame(function () { modal.classList.add('is-open'); });
    document.body.style.overflow = 'hidden';
    var focusTarget = $('.modal-card button');
    if (focusTarget) focusTarget.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    if (closeTimer) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(function () { modal.hidden = true; closeTimer = null; }, reduce ? 0 : 180);
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-open-plan]').forEach(function (btn) {
    btn.addEventListener('click', function () { openModal(btn.getAttribute('data-industry')); });
  });
  $$('[data-close-plan]').forEach(function (btn) { btn.addEventListener('click', closeModal); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal && !modal.hidden) closeModal();
    if (e.key === 'Escape') closeMenu();
  });

  var copyBtn = $('#copyPlan');
  if (copyBtn && template) {
    copyBtn.addEventListener('click', async function () {
      var text = template.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch (err) {
        var range = document.createRange();
        range.selectNodeContents(template);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        try { document.execCommand('copy'); } catch (e2) {}
        sel.removeAllRanges();
      }
      var old = copyBtn.textContent;
      copyBtn.textContent = '已复制';
      window.setTimeout(function () { copyBtn.textContent = old; }, 1800);
    });
  }

  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
