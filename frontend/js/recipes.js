// Recipes page: all recipes + filters (category, cooking time, rating) + search while typing
const box = document.querySelector('#recipes');
const msg = document.querySelector('#message');
const count = document.querySelector('#count');
const qInput = document.querySelector('#q');
const categorySelect = document.querySelector('#category');
const timeSelect = document.querySelector('#max_time');
const ratingSelect = document.querySelector('#min_rating');

async function loadCategories() {
  try {
    const cats = await api('/categories');
    cats.forEach(c => {
      const opt = el('option', '', c.name);
      opt.value = c.id;
      categorySelect.appendChild(opt);
    });
  } catch (err) {
    showMessage(msg, 'Could not load categories: ' + err.message, 'error');
  }
}

async function loadRecipes() {
  const params = new URLSearchParams();
  if (qInput.value.trim()) params.set('q', qInput.value.trim());
  if (categorySelect.value) params.set('category', categorySelect.value);
  if (timeSelect.value) params.set('max_time', timeSelect.value);
  if (ratingSelect.value) params.set('min_rating', ratingSelect.value);
  try {
    const recipes = await api('/recipes?' + params.toString());
    hideMessage(msg);
    box.innerHTML = '';
    count.textContent = recipes.length + ' recipe(s) found';
    if (!recipes.length) {
      showMessage(msg, 'No recipes match your search.', 'info');
      return;
    }
    recipes.forEach(r => box.appendChild(recipeCard(r)));
  } catch (err) {
    showMessage(msg, 'Could not load recipes: ' + err.message, 'error');
  }
}

let timer;
qInput.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(loadRecipes, 250); // wait a moment after the last key
});
[categorySelect, timeSelect, ratingSelect].forEach(s => s.addEventListener('change', loadRecipes));

loadCategories().then(loadRecipes);
