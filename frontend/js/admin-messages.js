// Messages: GET /messages, PATCH /messages/:id (mark as read), DELETE /messages/:id
const msg = document.querySelector('#message');
const tbody = document.querySelector('#messages');

async function loadMessages() {
  const list = await api('/messages');
  tbody.innerHTML = '';
  if (!list.length) {
    const tr = el('tr');
    const td = el('td', '', 'No messages.');
    td.colSpan = 6;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  list.forEach(m => {
    const tr = el('tr');
    if (!m.is_read) tr.classList.add('unread');   // unread messages are bold
    tr.appendChild(el('td', '', m.id));
    tr.appendChild(el('td', '', m.name));
    tr.appendChild(el('td', '', m.email));
    tr.appendChild(el('td', 'msg-text', m.message));
    tr.appendChild(el('td', '', new Date(m.created_at).toLocaleString()));
    const act = el('td', 'actions');
    if (!m.is_read) {
      const read = el('button', 'btn small success', 'Mark as read');
      read.type = 'button';
      read.addEventListener('click', () => markRead(m.id));
      act.appendChild(read);
    }
    const del = el('button', 'btn small danger', 'Delete');
    del.type = 'button';
    del.addEventListener('click', () => removeMessage(m.id));
    act.appendChild(del);
    tr.appendChild(act);
    tbody.appendChild(tr);
  });
}

async function markRead(id) {
  try {
    await api('/messages/' + id, 'PATCH', { is_read: true });
    showMessage(msg, 'Message marked as read.', 'success');
    await loadMessages();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
}

async function removeMessage(id) {
  if (!confirm('Delete message #' + id + '?')) return;
  try {
    await api('/messages/' + id, 'DELETE');
    showMessage(msg, 'Message deleted.', 'success');
    await loadMessages();
  } catch (err) {
    showMessage(msg, err.message, 'error');
  }
}

loadMessages().catch(err => showMessage(msg, 'Could not load messages: ' + err.message, 'error'));
