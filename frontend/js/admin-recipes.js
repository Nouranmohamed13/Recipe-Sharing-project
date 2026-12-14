// Manage recipes: table (GET /recipes), add (POST), edit (GET /recipes/:id then PUT), delete (DELETE)
// + EXTRA: add ingredients to a recipe from a list (many-to-many)
const msg = document.querySelector('#message');
const form = document.querySelector('#recipe-form');
const tbody = document.querySelector('#recipes');
const picker = document.querySelector('#ing-picker');
const ingError = document.querySelector('#ing-error');
const idInput = document.querySelector('#recipe-id');
const cancelBtn = document.querySelector('#cancel-btn');

let allIngredients = [];

// admin pages live in /admin, so image links need a leading slash
const imgSrc = url => (/^(https?:)?\//.test(url) ? url : '/' + url);

async function loadCategoryOptions() {
  const cats = await api('/categories');
  const select = document.querySelector('#category');
  cats.forEach(c => {
    const o = el('option', '', c.name);
    o.value = c.id;
    select.appendChild(o);
  });
}

// Draws the ingredient list: one row = checkbox + name + amount box
// "selected" is an object {ingredient_id: amount} for the ingredients that are already in the recipe
function drawPicker(selected = {}) {
  picker.innerHTML = '';
  allIngredients.forEach(i => {
    const row = el('div', 'ing-row');
    const cb = el('input');
    cb.type = 'checkbox';
    cb.value = i.id;
    cb.checked = selected[i.id] !== undefined;
    const label = el('span', '', i.name);
    const amount = el('input');
    amount.type = 'text';
    amount.placeholder = 'e.g. 200 g';
    amount.value = selected[i.id] || '';
    amount.disabled = !cb.checked;
    cb.addEventListener('change', () => {
      amount.disabled = !cb.checked;
      if (cb.checked) amount.focus();
    });
    row.append(cb, label, amount);
    picker.appendChild(row);
  });
}

async function loadIngredients(selected) {
  allIngredients = await api('/ingredients');
  drawPicker(selected);
}

document.querySelector('#add-ingredient').addEventListener('click', async () => {
  const input = document.querySelector('#new-ingredient');
  const name = input.value.trim();
  if (!name) { ingError.textContent = 'Write the ingredient name first'; return; }
  ingError.textContent = '';
  // keep what is already ticked
  const selected = readPicker(false);
  try {
    await api('/ingredients', 'POST', { name });
    input.value = '';
    await loadIngredients(selected);
  } catch (err) {
    ingError.textContent = err.message;
  }
});

// returns {id: amount} of the ticked rows (or the array for the API when asArray = true)
function readPicker(asArray) {
  const obj = {};
  const arr = [];
  picker.querySelectorAll('.ing-row').forEach(row => {
    const cb = row.querySelector('input[type=checkbox]');
    const amount = row.querySelector('input[type=text]').value.trim();
    if (cb.checked) {
      obj[cb.value] = amount;
      arr.push({ ingredient_id: Number(cb.value), amount });
    }
  });
  return asArray ? arr : obj;
}

async function loadRecipes() {
  const list = await api('/recipes');
  tbody.innerHTML = '';
  if (!list.length) {
    const tr = el('tr');
    const td = el('td', '', 'No recipes yet.');
    td.colSpan = 8;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  list.forEach(r => {
    const tr = el('tr');
    tr.appendChild(el('td', '', r.id));
    const imgTd = el('td');
    const img = el('img', 'thumb');
    img.src = imgSrc(r.image_url);
    img.alt = r.title;
    img.addEventListener('error', () => { img.src = '/images/placeholder.svg'; });
    imgTd.appendChild(img);
    tr.appendChild(imgTd);
    tr.appendChild(el('td', '', r.title));
    tr.appendChild(el('td', '', r.category_name));
    tr.appendChild(el('td', '', r.time_minutes + ' min'));
    tr.appendChild(el('td', '', r.servings));
    tr.appendChild(el('td', '', r.reviews_count > 0 ? r.avg_rating + ' ★ (' + r.reviews_count + ')' : '-'));
    const act = el('td', 'actions');
    const edit = el('button', 'btn small', 'Edit');
    edit.type = 'button';
    edit.addEventListener('click', () => startEdit(r.id));
    const del = el('button', 'btn small danger', 'Delete');
    del.type = 'button';
    del.addEventListener('click', () => deleteRecipe(r.id, r.title));
    act.append(edit, del);
    tr.appendChild(act);
    tbody.appendChild(tr);
  });
}

async function startEdit(id) {
  try {
    const r = await api('/recipes/' + id);
    const ings = await api('/recipes/' + id + '/ingredients');
    const selected = {};
    ings.forEach(i => { selected[i.ingredient_id] = i.amount; });
    idInput.value = r.id;
    form.querySelector('#title').value = r.title;
    form.querySelector('#category').value = r.category_id;
    form.querySelector('#time').value = r.time_minutes;
    form.querySelector('#servings').value = r.servings;
    form.querySelector('#image').value = r.image_url;
    drawPicker(selected);
    document.querySelector('#form-title').textContent = 'Edit recipe #' + r.id;
    document.querySelector('#save-btn').textContent = 'Save changes';
    cancelBtn.classList.remove('hidden');
    hideMessage(msg);
    form.scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
}

function resetForm() {
  form.reset();
  idInput.value = '';
  clearErrors(form);
  ingError.textContent = '';
  drawPicker({});
  document.querySelector('#form-title').textContent = 'Add a recipe';
  document.querySelector('#save-btn').textContent = 'Add recipe';
  cancelBtn.classList.add('hidden');
}
cancelBtn.addEventListener('click', resetForm);

async function deleteRecipe(id, title) {
  if (!confirm('Delete the recipe "' + title + '"? Its reviews will be deleted too.')) return;
  try {
    await api('/recipes/' + id, 'DELETE');
    showMessage(msg, 'Recipe deleted.', 'success');
    if (idInput.value === String(id)) resetForm();
    await loadRecipes();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
}

function validate() {
  clearErrors(form);
  ingError.textContent = '';
  let ok = true;
  const title = form.querySelector('#title');
  const category = form.querySelector('#category');
  const time = form.querySelector('#time');
  const servings = form.querySelector('#servings');
  if (!title.value.trim()) { setFieldError(title, 'Title is required'); ok = false; }
  if (!category.value) { setFieldError(category, 'Choose a category'); ok = false; }
  if (!time.value || Number(time.value) < 1 || !Number.isInteger(Number(time.value))) { setFieldError(time, 'Enter the time in minutes (1 or more)'); ok = false; }
  if (!servings.value || Number(servings.value) < 1 || !Number.isInteger(Number(servings.value))) { setFieldError(servings, 'Enter servings (1 or more)'); ok = false; }
  const chosen = readPicker(true);
  if (chosen.some(c => !c.amount)) { ingError.textContent = 'Write an amount for every ticked ingredient'; ok = false; }
  return ok;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  hideMessage(msg);
  if (!validate()) {
    showMessage(msg, 'Please fix the errors below.', 'error');
    return;
  }
  const body = {
    title: form.querySelector('#title').value.trim(),
    category_id: form.querySelector('#category').value,
    time_minutes: form.querySelector('#time').value,
    servings: form.querySelector('#servings').value,
    image_url: form.querySelector('#image').value.trim(),
    ingredients: readPicker(true)
  };
  try {
    if (idInput.value) {
      await api('/recipes/' + idInput.value, 'PUT', body);
      showMessage(msg, 'Recipe updated successfully.', 'success');
    } else {
      const r = await api('/recipes', 'POST', body);
      showMessage(msg, 'Recipe added successfully (number ' + r.id + ').', 'success');
    }
    resetForm();
    await loadRecipes();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
});

(async () => {
  try {
    await loadCategoryOptions();
    await loadIngredients({});
    await loadRecipes();
  } catch (err) {
    showMessage(msg, 'Could not load data: ' + err.message, 'error');
  }
})();
