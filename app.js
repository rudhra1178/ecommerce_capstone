const CART_KEY = "shopswift_cart_v1";
let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
let activeCategory = "All";
let searchQuery = "";

const appEl = document.getElementById("app");
const cartBadge = document.getElementById("cart-badge");

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateBadge();
}

function updateBadge() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalItems;
}

function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

// ---------- Route Views ----------
function renderHome() {
  const categories = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
  const filtered = PRODUCTS.filter((p) => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const matchQuery = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  appEl.innerHTML = `
    <section class="hero">
      <div>
        <h1>Product Catalog</h1>
        <p>Fast, responsive client-side shopping powered by modular JavaScript.</p>
      </div>
      <input
        type="search"
        id="search-input"
        class="search-bar"
        placeholder="Search products..."
        value="${searchQuery}"
        aria-label="Search products"
      />
    </section>

    <div class="filter-pills">
      ${categories
        .map(
          (cat) =>
            `<button class="pill ${cat === activeCategory ? "active" : ""}" data-cat="${cat}">${cat}</button>`
        )
        .join("")}
    </div>

    <section class="product-grid">
      ${
        filtered.length
          ? filtered
              .map(
                (p) => `
          <article class="card">
            <div>
              <span class="card-tag">${p.category}</span>
              <h3>${p.name}</h3>
              <p>${p.description}</p>
            </div>
            <div class="card-footer">
              <span class="price">₹${p.price.toLocaleString("en-IN")}</span>
              <button class="btn add-btn" data-id="${p.id}">Add to Cart</button>
            </div>
          </article>`
              )
              .join("")
          : `<p>No products match your search.</p>`
      }
    </section>
  `;

  document.getElementById("search-input").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderHome();
    const input = document.getElementById("search-input");
    input.focus();
    input.setSelectionRange(searchQuery.length, searchQuery.length);
  });

  document.querySelectorAll(".pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      renderHome();
    });
  });

  document.querySelectorAll(".add-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToCart(Number(btn.dataset.id));
      btn.textContent = "Added!";
      setTimeout(() => (btn.textContent = "Add to Cart"), 800);
    });
  });
}

function renderCategories() {
  const categories = [...new Set(PRODUCTS.map((p) => p.category))];
  appEl.innerHTML = `
    <h1>Browse by Category</h1>
    <div class="product-grid" style="margin-top: 1.5rem;">
      ${categories
        .map((cat) => {
          const count = PRODUCTS.filter((p) => p.category === cat).length;
          return `
            <article class="card">
              <h3>${cat}</h3>
              <p>${count} curated product${count > 1 ? "s" : ""} available</p>
              <button class="btn cat-jump" data-cat="${cat}">View ${cat}</button>
            </article>
          `;
        })
        .join("")}
    </div>
  `;

  document.querySelectorAll(".cat-jump").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      window.location.hash = "#home";
    });
  });
}

function renderCart() {
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  appEl.innerHTML = `
    <h1>Your Shopping Cart</h1>
    ${
      cart.length
        ? `
      <div class="cart-list">
        ${cart
          .map(
            (item) => `
          <div class="cart-item">
            <div>
              <h3>${item.name}</h3>
              <p>₹${item.price.toLocaleString("en-IN")} × ${item.qty}</p>
            </div>
            <button class="btn btn-danger remove-btn" data-id="${item.id}">Remove</button>
          </div>`
          )
          .join("")}
      </div>
      <div class="cart-summary">
        <h2>Total: ₹${total.toLocaleString("en-IN")}</h2>
        <button id="checkout-btn" class="btn">Place Order</button>
      </div>`
        : `<p style="margin-top: 1rem;">Your cart is empty. Head to <a href="#home">Catalog</a> to add items.</p>`
    }
  `;

  document.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.id)));
  });

  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      alert("Order placed successfully! (Demo checkout)");
      cart = [];
      saveCart();
      renderCart();
    });
  }
}

// ---------- Client-Side Hash Router ----------
function router() {
  const route = window.location.hash.replace("#", "") || "home";
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === route);
  });

  if (route === "categories") renderCategories();
  else if (route === "cart") renderCart();
  else renderHome();
}

window.addEventListener("hashchange", router);
updateBadge();
router();