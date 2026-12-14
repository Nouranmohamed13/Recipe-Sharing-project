
const msg = document.querySelector('#message');
const emailInput = document.querySelector('#email');
const searchBtn = document.querySelector('#search-btn');
const reviewsContainer = document.querySelector('#reviews');

async function loadMyReviews() {
  const email = emailInput.value.trim();

  hideMessage(msg);

  if (!EMAIL_RE.test(email)) {
    showMessage(msg, 'Please enter a valid email address.', 'error');
    return;
  }

  try {
    const list = await api('/reviews?search=' + encodeURIComponent(email));

    const myReviews = list.filter(review =>
      review.email.toLowerCase() === email.toLowerCase()
    );

    reviewsContainer.innerHTML = '';

    if (!myReviews.length) {
      reviewsContainer.appendChild(
        el('p', '', 'No reviews found for this email.')
      );
      return;
    }

    myReviews.forEach(review => {
      const card = el('article', 'review-card');

      card.appendChild(el('h3', '', review.recipe_title));
      card.appendChild(el('div', 'stars', stars(review.rating)));
      card.appendChild(el('p', '', review.comment));
      card.appendChild(el('p', 'meta', 'Status: ' + review.status));

      if (review.status === 'visible') {
        const hideBtn = el('button', 'btn small secondary', 'Hide Review');
        hideBtn.type = 'button';

        hideBtn.addEventListener('click', () =>
          hideReview(review.id)
        );

        card.appendChild(hideBtn);
      }

      reviewsContainer.appendChild(card);
    });
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
}

async function hideReview(id) {
  try {
    await api('/reviews/' + id + '/status', 'PATCH', {
      status: 'hidden'
    });

    showMessage(msg, 'Your review is now hidden.', 'success');
    await loadMyReviews();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
}

searchBtn.addEventListener('click', loadMyReviews);

emailInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    loadMyReviews();
  }
});
