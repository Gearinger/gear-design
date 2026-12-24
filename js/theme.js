
  // 主题：浅色 / 深色 / 跟随系统；主色：橙 / 绿 / 蓝 / 雾蓝淡紫 / 深蓝淡杏
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const themeMenu = document.querySelector('.theme-menu');
  const themeButtons = [...themeMenu.querySelectorAll('[data-theme-option]')];
  const accentButtons = [...document.querySelectorAll('[data-accent-option]')];
  const accentText = document.getElementById('accent-text');
  const THEME_KEY = 'gear-theme';
  const ACCENT_KEY = 'gear-accent';
  const ACCENT_NAMES = { orange: '植物橙', green: '叶绿', blue: '湖蓝', mist: '雾蓝淡紫', apricot: '深蓝淡杏' };

  function applyTheme(mode) {
    root.dataset.theme = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode;
    themeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeOption === mode));
    });
  }

  function applyAccent(name) {
    root.dataset.accent = name;
    accentButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.accentOption === name));
    });
    accentText.textContent = `主色：${ACCENT_NAMES[name]}`;
  }

  function readPreference(key, allowed, fallback) {
    try {
      const value = localStorage.getItem(key);
      return allowed.includes(value) ? value : fallback;
    } catch { return fallback; }
  }

  function savePreference(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Storage may be unavailable. */ }
  }

  let themeMode = readPreference(THEME_KEY, ['system', 'light', 'dark'], 'system');
  let accentName = readPreference(ACCENT_KEY, Object.keys(ACCENT_NAMES), 'orange');
  applyTheme(themeMode);
  applyAccent(accentName);

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      themeMode = btn.dataset.themeOption;
      savePreference(THEME_KEY, themeMode);
      applyTheme(themeMode);
      themeMenu.open = false;
      themeMenu.querySelector('summary').focus();
    });
  });

  accentButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      accentName = btn.dataset.accentOption;
      savePreference(ACCENT_KEY, accentName);
      applyAccent(accentName);
      if (themeMenu.contains(btn)) {
        themeMenu.open = false;
        themeMenu.querySelector('summary').focus();
      }
    });
  });

  media.addEventListener('change', () => {
    if (themeMode === 'system') applyTheme('system');
  });

  document.addEventListener('click', (event) => {
    if (themeMenu.open && !themeMenu.contains(event.target)) themeMenu.open = false;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && themeMenu.open) {
      themeMenu.open = false;
      themeMenu.querySelector('summary').focus();
    }
  });

