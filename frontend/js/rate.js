
const form = document.querySelector('#rate-form');
const msg = document.querySelector('#message');

const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const recipeInput = document.querySelector('#recipe');
const ratingInput = document.querySelector('#rating');
const commentInput = document.querySelector('#comment');

// Load recipes into the select menu
async function loadRecipes() {
  try {
    const recipes = await api('/recipes');

    recipeInput.innerHTML = '<option value="">Select a recipe</option>';

    recipes.forEach(recipe => {
      const option = el('option', '', recipe.title);
      option.value = recipe.id;
      recipeInput.appendChild(option);
    });

    const params = new URLSearchParams(location.search);
    const recipeId = params.get('recipe');

    if (recipeId) {
      recipeInput.value = recipeId;
    }
  } catch (err) {
    showMessage(msg, 'Could not load recipes: ' + err.message, 'error');
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  clearErrors(form);
  hideMessage(msg);

  let valid = true;

  if (!nameInput.value.trim()) {
    setFieldError(nameInput, 'Name is required.');
    valid = false;
  }

  if (!EMAIL_RE.test(emailInput.value.trim())) {
    setFieldError(emailInput, 'Enter a valid email address.');
    valid = false;
  }

  if (!recipeInput.value) {
    setFieldError(recipeInput, 'Please choose a recipe.');
    valid = false;
  }

  if (!ratingInput.value) {
    setFieldError(ratingInput, 'Please select a rating.');
    valid = false;
  }

  if (!commentInput.value.trim()) {
    setFieldError(commentInput, 'Please write a comment.');
    valid = false;
  }

  if (!valid) return;

  try {
    await api('/reviews', 'POST', {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      recipe_id: Number(recipeInput.value),
      rating: Number(ratingInput.value),
      comment: commentInput.value.trim()
    });

    showMessage(msg, 'Your review was submitted successfully!', 'success');
    form.reset();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
});

loadRecipes();
