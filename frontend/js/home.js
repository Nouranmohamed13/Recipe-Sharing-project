// Home page: latest 3 recipes from GET /recipes
async function loadLatest() {
  const box = document.querySelector('#latest');
  const msg = document.querySelector('#message');
  try {
    const recipes = await api('/recipes?limit=3');
    box.innerHTML = '';
    if (!recipes.length) {
      showMessage(msg, 'No recipes yet.', 'info');
      return;
    }
    recipes.forEach(r => box.appendChild(recipeCard(r)));
  } catch (err) {
    showMessage(msg, 'Could not load recipes: ' + err.message, 'error');
  }
}
loadLatest();
