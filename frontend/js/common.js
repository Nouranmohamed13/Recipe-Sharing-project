// Shared helpers for every page (user side and admin side)

// Calls the API and returns the JSON answer. Throws an Error with the server's message when the status is not OK.
async function api(url, method = 'GET', body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const res = await fetch(url, options);
  let data = {};
  try { data = await res.json(); } catch (e) { /* empty answer */ }
  if (!res.ok) throw new Error(data.error || 'Something went wrong (status ' + res.status + ')');
  return data;
}

// Creates an element: el('div', 'card', 'text')
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Shows a success / error / info message inside the given element (no alerts)
function showMessage(box, text, type = 'success') {
  box.textContent = text;
  box.className = 'msg ' + type;
}

function hideMessage(box) {
  box.textContent = '';
  box.className = 'hidden';
}

// "★★★★☆" for a rating number
function stars(rating) {
  const n = Math.round(Number(rating) || 0);
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

// Shows an error under a form field and marks it red
function setFieldError(input, text) {
  const field = input.closest('.field');
  field.classList.add('invalid');
  field.querySelector('.error-text').textContent = text;
}

function clearErrors(form) {
  form.querySelectorAll('.field').forEach(f => {
    f.classList.remove('invalid');
    const t = f.querySelector('.error-text');
    if (t) t.textContent = '';
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A recipe card used on the home page and the recipes page
function recipeCard(r) {
  const card = el('div', 'card');
  const img = el('img');
  img.src = r.image_url;
  img.alt = r.title;
  img.addEventListener('error', () => { img.src = 'images/placeholder.svg'; });
  card.appendChild(img);

  const body = el('div', 'body');
  body.appendChild(el('span', 'badge', r.category_name));
  body.appendChild(el('h3', '', r.title));
  body.appendChild(el('div', 'meta', '⏱ ' + r.time_minutes + ' min  ·  🍽 ' + r.servings + ' servings'));
  const rating = el('div', 'meta');
  if (r.reviews_count > 0) {
    rating.appendChild(el('span', 'stars', stars(r.avg_rating)));
    rating.appendChild(document.createTextNode(' ' + r.avg_rating + ' (' + r.reviews_count + ')'));
  } else {
    rating.textContent = 'No ratings yet';
  }
  body.appendChild(rating);
  const link = el('a', 'btn', 'View recipe');
  link.href = 'recipe.html?id=' + r.id;
  body.appendChild(link);
  card.appendChild(body);
  return card;
}

// Marks the current page link in the navigation bar
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar li a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
});
