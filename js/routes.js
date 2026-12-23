  // 示例场景路由：hash 形如 #/login / #/user-center；其余一律视作概览
  const routeViews = [...document.querySelectorAll('.view')];
  const menuPages = [...document.querySelectorAll('.menu-page')];
  const crumbCurrent = document.getElementById('crumb-current');
  const PAGE_NAMES = {
    login: '注册和登录页',
    'user-center': '用户中心页',
    'user-admin': '用户管理页',
    scheduler: '任务调度管理页',
    'task-detail': '任务详情及流程页',
    skill: 'Gear Design Skill',
  };

  const currentPage = () => (location.hash.startsWith('#/') ? location.hash.slice(2) : '');

  function renderRoute(event) {
    const page = currentPage();
    const isPage = Object.hasOwn(PAGE_NAMES, page);

    routeViews.forEach((view) => {
      const active = isPage ? view.dataset.view === page : view.dataset.view === 'overview';
      view.hidden = !active;
      view.classList.toggle('is-active', active);
    });

    menuPages.forEach((link) => {
      const active = link.getAttribute('href') === `#/${page}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });

    crumbCurrent.textContent = isPage ? PAGE_NAMES[page] : '设计规范';

    if (isPage) {
      window.scrollTo(0, 0);
      if (event) {
        const heading = routeViews.find((view) => view.dataset.view === page)?.querySelector('h1');
        if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
      }
    }
    syncToc();
  }

  window.addEventListener('hashchange', renderRoute);
  renderRoute();

  // 侧边栏菜单组折叠
  document.querySelectorAll('.menu-group__head').forEach((head) => {
    head.addEventListener('click', () => {
      const group = head.closest('.menu-group');
      const open = !group.classList.contains('is-open');
      group.classList.toggle('is-open', open);
      head.setAttribute('aria-expanded', String(open));
    });
  });

  // 示例场景链接在窄屏抽屉中点击后收起目录
  menuPages.forEach((link) => link.addEventListener('click', () => closeToc(false)));
  // 示例列表只筛选本页真实展示的数据。
  document.querySelectorAll('[data-example-filter]').forEach((bar) => {
    const card = bar.closest('.card');
    const table = card.querySelector('[data-example-table]');
    const rows = [...table.tBodies[0].rows];
    const search = bar.querySelector('input[type="search"]');
    const selects = [...bar.querySelectorAll('select')];
    const count = bar.querySelector('.filter-bar__count');
    const empty = document.createElement('p');
    empty.className = 'example-empty'; empty.hidden = true; empty.textContent = '没有匹配的结果，请调整筛选条件。';
    table.closest('.table-wrap').after(empty);
    const apply = () => {
      const query = search.value.trim().toLocaleLowerCase();
      let visible = 0;
      rows.forEach((row) => {
        const text = row.textContent.toLocaleLowerCase();
        const matched = text.includes(query) && selects.every((select) => select.selectedIndex === 0 || text.includes(select.value.toLocaleLowerCase()));
        row.hidden = !matched;
        if (matched) visible++;
      });
      count.textContent = `显示 ${visible} / ${rows.length} 条`;
      empty.hidden = visible !== 0;
      sync();
    };
    search.addEventListener('input', apply);
    selects.forEach((select) => select.addEventListener('change', apply));
    const all = table.querySelector('thead input[type="checkbox"]');
    const checks = rows.map((row) => row.querySelector('input[type="checkbox"]')).filter(Boolean);
    const sync = () => { const visibleChecks = checks.filter((check) => !check.closest('tr').hidden); const selected = visibleChecks.filter((check) => check.checked).length; all.disabled = visibleChecks.length === 0; all.checked = visibleChecks.length > 0 && selected === visibleChecks.length; all.indeterminate = selected > 0 && selected < visibleChecks.length; };
    all.addEventListener('change', () => { checks.forEach((check) => { if (!check.closest('tr').hidden) check.checked = all.checked; }); sync(); });
    checks.forEach((check) => check.addEventListener('change', sync));
  });
