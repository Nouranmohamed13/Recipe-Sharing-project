// Admin dashboard: GET /stats and the latest 5 reviews
const msg = document.querySelector('#message');

async function loadStats() {
  const s = await api('/stats');
  const cards = [
    ['Recipes', s.recipes],
    ['Categories', s.categories],
    ['Reviews', s.reviews],
    ['Average rating', s.average_rating + ' ★']
  ];
  const box = document.querySelector('#stats');
  box.innerHTML = '';
  cards.forEach(c => {
    const d = el('div', 'stat');
    d.appendChild(el('div', 'value', c[1]));
    d.appendChild(el('div', 'label', c[0]));
    box.appendChild(d);
  });
}

async function loadLatest() {
  const list = await api('/reviews?limit=5');
  const tbody = document.querySelector('#latest');
  tbody.innerHTML = '';
  if (!list.length) {
    const tr = el('tr');
    const td = el('td', '', 'No reviews yet.');
    td.colSpan = 6;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  list.forEach(r => {
    const tr = el('tr');
    tr.appendChild(el('td', '', r.id));
    tr.appendChild(el('td', '', r.recipe_title));
    tr.appendChild(el('td', '', r.name));
    tr.appendChild(el('td', 'stars', stars(r.rating)));
    tr.appendChild(el('td', '', r.comment));
    const st = el('td');
    st.appendChild(el('span', 'badge ' + (r.status === 'visible' ? 'green' : 'gray'), r.status));
    tr.appendChild(st);
    tbody.appendChild(tr);
  });
}

Promise.all([loadStats(), loadLatest()]).catch(err => showMessage(msg, 'Could not load data: ' + err.message, 'error'));
