const products = [
  { file: 'Busch.jpeg', name: 'Busch' },
  { file: 'Höhle.jpeg', name: 'Höhle' },
  { file: 'Laubbaum1.jpeg', name: 'Laubbaum 1' },
  { file: 'Laubbaum2.jpeg', name: 'Laubbaum 2' },
  { file: 'Obstbaum.jpeg', name: 'Obstbaum' },
  { file: 'Obstbaum3.jpeg', name: 'Obstbaum 3' },
  { file: 'Schwammerl.jpeg', name: 'Schwammerl' },
  { file: 'SetBäumeObst1.jpeg', name: 'Set Bäume Obst 1' },
  { file: 'SetObstBaum2.jpeg', name: 'Set Obst Baum 2' },
  { file: 'Tanne1.jpeg', name: 'Tanne 1' },
  { file: 'Tanne2.jpeg', name: 'Tanne 2' },
];

const EXAMPLE_PRICE = 13;

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.innerHTML = `
    <div class="product-image">
      <img src="image/Portfolio/${product.file}" alt="${product.name}" loading="lazy">
      <button class="product-add" type="button" aria-label="${product.name} in den Warenkorb legen">+</button>
    </div>
    <div class="product-info">
      <h3 class="product-name">${product.name}</h3>
      <p class="product-price">${window.Cart.formatPrice(EXAMPLE_PRICE)}</p>
    </div>
  `;

  card.querySelector('.product-add').addEventListener('click', () => {
    window.Cart.add({ name: product.name, price: EXAMPLE_PRICE });
  });

  return card;
}

const track = document.getElementById('belt-track');
const viewport = document.querySelector('.belt-viewport');

if (track && viewport) {
  // Liste zweimal einfügen, damit das Band nahtlos in sich zurückläuft.
  [...products, ...products].forEach((product) => {
    track.appendChild(createProductCard(product));
  });

  const cards = track.querySelectorAll('.product-card');
  const MIN_SCALE = 0.72;
  const MAX_SCALE = 1.18;

  function updateCardScales() {
    const viewportRect = viewport.getBoundingClientRect();
    const centerX = viewportRect.left + viewportRect.width / 2;
    const falloff = viewportRect.width / 2;

    cards.forEach((card) => {
      const cardRect = card.getBoundingClientRect();
      const cardCenterX = cardRect.left + cardRect.width / 2;
      const distance = Math.abs(cardCenterX - centerX);
      const proximity = Math.max(0, 1 - distance / falloff);
      const scale = MIN_SCALE + proximity * (MAX_SCALE - MIN_SCALE);

      card.style.transform = `scale(${scale.toFixed(3)})`;
      card.style.zIndex = Math.round(scale * 100);
    });

    requestAnimationFrame(updateCardScales);
  }

  requestAnimationFrame(updateCardScales);
}

document.querySelectorAll('.spotlight-add').forEach((button) => {
  button.addEventListener('click', () => {
    window.Cart.add({ name: button.dataset.name, price: Number(button.dataset.price) });
  });
});
