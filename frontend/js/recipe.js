// Recipe details page: reads ?id= then loads GET /recipes/:id, GET /recipes/:id/ingredients and its reviews
const params = new URLSearchParams(location.search);
const id = params.get('id');
const msg = document.querySelector('#message');
const content = document.querySelector('#content');
const servingsInput = document.querySelector('#servings');
const ingList = document.querySelector('#ingredients');

let baseServings = 1;
let ingredients = [];

// "200 g" -> {number: 200, rest: "g"} ; "2" -> {number: 2, rest: ""} ; "a pinch" -> {number: null}
function parseAmount(text) {
  const m = String(text).trim().match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (!m) return { number: null, rest: text };
  return { number: parseFloat(m[1]), rest: m[2] };
}

// Servings control: recalculates every amount = amount * newServings / baseServings
function renderIngredients() {
  const servings = Math.max(1, parseInt(servingsInput.value, 10) || baseServings);
  ingList.innerHTML = '';
  if (!ingredients.length) {
    ingList.appendChild(el('li', '', 'No ingredients added yet.'));
    return;
  }
  ingredients.forEach(i => {
    const li = el('li');
    li.appendChild(el('span', '', i.name));
    const p = parseAmount(i.amount);
    let text = i.amount;
    if (p.number !== null) {
      const value = Math.round(p.number * servings / baseServings * 100) / 100;
      text = (value + ' ' + p.rest).trim();
    }
    li.appendChild(el('strong', '', text));
    ingList.appendChild(li);
  });
}

function changeServings(step) {
  const v = Math.min(100, Math.max(1, (parseInt(servingsInput.value, 10) || baseServings) + step));
  servingsInput.value = v;
  renderIngredients();
}

async function loadReviews() {
  const box = document.querySelector('#reviews');
  const list = await api('/reviews?status=visible&recipe_id=' + id);
  box.innerHTML = '';
  if (!list.length) {
    box.appendChild(el('p', 'meta', 'No reviews yet. Be the first to rate this recipe!'));
    return;
  }
  list.forEach(r => {
    const div = el('div', 'review');
    div.appendChild(el('div', 'who', r.name));
    div.appendChild(el('div', 'stars', stars(r.rating)));
    div.appendChild(el('p', '', r.comment));
    box.appendChild(div);
  });
}

async function loadRecipe() {
  if (!id || !/^\d+$/.test(id)) {
    showMessage(msg, 'No recipe selected. Open a recipe from the recipes page.', 'error');
    return;
  }
  try {
    const r = await api('/recipes/' + id);
    ingredients = await api('/recipes/' + id + '/ingredients');
    document.title = r.title + ' | Recipe Sharing';
    document.querySelector('#title').textContent = r.title;
    document.querySelector('#category').textContent = r.category_name;
    document.querySelector('#time').textContent = '⏱ ' + r.time_minutes + ' minutes';
    document.querySelector('#rating').textContent = r.reviews_count > 0
      ? stars(r.avg_rating) + ' ' + r.avg_rating + ' (' + r.reviews_count + ' reviews)'
      : 'No ratings yet';
    const img = document.querySelector('#image');
    img.src = r.image_url;
    img.alt = r.title;
    img.addEventListener('error', () => { img.src = 'images/placeholder.svg'; });
    baseServings = r.servings;
    servingsInput.value = r.servings;
    document.querySelector('#rate-btn').href = 'rate.html?recipe=' + r.id;
    renderIngredients();
    await loadReviews();
    content.classList.remove('hidden');
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
}

document.querySelector('#plus').addEventListener('click', () => changeServings(1));
document.querySelector('#minus').addEventListener('click', () => changeServings(-1));
servingsInput.addEventListener('input', renderIngredients);
loadRecipe();
