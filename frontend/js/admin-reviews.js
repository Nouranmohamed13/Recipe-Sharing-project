// Manage reviews: table with status filter, PATCH /reviews/:id/status, DELETE /reviews/:id
const msg = document.querySelector('#message');
const tbody = document.querySelector('#reviews');
const filter = document.querySelector('#status-filter');

async function loadReviews() {
  const url = filter.value ? '/reviews?status=' + filter.value : '/reviews';
  const list = await api(url);
  tbody.innerHTML = '';
  if (!list.length) {
    const tr = el('tr');
    const td = el('td', '', 'No reviews found.');
    td.colSpan = 8;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  list.forEach(r => {
    const tr = el('tr');
    tr.appendChild(el('td', '', r.id));
    tr.appendChild(el('td', '', r.recipe_title));
    tr.appendChild(el('td', '', r.name));
    tr.appendChild(el('td', '', r.email));
    tr.appendChild(el('td', 'stars', stars(r.rating)));
    tr.appendChild(el('td', '', r.comment));
    const st = el('td');
    st.appendChild(el('span', 'badge ' + (r.status === 'visible' ? 'green' : 'gray'), r.status));
    tr.appendChild(st);
    const act = el('td', 'actions');
    const next = r.status === 'visible' ? 'hidden' : 'visible';
    const toggle = el('button', 'btn small ' + (next === 'hidden' ? 'secondary' : 'success'), next === 'hidden' ? 'Hide' : 'Show');
    toggle.type = 'button';
    toggle.addEventListener('click', () => setStatus(r.id, next));
    const del = el('button', 'btn small danger', 'Delete');
    del.type = 'button';
    del.addEventListener('click', () => removeReview(r.id));
    act.append(toggle, del);
    tr.appendChild(act);
    tbody.appendChild(tr);
  });
}

async function setStatus(id, status) {
  try {
    await api('/reviews/' + id + '/status', 'PATCH', { status });
    showMessage(msg, 'Review #' + id + ' is now ' + status + '.', 'success');
    await loadReviews();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
}

async function removeReview(id) {
  if (!confirm('Delete review #' + id + '?')) return;
  try {
    await api('/reviews/' + id, 'DELETE');
    showMessage(msg, 'Review deleted.', 'success');
    await loadReviews();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
}

filter.addEventListener('change', () => loadReviews().catch(err => showMessage(msg, err.message, 'error')));
loadReviews().catch(err => showMessage(msg, 'Could not load reviews: ' + err.message, 'error'));
