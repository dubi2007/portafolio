(() => {
  const filters = document.querySelector('#filtros');
  const status = document.querySelector('#resultados');
  const cards = [...document.querySelectorAll('[data-category]')];
  const buttons = [...filters.querySelectorAll('button[data-filter]')];
  filters.hidden = false;
  function filter(type) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === type));
    let count = 0;
    for (const card of cards) {
      card.hidden = type !== 'all' && card.dataset.category !== type;
      if (!card.hidden) count++;
    }
    status.textContent = count === 1 ? '1 proyecto visible' : count + ' proyectos visibles';
  }
  for (const button of buttons) button.addEventListener('click', () => filter(button.dataset.filter));
})();
