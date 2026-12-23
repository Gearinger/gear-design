  // 目录高亮：按滚动位置选取唯一当前区块
  const links = [...document.querySelectorAll('.toc__link')];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function syncToc() {
    if (location.hash.startsWith('#/')) return;
    const offset = window.scrollY + 96;
    let current = sections[0];
    for (const section of sections) {
      if (section.offsetTop <= offset) current = section;
    }
    links.forEach((link) => {
      const active = link.getAttribute('href') === `#${current.id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener('scroll', syncToc, { passive: true });
  window.addEventListener('resize', syncToc);
  syncToc();

  // 窄屏目录抽屉
  const sidebar = document.querySelector('.sidebar');
  const tocTrigger = document.querySelector('.toc-trigger');
  const tocScrim = document.getElementById('toc-scrim');
  const tocClose = document.querySelector('.sidebar__close');
  const narrow = window.matchMedia('(max-width: 960px)');

  function openToc() {
    sidebar.inert = false;
    sidebar.classList.add('is-open');
    sidebar.setAttribute('role', 'dialog');
    sidebar.setAttribute('aria-modal', 'true');
    tocScrim.hidden = false;
    tocTrigger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    const first = sidebar.querySelector('.toc__link');
    if (first) first.focus();
  }

  function closeToc(restoreFocus = true) {
    if (!sidebar.classList.contains('is-open')) return;
    sidebar.classList.remove('is-open');
    sidebar.inert = narrow.matches;
    sidebar.removeAttribute('role');
    sidebar.removeAttribute('aria-modal');
    tocScrim.hidden = true;
    tocTrigger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (restoreFocus) tocTrigger.focus();
  }

  tocTrigger.addEventListener('click', openToc);
  tocClose.addEventListener('click', () => closeToc());
  tocScrim.addEventListener('click', () => closeToc());

  sidebar.querySelectorAll('.toc__link').forEach((link) => {
    link.addEventListener('click', () => closeToc(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeToc();
  });

  // 打开时把 Tab 焦点限制在抽屉内
  sidebar.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || !sidebar.classList.contains('is-open')) return;
    const focusables = [...sidebar.querySelectorAll('a[href], button:not([disabled])')].filter((element) => element.getClientRects().length > 0);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  sidebar.inert = narrow.matches;
  narrow.addEventListener('change', (event) => {
    if (!event.matches) closeToc(false);
    sidebar.inert = event.matches && !sidebar.classList.contains('is-open');
  });

