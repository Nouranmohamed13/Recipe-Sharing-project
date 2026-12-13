// Manage categories: GET /categories, POST, PUT /categories/:id, DELETE /categories/:id
const msg = document.querySelector('#message');
const form = document.querySelector('#category-form');
const tbody = document.querySelector('#categories');
const idInput = document.querySelector('#category-id');
const nameInput = document.querySelector('#name');
const cancelBtn = document.querySelector('#cancel-btn');

async function loadCategories() {
  const list = await api('/categories');
  tbody.innerHTML = '';
  if (!list.length) {
    const tr = el('tr');
    const td = el('td', '', 'No categories yet.');
    td.colSpan = 4;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  list.forEach(c => {
    const tr = el('tr');
    tr.appendChild(el('td', '', c.id));
    tr.appendChild(el('td', '', c.name));
    tr.appendChild(el('td', '', c.recipes_count));
    const act = el('td', 'actions');
    const edit = el('button', 'btn small', 'Edit');
    edit.type = 'button';
    edit.addEventListener('click', () => startEdit(c));
    const del = el('button', 'btn small danger', 'Delete');
    del.type = 'button';
    del.addEventListener('click', () => removeCategory(c));
    act.append(edit, del);
    tr.appendChild(act);
    tbody.appendChild(tr);
  });
}

function startEdit(c) {
  idInput.value = c.id;
  nameInput.value = c.name;
  document.querySelector('#form-title').textContent = 'Edit category #' + c.id;
  document.querySelector('#save-btn').textContent = 'Save changes';
  cancelBtn.classList.remove('hidden');
  hideMessage(msg);
  nameInput.focus();
}

function resetForm() {
  form.reset();
  idInput.value = '';
  clearErrors(form);
  document.querySelector('#form-title').textContent = 'Add a category';
  document.querySelector('#save-btn').textContent = 'Add category';
  cancelBtn.classList.add('hidden');
}
cancelBtn.addEventListener('click', resetForm);

async function removeCategory(c) {
  if (!confirm('Delete the category "' + c.name + '"?')) return;
  try {
    await api('/categories/' + c.id, 'DELETE');
    showMessage(msg, 'Category deleted.', 'success');
    await loadCategories();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  clearErrors(form);
  hideMessage(msg);
  if (!nameInput.value.trim()) {
    setFieldError(nameInput, 'Category name is required');
    return;
  }
  try {
    if (idInput.value) {
      await api('/categories/' + idInput.value, 'PUT', { name: nameInput.value.trim() });
      showMessage(msg, 'Category updated successfully.', 'success');
    } else {
      await api('/categories', 'POST', { name: nameInput.value.trim() });
      showMessage(msg, 'Category added successfully.', 'success');
    }
    resetForm();
    await loadCategories();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
});

loadCategories().catch(err => showMessage(msg, 'Could not load categories: ' + err.message, 'error'));
