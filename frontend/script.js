// data.json faylındakı məhsullar: [şəkil adı, ad, kateqoriya, qiymət]
const products = [
  ["waffle", "Waffle with Berries", "Waffle", 6.5],
  ["creme-brulee", "Vanilla Bean Crème Brûlée", "Crème Brûlée", 7.0],
  ["macaron", "Macaron Mix of Five", "Macaron", 8.0],
  ["tiramisu", "Classic Tiramisu", "Tiramisu", 5.5],
  ["baklava", "Pistachio Baklava", "Baklava", 4.0],
  ["meringue", "Lemon Meringue Pie", "Pie", 5.0],
  ["cake", "Red Velvet Cake", "Cake", 4.5],
  ["brownie", "Salted Caramel Brownie", "Brownie", 4.5],
  ["panna-cotta", "Vanilla Panna Cotta", "Panna Cotta", 6.5]
];

const cart = new Map(); // məhsulun indeksi -> say (əlavə olunma sırası ilə)
const $ = (id) => document.getElementById(id);
const money = (n) => `$${n.toFixed(2)}`;
const image = (slug, size) => `assets/images/image-${slug}-${size}.jpg`;
const icon = (name) => `<img src="assets/images/icon-${name}.svg" alt="">`;

function control(i) {
  const name = products[i][1];
  const qty = cart.get(i);
  if (!qty) {
    return `<button type="button" class="control add" data-action="inc" data-id="${i}" aria-label="Add ${name} to cart">${icon("add-to-cart")}Add to Cart</button>`;
  }
  return `<div class="control stepper">
    <button type="button" data-action="dec" data-id="${i}" aria-label="Decrease ${name}">${icon("decrement-quantity")}</button>
    <span aria-live="polite">${qty}</span>
    <button type="button" data-action="inc" data-id="${i}" aria-label="Increase ${name}">${icon("increment-quantity")}</button>
  </div>`;
}

$("products").innerHTML = products.map(([slug, name, category, price], i) => `
  <li id="product-${i}">
    <div class="media">
      <picture>
        <source media="(min-width: 1100px)" srcset="${image(slug, "desktop")}">
        <source media="(min-width: 600px)" srcset="${image(slug, "tablet")}">
        <img src="${image(slug, "mobile")}" alt="${name}">
      </picture>
      <div class="slot">${control(i)}</div>
    </div>
    <p class="category">${category}</p>
    <h2 class="name">${name}</h2>
    <p class="price">${money(price)}</p>
  </li>`).join("");

function line(i, qty, inModal) {
  const [slug, name, , price] = products[i];
  return `<li class="line">
    ${inModal ? `<img class="thumb" src="${image(slug, "thumbnail")}" alt="">` : ""}
    <div class="info">
      <h3>${name}</h3>
      <span class="qty">${qty}x</span>
      <span class="unit">@ ${money(price)}</span>
      ${inModal ? "" : `<span class="sum">${money(price * qty)}</span>`}
    </div>
    ${inModal
      ? `<span class="sum">${money(price * qty)}</span>`
      : `<button type="button" class="remove" data-action="remove" data-id="${i}" aria-label="Remove ${name}">${icon("remove-item")}</button>`}
  </li>`;
}

function renderProduct(i) {
  const card = $(`product-${i}`);
  card.classList.toggle("selected", cart.has(i));
  card.querySelector(".slot").innerHTML = control(i);
}

function renderCart() {
  const items = [...cart];
  const count = items.reduce((sum, [, qty]) => sum + qty, 0);
  const total = money(items.reduce((sum, [i, qty]) => sum + products[i][3] * qty, 0));
  $("count").textContent = count;
  $("empty").hidden = count > 0;
  $("filled").hidden = count === 0;
  $("cart-list").innerHTML = items.map(([i, qty]) => line(i, qty, false)).join("");
  $("total").textContent = total;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const i = Number(button.dataset.id);
  const { action } = button.dataset;
  const qty = action === "remove" ? 0 : (cart.get(i) || 0) + (action === "inc" ? 1 : -1);

  if (qty > 0) cart.set(i, qty);
  else cart.delete(i);

  renderProduct(i);
  renderCart();

  // klaviatura istifadəçisi üçün fokus itməsin
  const card = $(`product-${i}`);
  (card.querySelector(`[data-action="${action}"]`) || card.querySelector("[data-action]")).focus({ preventScroll: action === "remove" });
});

$("confirm").addEventListener("click", () => {
  $("summary-list").innerHTML = [...cart].map(([i, qty]) => line(i, qty, true)).join("");
  $("summary-total").textContent = $("total").textContent;
  $("modal").showModal();
});

$("restart").addEventListener("click", () => {
  const ids = [...cart.keys()];
  cart.clear();
  ids.forEach(renderProduct);
  renderCart();
  $("modal").close();
});
