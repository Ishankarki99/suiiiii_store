const products = [
  {
    id: "p-001",
    name: "Aura Mechanical Keyboard",
    price: 149.99,
    category: "Keyboards",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80",
    description: "Hot-swappable low-latency keyboard with RGB underglow and aerospace-grade plate."
  },
  {
    id: "p-002",
    name: "Carbon-Fiber Mouse",
    price: 89.5,
    category: "Mice",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=1000&q=80",
    description: "Featherweight shell, optical 26K sensor, and tournament-grade polling performance."
  },
  {
    id: "p-003",
    name: "Nebula ANC Headset",
    price: 219.0,
    category: "Audio",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80",
    description: "Immersive audio profile with adaptive noise cancellation and memory-foam comfort."
  },
  {
    id: "p-004",
    name: "Velocity 4K Monitor",
    price: 579.99,
    category: "Displays",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1527443195645-1133f7f28990?auto=format&fit=crop&w=1000&q=80",
    description: "Ultra-fast 4K display with deep contrast tuning for creators and competitive play."
  },
  {
    id: "p-005",
    name: "Titan Dock Station",
    price: 129.99,
    category: "Accessories",
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1527443195645-1133f7f28990?auto=format&fit=crop&w=1000&q=80",
    description: "Premium dock with high-speed IO, pass-through charging, and dual-screen support."
  },
  {
    id: "p-006",
    name: "Phantom Wireless Mouse",
    price: 109.0,
    category: "Mice",
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=1000&q=80",
    description: "Ergonomic contour and near-zero click latency with adaptive glide feet."
  },
  {
    id: "p-007",
    name: "Rift Compact Keyboard",
    price: 99.0,
    category: "Keyboards",
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1595044426077-d36d9236d0d7?auto=format&fit=crop&w=1000&q=80",
    description: "Compact 75% layout with premium keycaps and programmable macro layers."
  },
  {
    id: "p-008",
    name: "Pulse Pro Earbuds",
    price: 79.99,
    category: "Audio",
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=1000&q=80",
    description: "Pocket-sized audio with active bass shaping and low-latency gaming mode."
  }
];

const CART_KEY = "siuuu_cart";
const THEME_KEY = "siuuu_theme";

const productGrid = document.getElementById("productGrid");
const cartItems = document.getElementById("cartItems");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartCount = document.getElementById("cartCount");
const subtotalValue = document.getElementById("subtotalValue");
const discountValue = document.getElementById("discountValue");
const totalValue = document.getElementById("totalValue");
const themeToggle = document.getElementById("themeToggle");
const priceRange = document.getElementById("priceRange");
const priceRangeValue = document.getElementById("priceRangeValue");
const resultsCount = document.getElementById("resultsCount");
const modal = document.getElementById("quickViewModal");
const promoInput = document.getElementById("promoInput");
const promoMessage = document.getElementById("promoMessage");
const checkoutBtn = document.getElementById("checkoutBtn");

let cart = [];
let promoApplied = false;
let activeCategories = new Set();
let priceLimit = Number(priceRange.value);
let previousTotal = 0;

function formatCurrency(value) {
  return `$${value.toFixed(2)}`;
}

function getStars(rating) {
  const full = Math.round(rating);
  return `${"★".repeat(full)}${"☆".repeat(5 - full)}`;
}

function saveCart() {
  localStorage.setItem(
    CART_KEY,
    JSON.stringify({
      items: cart,
      promoApplied
    })
  );
}

function loadCart() {
  const raw = localStorage.getItem(CART_KEY);
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw);
    cart = Array.isArray(parsed.items) ? parsed.items : [];
    promoApplied = Boolean(parsed.promoApplied);
    if (promoApplied) promoMessage.textContent = "CR7 applied: 7% off unlocked.";
  } catch (error) {
    cart = [];
    promoApplied = false;
  }
}

function applyStoredTheme() {
  const theme = localStorage.getItem(THEME_KEY) || "dark";
  document.body.setAttribute("data-theme", theme);
}

function toggleTheme() {
  const current = document.body.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  document.body.setAttribute("data-theme", next);
  localStorage.setItem(THEME_KEY, next);
}

function renderProducts() {
  const filtered = products.filter((product) => {
    const categoryMatch = activeCategories.size === 0 || activeCategories.has(product.category);
    const priceMatch = product.price <= priceLimit;
    return categoryMatch && priceMatch;
  });

  resultsCount.textContent = `${filtered.length} products`;

  productGrid.innerHTML = filtered
    .map(
      (product) => `
      <article class="product-card">
        <div class="img-wrap">
          <img src="${product.image}" alt="${product.name}">
          <button class="quick-view" data-id="${product.id}">Quick View</button>
        </div>
        <div class="product-body">
          <h3>${product.name}</h3>
          <div class="product-meta">
            <span>${product.category}</span>
            <span>${getStars(product.rating)}</span>
          </div>
          <strong>${formatCurrency(product.price)}</strong>
          <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
        </div>
      </article>`
    )
    .join("");
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  overlay.classList.add("show");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  overlay.classList.remove("show");
}

function animateTotal(from, to, duration = 360) {
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const value = from + (to - from) * progress;
    totalValue.textContent = formatCurrency(value);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function calculateTotals() {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = promoApplied ? subtotal * 0.07 : 0;
  const total = subtotal - discount;
  subtotalValue.textContent = formatCurrency(subtotal);
  discountValue.textContent = `- ${formatCurrency(discount)}`;
  animateTotal(previousTotal, total);
  previousTotal = total;
}

function renderCart() {
  if (!cart.length) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
  } else {
    cartItems.innerHTML = cart
      .map(
        (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <strong>${item.name}</strong>
          <p>${item.qty} x ${formatCurrency(item.price)}</p>
        </div>
        <button data-remove="${item.id}">Remove</button>
      </div>`
      )
      .join("");
  }

  cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  calculateTotals();
  saveCart();
}

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1
    });
  }
  renderCart();
  openCart();
}

function removeFromCart(productId) {
  cart = cart
    .map((item) => (item.id === productId ? { ...item, qty: item.qty - 1 } : item))
    .filter((item) => item.qty > 0);
  renderCart();
}

function openQuickView(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;
  document.getElementById("modalImage").src = product.image;
  document.getElementById("modalImage").alt = product.name;
  document.getElementById("modalName").textContent = product.name;
  document.getElementById("modalCategory").textContent = product.category;
  document.getElementById("modalDescription").textContent = product.description;
  document.getElementById("modalPrice").textContent = `Price: ${formatCurrency(product.price)}`;
  document.getElementById("modalRating").textContent = `Rating: ${product.rating}/5`;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  overlay.classList.add("show");
}

function closeQuickView() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  if (!cartDrawer.classList.contains("open")) {
    overlay.classList.remove("show");
  }
}

function celebrateConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({ length: 130 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.4,
    w: 6 + Math.random() * 6,
    h: 10 + Math.random() * 10,
    speed: 3 + Math.random() * 4,
    drift: -2 + Math.random() * 4,
    color: ["#4fffb4", "#56d5ff", "#ff5f7a", "#ffd166"][Math.floor(Math.random() * 4)],
    rotate: Math.random() * Math.PI
  }));

  let frames = 0;
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.y += p.speed;
      p.x += p.drift;
      p.rotate += 0.1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotate);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frames += 1;
    if (frames < 100) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  tick();
}

function applyPromoCode() {
  const code = promoInput.value.trim().toUpperCase();
  if (code === "CR7") {
    if (!promoApplied) celebrateConfetti();
    promoApplied = true;
    promoMessage.textContent = "Siuuu! CR7 activated for 7% off.";
    renderCart();
  } else {
    promoApplied = false;
    promoMessage.textContent = "Invalid code. Try CR7.";
    renderCart();
  }
}

function handleCheckout() {
  if (!cart.length) {
    promoMessage.textContent = "Your cart is empty. Add products first.";
    openCart();
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = promoApplied ? subtotal * 0.07 : 0;
  const total = subtotal - discount;
  alert(`Checkout successful!\nTotal charged: ${formatCurrency(total)}\nSiuuu!`);

  cart = [];
  promoApplied = false;
  promoInput.value = "";
  promoMessage.textContent = "";
  renderCart();
  closeCart();
}

function initFilters() {
  document.querySelectorAll(".category-filter").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        activeCategories.add(checkbox.value);
      } else {
        activeCategories.delete(checkbox.value);
      }
      renderProducts();
    });
  });

  priceRange.addEventListener("input", () => {
    priceLimit = Number(priceRange.value);
    priceRangeValue.textContent = formatCurrency(priceLimit);
    renderProducts();
  });
}

function bindEvents() {
  document.getElementById("cartToggle").addEventListener("click", openCart);
  document.getElementById("closeCart").addEventListener("click", closeCart);
  overlay.addEventListener("click", () => {
    closeCart();
    closeQuickView();
  });
  document.getElementById("closeModal").addEventListener("click", closeQuickView);
  document.getElementById("applyPromo").addEventListener("click", applyPromoCode);
  checkoutBtn.addEventListener("click", handleCheckout);
  themeToggle.addEventListener("click", toggleTheme);
  document.addEventListener("click", (event) => {
    const addButton = event.target.closest(".add-to-cart");
    if (addButton) addToCart(addButton.dataset.id);

    const removeButton = event.target.closest("[data-remove]");
    if (removeButton) removeFromCart(removeButton.dataset.remove);

    const quickButton = event.target.closest(".quick-view");
    if (quickButton) openQuickView(quickButton.dataset.id);
  });
}

function init() {
  applyStoredTheme();
  loadCart();
  renderProducts();
  renderCart();
  initFilters();
  bindEvents();
  priceRangeValue.textContent = formatCurrency(priceLimit);
}

init();
