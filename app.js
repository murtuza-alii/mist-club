const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Centralized product image slots.
// Replace any `null` with a real photo path (e.g. 'assets/products/soft-hours.png')
// or URL. Transparent PNG or WebP recommended. Every matching slot across the page
// (hero, product cards, snap demo, details, and shopping bag) will automatically
// switch from the CSS placeholder bottle to the real photo, with safe fallback.
const PRODUCT_IMAGES = {
  'soft-hours': null,
  'sun-day': null,
  'afterglow': null,
  detail: null,
};

function getProductImageSrc(key) {
  return key && PRODUCT_IMAGES[key] ? PRODUCT_IMAGES[key] : null;
}

function hydrateProductMedia(slot) {
  const img = $('.product-photo', slot);
  if (!img) return;
  const key = slot.dataset.productMedia;
  const src = getProductImageSrc(key) || img.getAttribute('src');
  if (!src) {
    slot.classList.remove('has-photo');
    img.hidden = true;
    return;
  }
  const onLoad = () => {
    img.hidden = false;
    slot.classList.add('has-photo');
  };
  const onError = () => {
    img.hidden = true;
    slot.classList.remove('has-photo');
  };
  img.addEventListener('load', onLoad, { once: true });
  img.addEventListener('error', onError, { once: true });
  if (img.getAttribute('src') !== src) img.src = src;
  else if (img.complete && img.naturalWidth > 0) onLoad();
}

function applyProductImages() {
  $$('[data-product-media]').forEach(hydrateProductMedia);
}
applyProductImages();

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
  items.innerHTML = bag.map((item, index) => {
    const mediaKey = item.media || item.name.toLowerCase().replace(/\s+/g, '-');
    const photoSrc = getProductImageSrc(mediaKey);
    const swatchInner = photoSrc
      ? `<img class="cart-photo" src="${photoSrc}" alt="${item.name} pocket mist" />`
      : '✳';
    return `<div class="cart-item"><div class="cart-swatch${photoSrc ? ' has-photo' : ''}">${swatchInner}</div><div><b>${item.name}</b><small>30 ml · Qty ${item.quantity}</small></div><strong>₹${(item.price * item.quantity).toLocaleString('en-IN')}</strong><button class="remove-item" data-index="${index}" aria-label="Remove ${item.name}" style="grid-column:2;border:0;background:none;text-align:left;padding:5px 0 0;font-size:8px;color:#8c867c;text-decoration:underline;cursor:pointer">Remove</button></div>`;
  }).join('');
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
    else bag.push({ name, price: Number(add.dataset.price), media: add.dataset.media || name.toLowerCase().replace(/\s+/g, '-'), quantity: 1 });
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

// Pointer-driven bottle snap onto the magnetic ring on the BACK of the phone.
const bottle = $('#draggable-bottle');
const phone = $('#phone-target');
const magTarget = $('#magsafe-target') || phone;
const snapTopLabel = $('#snap-top-label');
const snapSuccess = $('#snap-success');
const snapCallout = $('#snap-callout');
const snapReset = $('#snap-reset');
let drag = null;
let isSnapped = false;

function resetSnap() {
  isSnapped = false;
  bottle.style.transition = '';
  bottle.style.transform = '';
  bottle.classList.remove('snapped', 'dragging');
  phone.classList.remove('is-target', 'is-snapped');
  if (snapTopLabel) snapTopLabel.hidden = false;
  if (snapSuccess) snapSuccess.classList.remove('visible');
  if (snapCallout) snapCallout.hidden = false;
  if (snapReset) snapReset.hidden = true;
}

bottle.addEventListener('pointerdown', event => {
  if (isSnapped) return;
  const startRect = bottle.getBoundingClientRect();
  drag = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    originX: startRect.left + startRect.width / 2,
    originY: startRect.top + startRect.height / 2,
    moved: false,
  };
  bottle.style.transition = '';
  bottle.setPointerCapture(event.pointerId);
  bottle.classList.add('dragging');
});

bottle.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
  bottle.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(-3deg) scale(1.04)`;
  const bottleRect = bottle.getBoundingClientRect();
  const phoneRect = phone.getBoundingClientRect();
  const centerX = bottleRect.left + bottleRect.width / 2;
  const centerY = bottleRect.top + bottleRect.height / 2;
  const near = centerX > phoneRect.left - 34 && centerX < phoneRect.right + 34 && centerY > phoneRect.top - 30 && centerY < phoneRect.bottom + 30;
  phone.classList.toggle('is-target', near);
});

function releaseBottle(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const wasDragged = drag.moved;
  const originX = drag.originX;
  const originY = drag.originY;
  drag = null;
  bottle.classList.remove('dragging');
  phone.classList.remove('is-target');
  if (!wasDragged) { bottle.style.transform = ''; openWaitlist(); return; }
  const bottleRect = bottle.getBoundingClientRect();
  const phoneRect = phone.getBoundingClientRect();
  const targetRect = magTarget.getBoundingClientRect();
  const bx = bottleRect.left + bottleRect.width / 2;
  const by = bottleRect.top + bottleRect.height / 2;
  const landed = bx > phoneRect.left - 36 && bx < phoneRect.right + 36 && by > phoneRect.top - 36 && by < phoneRect.bottom + 36;
  if (!landed) { bottle.style.transform = ''; return; }
  const tx = targetRect.left + targetRect.width / 2;
  const ty = targetRect.top + targetRect.height / 2;
  const snapDx = tx - originX;
  const snapDy = ty - originY;
  bottle.style.transition = 'transform 420ms cubic-bezier(.23,1,.32,1), box-shadow 260ms ease';
  bottle.style.transform = `translate3d(${snapDx}px, ${snapDy}px, 0) rotate(6deg) scale(.86)`;
  bottle.classList.add('snapped');
  phone.classList.add('is-snapped');
  isSnapped = true;
  if (snapTopLabel) snapTopLabel.hidden = true;
  if (snapCallout) snapCallout.hidden = true;
  if (snapSuccess) snapSuccess.classList.add('visible');
  if (snapReset) snapReset.hidden = false;
  setTimeout(openWaitlist, 620);
}
bottle.addEventListener('pointerup', releaseBottle);
bottle.addEventListener('pointercancel', releaseBottle);
if (snapReset) snapReset.addEventListener('click', resetSnap);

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
