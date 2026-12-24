// Sidebar examples use local sample state. Copy the markup + CSS; connect to real routes/data in a product.
document.querySelectorAll('[data-gd-sidebar]').forEach((sidebar) => {
  const current = sidebar.querySelector('[data-gd-current]');
  const select = (row) => {
    const scope = row.closest('[data-gd-module-panel]') || sidebar;
    scope.querySelectorAll('[data-gd-item]').forEach((item) => {
      if (item === row) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    current.textContent = row.querySelector('.gd-sidebar__text').textContent.trim();
  };
  sidebar.querySelectorAll('[data-gd-item]').forEach((item) => item.addEventListener('click', () => select(item)));

  const search = sidebar.querySelector('[data-gd-search]');
  if (search) {
    const rows = [...sidebar.querySelectorAll('[data-gd-item]')];
    const empty = sidebar.querySelector('[data-gd-empty]');
    search.addEventListener('input', () => {
      const query = search.value.trim().toLocaleLowerCase();
      rows.forEach((row) => { row.hidden = !row.textContent.toLocaleLowerCase().includes(query); });
      sidebar.querySelectorAll('[data-gd-section]').forEach((group) => {
        group.hidden = ![...group.querySelectorAll('[data-gd-item]')].some((row) => !row.hidden);
      });
      empty.hidden = rows.some((row) => !row.hidden);
    });
  }

  const rail = [...sidebar.querySelectorAll('[data-gd-module]')];
  const panels = [...sidebar.querySelectorAll('[data-gd-module-panel]')];
  rail.forEach((button) => {
    button.addEventListener('click', () => {
      rail.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      const panel = panels.find((item) => item.id === button.getAttribute('aria-controls'));
      panels.forEach((item) => { item.hidden = item !== panel; });
      sidebar.querySelector('[data-gd-module-title]').textContent = button.dataset.gdModule;
      const selected = panel.querySelector('[aria-current="page"]') || panel.querySelector('[data-gd-item]');
      if (selected) select(selected);
    });
  });
});
