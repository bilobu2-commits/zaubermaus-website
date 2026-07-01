(function () {
  const STORAGE_KEY = 'zaubermaus-cart';

  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  function formatPrice(amount) {
    return amount.toFixed(2).replace('.', ',') + ' €';
  }

  function getTotal(cart) {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function getCount(cart) {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function add(product) {
    const cart = loadCart();
    const existing = cart.find((item) => item.name === product.name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name: product.name, price: product.price, qty: 1 });
    }
    saveCart(cart);
    renderAll();
  }

  function changeQty(name, delta) {
    const cart = loadCart();
    const item = cart.find((i) => i.name === name);
    if (!item) return;
    item.qty += delta;
    saveCart(cart.filter((i) => i.qty > 0));
    renderAll();
  }

  function remove(name) {
    saveCart(loadCart().filter((i) => i.name !== name));
    renderAll();
  }

  function renderBadge() {
    const countEl = document.getElementById('cart-count');
    if (!countEl) return;
    const count = getCount(loadCart());
    countEl.textContent = String(count);
    countEl.hidden = count === 0;
  }

  function renderItems() {
    const itemsEl = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    if (!itemsEl || !totalEl) return;

    const cart = loadCart();

    if (cart.length === 0) {
      itemsEl.innerHTML = '<p class="cart-empty">Dein Warenkorb ist noch leer.</p>';
    } else {
      itemsEl.innerHTML = cart
        .map(
          (item) => `
        <div class="cart-item">
          <div class="cart-item-info">
            <span class="cart-item-name">${item.name}</span>
            <span class="cart-item-price">${formatPrice(item.price)} x ${item.qty}</span>
          </div>
          <div class="cart-item-actions">
            <button class="cart-qty-btn" type="button" data-action="dec" data-name="${item.name}" aria-label="Einen weniger">−</button>
            <span class="cart-item-qty">${item.qty}</span>
            <button class="cart-qty-btn" type="button" data-action="inc" data-name="${item.name}" aria-label="Einen mehr">+</button>
            <button class="cart-remove" type="button" data-action="remove" data-name="${item.name}" aria-label="${item.name} entfernen">×</button>
          </div>
        </div>`
        )
        .join('');
    }

    totalEl.textContent = formatPrice(getTotal(cart));
  }

  function togglePaymentSection() {
    const paymentEl = document.getElementById('cart-payment');
    if (!paymentEl) return;
    paymentEl.hidden = loadCart().length === 0;
  }

  function renderAll() {
    renderBadge();
    renderItems();
    togglePaymentSection();
  }

  function openModal() {
    const overlay = document.getElementById('cart-overlay');
    if (!overlay) return;
    renderItems();
    overlay.classList.add('open');
    document.body.classList.add('cart-open');
  }

  function closeModal() {
    const overlay = document.getElementById('cart-overlay');
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.classList.remove('cart-open');
  }

  function showSuccessMessage() {
    const itemsEl = document.getElementById('cart-items');
    if (itemsEl) {
      itemsEl.innerHTML =
        '<p class="cart-success">Danke für deine Bestellung! Die Zahlung ist eingegangen, wir melden uns zeitnah zum Versand.</p>';
    }
  }

  function setupPayPalButton() {
    const container = document.getElementById('paypal-button-container');
    if (!container) return;

    if (typeof paypal === 'undefined') {
      container.innerHTML =
        '<p class="cart-paypal-error">PayPal konnte nicht geladen werden. Bitte kontaktiere uns per <a href="mailto:veronika@lexhome.de">E-Mail</a>.</p>';
      return;
    }

    paypal
      .Buttons({
        style: { color: 'gold', shape: 'pill', label: 'pay', height: 45 },

        createOrder: function (data, actions) {
          const cart = loadCart();
          const total = getTotal(cart).toFixed(2);
          const description =
            cart
              .map((item) => `${item.qty}x ${item.name}`)
              .join(', ')
              .slice(0, 120) || 'Zaubermaus Bestellung';

          return actions.order.create({
            purchase_units: [
              {
                description: description,
                amount: { value: total, currency_code: 'EUR' },
              },
            ],
          });
        },

        onApprove: function (data, actions) {
          return actions.order.capture().then(function () {
            saveCart([]);
            showSuccessMessage();
            renderBadge();
            togglePaymentSection();
          });
        },

        onError: function (err) {
          console.error('PayPal Fehler:', err);
          alert('Beim Bezahlen ist ein Fehler aufgetreten. Bitte versuche es erneut oder schreib uns eine E-Mail.');
        },
      })
      .render('#paypal-button-container');
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderBadge();

    const cartButton = document.getElementById('cart-button');
    const closeButton = document.getElementById('cart-close');
    const overlay = document.getElementById('cart-overlay');
    const itemsEl = document.getElementById('cart-items');

    if (cartButton) cartButton.addEventListener('click', openModal);
    if (closeButton) closeButton.addEventListener('click', closeModal);

    if (overlay) {
      overlay.addEventListener('click', (event) => {
        if (event.target === overlay) closeModal();
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeModal();
    });

    if (itemsEl) {
      itemsEl.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-action]');
        if (!btn) return;
        const { action, name } = btn.dataset;
        if (action === 'inc') changeQty(name, 1);
        if (action === 'dec') changeQty(name, -1);
        if (action === 'remove') remove(name);
      });
    }

    setupPayPalButton();
    togglePaymentSection();
  });

  window.Cart = { add, formatPrice };
})();
