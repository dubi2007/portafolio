(() => {
  const links = [...document.querySelectorAll('[data-tab]')];
  const pages = [...document.querySelectorAll('[data-page]')];
  const sectionToPage = {'sobre-mi':'sobre-mi', resumen:'resumen', formacion:'resumen', perfil:'resumen', proyectos:'proyectos'};
  const panel = document.getElementById('contenido');
  function showPage() {
    const anchor = location.hash.slice(1);
    const target = anchor ? document.getElementById(anchor) : null;
    const key = sectionToPage[anchor] || (target?.closest('[data-page]')?.dataset.page) || 'sobre-mi';
    for (const page of pages) page.hidden = page.dataset.page !== key;
    for (const link of links) {
      if (link.dataset.tab === key) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    const next = anchor && anchor !== key && target && panel.contains(target)
      ? panel.scrollTop + target.getBoundingClientRect().top - panel.getBoundingClientRect().top
      : 0;
    panel.scrollTo({top: Math.max(0, next), behavior: 'instant'});
  }
  addEventListener('hashchange', showPage);
  showPage();
  const filters = document.querySelector('#filtros');
  const status = document.querySelector('#resultados');
  const cards = [...document.querySelectorAll('[data-category]')];
  const buttons = [...filters.querySelectorAll('button[data-filter]')];
  filters.hidden = false;
  function filter(type) {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.filter === type));
    let shown = 0;
    for (const card of cards) {
      card.hidden = type !== 'all' && card.dataset.category !== type;
      if (!card.hidden) shown++;
    }
    status.textContent = shown === 1 ? '1 proyecto visible' : shown + ' proyectos visibles';
  }
  for (const b of buttons) b.addEventListener('click', () => filter(b.dataset.filter));
  const theme = document.getElementById('tema');
  let light = false;
  try { light = localStorage.getItem('portafolio-tema') === 'light'; } catch {}
  function applyTheme() {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    theme.textContent = light ? 'Tema oscuro' : 'Tema claro';
  }
  applyTheme();
  theme.hidden = false;
  theme.addEventListener('click', () => {
    light = !light;
    applyTheme();
    try { localStorage.setItem('portafolio-tema', light ? 'light' : 'dark'); } catch {}
  });
})();