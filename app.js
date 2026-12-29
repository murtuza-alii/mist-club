const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const toast = $('#toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2300);
}

// Launch preview bag. Product additions are saved locally in this browser.
const bagKey = 'mist-club-preview-bag';
let bag = readBag();
function readBag() {
  try { return JSON.parse(localStorage.getItem(bagKey) || '[]'); } catch { return []; }
}
function saveBag() {
  try { localStorage.setItem(bagKey, JSON.stringify(bag)); } catch { /* Browsing still works if storage is unavailable. */ }
  renderBag();
}
function renderBag() {
  const count = bag.reduce((sum, item) => sum + item.quantity, 0);
  $('#bag-count').textContent = count;
  $('#cart-count-label').textContent = `(${count})`;
  $('#cart-subtotal').textContent = `₹${bag.reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString('en-IN')}`;
  const items = $('#cart-items');
  if (!bag.length) {
    items.innerHTML = '<p class="empty-cart">Your bag is taking a little breather.</p>';
    return;
  }
  items.innerHTML = bag.map((item, index) => `<div class="cart-item"><div class="cart-swatch">✳</div><div><b>${item.name}</b><small>30 ml · Qty ${item.quantity}</small></div><strong>₹${(item.price * item.quantity).toLocaleString('en-IN')}</strong><button class="remove-item" data-index="${index}" aria-label="Remove ${item.name}" style="grid-column:2;border:0;background:none;text-align:left;padding:5px 0 0;font-size:8px;color:#8c867c;text-decoration:underline;cursor:pointer">Remove</button></div>`).join('');
}
function openCart() {
  $('#cart-panel').classList.add('open');
  $('#cart-panel').setAttribute('aria-hidden', 'false');
  $('#cart-scrim').classList.add('open');
  document.body.style.overflow = 'hidden';
  $('#cart-close').focus();
}
function closeCart() {
  $('#cart-panel').classList.remove('open');
  $('#cart-panel').setAttribute('aria-hidden', 'true');
  $('#cart-scrim').classList.remove('open');
  document.body.style.overflow = '';
}
renderBag();
document.addEventListener('click', event => {
  const add = event.target.closest('.add-button');
  if (add) {
    const name = add.dataset.product;
    const existing = bag.find(item => item.name === name);
    if (existing) existing.quantity += 1;
    else bag.push({ name, price: Number(add.dataset.price), quantity: 1 });
    saveBag();
    showToast(`${name} added to your bag ✳`);
  }
  const remove = event.target.closest('.remove-item');
  if (remove) { bag.splice(Number(remove.dataset.index), 1); saveBag(); }
});
$('#bag-button').addEventListener('click', openCart);
$('#cart-close').addEventListener('click', closeCart);
$('#cart-scrim').addEventListener('click', closeCart);
$('#checkout-button').addEventListener('click', () => showToast('Checkout will open when the first drop launches.'));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeCart(); });

// Pointer-driven bottle snap. The phone highlights as the bottle enters its target.
const bottle = $('#draggable-bottle');
const playground = $('#snap-playground');
const phone = $('#phone-target');
let drag = null;
let isSnapped = false;
bottle.addEventListener('pointerdown', event => {
  if (isSnapped) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  bottle.setPointerCapture(event.pointerId);
  bottle.classList.add('dragging');
});
bottle.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
  bottle.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(-4deg) scale(1.04)`;
  const bottleRect = bottle.getBoundingClientRect();
  const phoneRect = phone.getBoundingClientRect();
  const centerX = bottleRect.left + bottleRect.width / 2;
  const centerY = bottleRect.top + bottleRect.height / 2;
  const near = centerX > phoneRect.left - 26 && centerX < phoneRect.right + 26 && centerY > phoneRect.top - 30 && centerY < phoneRect.bottom + 30;
  phone.classList.toggle('is-target', near);
});
function releaseBottle(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const wasDragged = drag.moved;
  drag = null;
  bottle.classList.remove('dragging');
  phone.classList.remove('is-target');
  if (!wasDragged) { bottle.style.transform = ''; openWaitlist(); return; }
  const bottleRect = bottle.getBoundingClientRect();
  const phoneRect = phone.getBoundingClientRect();
  const bx = bottleRect.left + bottleRect.width / 2;
  const by = bottleRect.top + bottleRect.height / 2;
  const px = phoneRect.left + phoneRect.width / 2;
  const py = phoneRect.top + phoneRect.height / 2;
  const landed = bx > phoneRect.left - 30 && bx < phoneRect.right + 30 && by > phoneRect.top - 36 && by < phoneRect.bottom + 36;
  if (!landed) { bottle.style.transform = ''; return; }
  const dx = px - bx;
  const dy = py - by;
  bottle.style.transition = 'transform 420ms cubic-bezier(.23,1,.32,1)';
  bottle.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(0deg) scale(.72)`;
  isSnapped = true;
  $('#snap-callout').hidden = true;
  $('#snap-success').classList.add('visible');
  setTimeout(openWaitlist, 480);
}
bottle.addEventListener('pointerup', releaseBottle);
bottle.addEventListener('pointercancel', releaseBottle);

const dialog = $('#waitlist-dialog');
function openWaitlist() { if (!dialog.open) dialog.showModal(); }
$('#waitlist-button').addEventListener('click', openWaitlist);
$('#dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
$('#waitlist-form').addEventListener('submit', event => {
  event.preventDefault();
  $('#waitlist-message').textContent = 'Thanks! This preview doesn’t send emails yet.';
  $('#waitlist-form button').textContent = 'You’re on the preview list';
});

// Vote selection persists on this device only; there is no shared tally service connected.
const voteKey = 'mist-club-preview-vote';
function showSavedVote(vote) {
  $('#vote-form').hidden = true;
  $('#vote-result').hidden = false;
  $('#result-copy').textContent = `${vote.scent} in ${vote.color} — a very good next drop.`;
}
try {
  const savedVote = JSON.parse(localStorage.getItem(voteKey) || 'null');
  if (savedVote?.scent && savedVote?.color) showSavedVote(savedVote);
} catch { /* The visitor can still vote for this page view. */ }
$('#vote-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const vote = { scent: form.get('scent'), color: form.get('color') };
  if (!vote.scent || !vote.color) return;
  try { localStorage.setItem(voteKey, JSON.stringify(vote)); } catch { /* Show the selection even when storage is unavailable. */ }
  showSavedVote(vote);
});
$('#edit-vote').addEventListener('click', () => {
  $('#vote-result').hidden = true;
  $('#vote-form').hidden = false;
  try {
    const vote = JSON.parse(localStorage.getItem(voteKey) || 'null');
    if (vote) {
      const scent = $(`#vote-form input[name="scent"][value="${CSS.escape(vote.scent)}"]`);
      const color = $(`#vote-form input[name="color"][value="${CSS.escape(vote.color)}"]`);
      if (scent) scent.checked = true;
      if (color) color.checked = true;
    }
  } catch { /* Form remains available. */ }
});

$('#newsletter-form').addEventListener('submit', event => {
  event.preventDefault();
  $('#newsletter-message').textContent = 'Thanks! This preview doesn’t send emails yet.';
  $('#newsletter-form button').textContent = '✓';
});

const menuButton = $('.menu-button');
menuButton.addEventListener('click', () => {
  const nav = $('.main-nav');
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menuButton.textContent = open ? '×' : '☰';
});
$$('.main-nav a').forEach(link => link.addEventListener('click', () => {
  $('.main-nav').classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
  menuButton.textContent = '☰';
}));
