
const statsContainer = document.querySelector('#stats');
const msg = document.querySelector('#message');
const form = document.querySelector('#contact-form');

async function loadStats() {
  try {
    const stats = await api('/stats');

    statsContainer.innerHTML = '';

    Object.entries(stats).forEach(([key, value]) => {
      const card = el('div', 'stat-card');
      card.appendChild(el('h3', '', String(value)));
      card.appendChild(
        el('p', '', key.replace(/_/g, ' '))
      );
      statsContainer.appendChild(card);
    });
  } catch (err) {
    statsContainer.textContent = 'Could not load statistics.';
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  clearErrors(form);
  hideMessage(msg);

  const name = form.querySelector('#name');
  const email = form.querySelector('#email');
  const subject = form.querySelector('#subject');
  const content = form.querySelector('#content');

  let valid = true;

  if (!name.value.trim()) {
    setFieldError(name, 'Name is required.');
    valid = false;
  }

  if (!EMAIL_RE.test(email.value.trim())) {
    setFieldError(email, 'Enter a valid email address.');
    valid = false;
  }

  if (!subject.value.trim()) {
    setFieldError(subject, 'Subject is required.');
    valid = false;
  }

  if (!content.value.trim()) {
    setFieldError(content, 'Message is required.');
    valid = false;
  }

  if (!valid) return;

  try {
    await api('/messages', 'POST', {
      name: name.value.trim(),
      email: email.value.trim(),
      subject: subject.value.trim(),
      content: content.value.trim()
    });

    showMessage(msg, 'Your message was sent successfully!', 'success');
    form.reset();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
});

loadStats();
