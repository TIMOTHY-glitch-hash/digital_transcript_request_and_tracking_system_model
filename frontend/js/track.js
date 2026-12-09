// Track request page
const STEPS = ['submitted', 'under_review', 'approved', 'issued'];
const params = new URLSearchParams(window.location.search);

const lookupForm = document.getElementById('lookup-form');
const listEl = document.getElementById('list');
const detailEl = document.getElementById('detail');
const messageEl = document.getElementById('message');
let currentStudent = '';

async function loadList(studentNumber) {
  hideMessage(messageEl);
  detailEl.innerHTML = '';
  currentStudent = studentNumber;
  try {
    const res = await apiFetch('?studentNumber=' + encodeURIComponent(studentNumber));
    if (!res.ok) return showError(messageEl, res.body);
    const items = res.body.data;
    if (!items.length) {
      listEl.innerHTML = '<p class="muted">No requests found for that student number.</p>';
      return;
    }
    listEl.innerHTML = '<h2>Your requests</h2>' + items
      .map((r) => `<button class="list-item" data-id="${escapeHtml(r.id)}">
        <span><b>${escapeHtml(r.type === 'official' ? 'Official' : 'Unofficial')} transcript, ${escapeHtml(r.copies)} copies</b><br>
        <span class="muted">${escapeHtml(formatDate(r.createdAt))}</span></span>${statusChip(r.status)}</button>`)
      .join('');
  } catch {
    showMessage(messageEl, SERVER_DOWN);
  }
}

async function loadDetail(id) {
  hideMessage(messageEl);
  try {
    const res = await apiFetch('/' + encodeURIComponent(id));
    if (!res.ok) {
      detailEl.innerHTML = '';
      return showError(messageEl, res.body);
    }
    renderDetail(res.body.data);
  } catch {
    showMessage(messageEl, SERVER_DOWN);
  }
}

function renderStepper(status) {
  const idx = Math.max(STEPS.indexOf(status), 1); // rejected sits at the review step
  return '<ol class="stepper">' + STEPS.map((s, i) => {
    const cls = i < idx ? 'done' : i === idx ? 'current' : 'todo';
    return `<li class="step ${cls}"><span class="dot">${i + 1}</span>${escapeHtml(STATUS_LABELS[s])}</li>`;
  }).join('') + '</ol>';
}

function renderDetail(r) {
  const history = [...r.history].reverse().map((h) => `
    <li>${statusChip(h.status)}<div><b>${escapeHtml(h.note || STATUS_LABELS[h.status])}</b>
    <span class="muted">${escapeHtml(formatDate(h.at))}</span></div></li>`).join('');
  const rejected = r.status === 'rejected';
  const rejectNote = rejected ? r.history[r.history.length - 1].note : '';

  detailEl.innerHTML = `
    <div class="card">
      <div class="card-head">
        <div><h1>${escapeHtml(r.type === 'official' ? 'Official' : 'Unofficial')} transcript, ${escapeHtml(r.copies)} copies</h1>
        <p>Request ID ${escapeHtml(r.id)} | ${escapeHtml(r.deliveryMethod === 'pickup' ? 'Pickup' : 'Email')}</p></div>
        ${statusChip(r.status)}
      </div>
      ${rejected ? `<div class="msg msg-error" style="margin-top:20px">This request was rejected. Reason: ${escapeHtml(rejectNote)}</div>` : ''}
      ${renderStepper(r.status)}
    </div>
    <div class="card"><h2>History</h2><ul class="history">${history}</ul></div>
    <div class="card card-head" style="align-items:center">
      <p>Cancelling is only possible while a request is still submitted.</p>
      <button id="cancel-btn" class="btn btn-secondary" ${r.status === 'submitted' ? '' : 'disabled'}>Cancel request</button>
    </div>`;

  document.getElementById('cancel-btn').addEventListener('click', () => cancelRequest(r.id));
}

async function cancelRequest(id) {
  if (!window.confirm('Cancel this request? This cannot be undone.')) return;
  try {
    const res = await apiFetch('/' + encodeURIComponent(id), { method: 'DELETE' });
    if (res.ok) {
      detailEl.innerHTML = '';
      showMessage(messageEl, 'Your request was cancelled.', 'success');
      if (currentStudent) loadList(currentStudent).then(() => showMessage(messageEl, 'Your request was cancelled.', 'success'));
    } else {
      showError(messageEl, res.body);
    }
  } catch {
    showMessage(messageEl, SERVER_DOWN);
  }
}

lookupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const sn = lookupForm.elements.studentNumber.value.trim();
  if (sn) loadList(sn);
});

listEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-id]');
  if (btn) loadDetail(btn.dataset.id);
});

if (params.get('id')) loadDetail(params.get('id'));
