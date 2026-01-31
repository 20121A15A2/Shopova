/* ============================================================
   SHOPOVA — Shared App Logic
   ============================================================ */

// ---- Product Data Store ----
const PRODUCTS = [
  { id:1,  name:"Minimalist Watch",       category:"Accessories", emoji:"⌚", price:189, oldPrice:240, desc:"Swiss movement, sapphire crystal glass, leather strap.",  badge:"sale" },
  { id:2,  name:"Leather Backpack",       category:"Bags",        emoji:"🎒", price:145, oldPrice:null, desc:"Genuine Italian leather, 25L capacity, laptop sleeve.", badge:"new" },
  { id:3,  name:"Running Shoes",          category:"Footwear",    emoji:"👟", price:128, oldPrice:175, desc:"Lightweight mesh upper, responsive cushioning sole.",   badge:"sale" },
  { id:4,  name:"Wool Overcoat",          category:"Outerwear",   emoji:"🧥", price:320, oldPrice:null, desc:"100% merino wool, tailored fit, timeless silhouette.", badge:null  },
  { id:5,  name:"Ceramic Mug Set",        category:"Home",        emoji:"☕", price:38,  oldPrice:null, desc:"Hand-painted, 340ml, microwave & dishwasher safe.",   badge:"new" },
  { id:6,  name:"Sunglasses",             category:"Accessories", emoji:"🕶️", price:94,  oldPrice:130, desc:"Polarised lenses, titanium frame, UV400 protection.",  badge:"sale" },
  { id:7,  name:"Denim Jacket",           category:"Outerwear",   emoji:"🧥", price:210, oldPrice:null, desc:"Stonewashed denim, relaxed fit, inner fleece lining.", badge:null  },
  { id:8,  name:"Yoga Mat",               category:"Home",        emoji:"🧘", price:56,  oldPrice:null, desc:"6mm thick, non-slip surface, eco-friendly TPE.",      badge:"new" },
  { id:9,  name:"Tote Bag",               category:"Bags",        emoji:"👜", price:62,  oldPrice:88,  desc:"Organic cotton canvas, reinforced handles, roomy.",   badge:"sale" },
  { id:10, name:"Desert Boots",           category:"Footwear",    emoji:"👞", price:172, oldPrice:null, desc:"Suede upper, crepe sole, timeless casual style.",     badge:null  },
  { id:11, name:"Scented Candle",         category:"Home",        emoji:"🕯️", price:29,  oldPrice:null, desc:"Soy wax, 48-hr burn time, cedar & vanilla scent.",   badge:"new" },
  { id:12, name:"Crossbody Bag",          category:"Bags",        emoji:"👝", price:88,  oldPrice:115, desc:"Water-resistant nylon, adjustable strap, slim profile.",badge:"sale" }
];

// ---- Cart State (in-memory) ----
let cart = [];

// ---- Toast System ----
function showToast(msg, icon = "✓") {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.querySelector(".toast-icon").textContent = icon;
  toast.querySelector(".toast-msg").textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

// ---- Cart Logic ----
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartBadge();
  showToast(`${product.name} added to cart`, "🛒");
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  updateCartBadge();
  renderCart();
}

function changeQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }
  updateCartBadge();
  renderCart();
}

function getCartTotal() {
  return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, i) => sum + i.qty, 0);
}

function updateCartBadge() {
  const badge = document.querySelector(".cart-badge");
  if (badge) {
    const count = getCartCount();
    badge.textContent = count;
    badge.style.display = count > 0 ? "flex" : "none";
  }
}

// ---- Mobile Menu ----
function initMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (toggle && navLinks) {
    toggle.addEventListener("click", () => navLinks.classList.toggle("open"));
  }
}

// ---- Highlight Active Nav ----
function setActiveNav() {
  const currentFile = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(a => {
    const href = a.getAttribute("href");
    a.classList.toggle("active", href === currentFile);
  });
}

// ---- Newsletter Form (index) ----
function initNewsletter() {
  const form = document.querySelector(".newsletter-form");
  if (!form) return;
  form.addEventListener("submit", function(e) {
    e.preventDefault();
    const input = form.querySelector("input");
    if (input.value.trim() === "") {
      showToast("Please enter your email", "⚠️");
      return;
    }
    showToast("Thanks for subscribing!", "🎉");
    input.value = "";
  });
}

// ---- Render Products (index) ----
function renderProducts(filter = "all") {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;
  const filtered = filter === "all" ? PRODUCTS : PRODUCTS.filter(p => p.category.toLowerCase() === filter);
  grid.innerHTML = filtered.map(p => `
    <div class="product-card">
      <div class="product-img-wrap">
        <span class="product-emoji">${p.emoji}</span>
        ${p.badge ? `<span class="product-badge ${p.badge === 'new' ? 'new' : ''}">${p.badge}</span>` : ''}
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <div class="product-footer">
          <div class="product-price">
            $${p.price}
            ${p.oldPrice ? `<span class="old-price">$${p.oldPrice}</span>` : ''}
          </div>
          <button class="add-to-cart-btn" onclick="addToCart(${p.id})" aria-label="Add ${p.name} to cart">+</button>
        </div>
      </div>
    </div>
  `).join("");
}

function initFilters() {
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", function() {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      this.classList.add("active");
      renderProducts(this.dataset.filter);
    });
  });
}

// ---- Render Cart (cart.html) ----
function renderCart() {
  const container = document.getElementById("cartContainer");
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.<br>Explore our collection and find something you love.</p>
        <a href="index.html" class="btn btn-primary">Browse Products</a>
      </div>`;
    document.querySelector(".cart-summary")?.remove();
    return;
  }

  // Re-inject summary if missing
  if (!document.querySelector(".cart-summary")) {
    const layout = document.querySelector(".cart-layout");
    layout.insertAdjacentHTML("beforeend", `
      <aside class="cart-summary">
        <h3>Order Summary</h3>
        <div id="summaryBody"></div>
        <div class="promo-input-wrap">
          <input type="text" id="promoInput" placeholder="Promo code">
          <button onclick="applyPromo()">Apply</button>
        </div>
        <button class="checkout-btn" onclick="showToast('Checkout coming soon!','🚀')">Proceed to Checkout</button>
      </aside>`);
  }

  const subtotal = getCartTotal();
  const shipping = subtotal > 200 ? 0 : 12;
  const tax = +(subtotal * 0.08).toFixed(2);
  const total = subtotal + shipping + tax;

  container.innerHTML = `
    <div class="cart-items-header">
      <span>Product</span><span>Price</span><span>Quantity</span><span>Total</span><span></span>
    </div>
    ${cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-name">
        <div class="cart-item-thumb">${item.emoji}</div>
        <div><h4>${item.name}</h4><p>${item.category}</p></div>
      </div>
      <span class="cart-price">$${item.price}</span>
      <div class="qty-control">
        <button class="qty-btn" onclick="changeQty(${item.id},-1)">−</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id},1)">+</button>
      </div>
      <span class="cart-price">$${(item.price * item.qty).toFixed(2)}</span>
      <button class="cart-remove" onclick="removeFromCart(${item.id})" aria-label="Remove">✕</button>
    </div>`).join("")}`;

  document.getElementById("summaryBody").innerHTML = `
    <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
    <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? '<span style="color:var(--clr-green)">Free</span>' : '$'+shipping.toFixed(2)}</span></div>
    <div class="summary-row"><span>Tax (8%)</span><span>$${tax.toFixed(2)}</span></div>
    <div class="summary-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>`;
}

function applyPromo() {
  const input = document.getElementById("promoInput");
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  if (code === "SAVE10" || code === "WELCOME") {
    showToast("Promo code applied! 🎉", "✓");
    input.value = "";
  } else {
    showToast("Invalid promo code", "⚠️");
  }
}

// ---- Contact Form (contact.html) ----
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", function(e) {
    e.preventDefault();
    let valid = true;

    // Clear previous errors
    form.querySelectorAll(".form-group").forEach(g => g.classList.remove("error"));

    // Validate Name
    const name = form.querySelector("#contactName");
    if (!name.value.trim() || name.value.trim().length < 2) {
      name.closest(".form-group").classList.add("error");
      valid = false;
    }

    // Validate Email
    const email = form.querySelector("#contactEmail");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim() || !emailRegex.test(email.value.trim())) {
      email.closest(".form-group").classList.add("error");
      valid = false;
    }

    // Validate Subject
    const subject = form.querySelector("#contactSubject");
    if (!subject.value) {
      subject.closest(".form-group").classList.add("error");
      valid = false;
    }

    // Validate Message
    const message = form.querySelector("#contactMessage");
    if (!message.value.trim() || message.value.trim().length < 10) {
      message.closest(".form-group").classList.add("error");
      valid = false;
    }

    if (!valid) {
      showToast("Please fix the highlighted fields", "⚠️");
      return;
    }

    // Success
    form.style.display = "none";
    document.getElementById("formSuccess").classList.add("show");
    showToast("Message sent successfully!", "✉️");
  });

  // Live clear error on input
  form.querySelectorAll("input, select, textarea").forEach(el => {
    el.addEventListener("input", function() {
      this.closest(".form-group").classList.remove("error");
    });
  });
}

// ---- Global Init ----
document.addEventListener("DOMContentLoaded", function() {
  setActiveNav();
  initMobileMenu();
  updateCartBadge();

  // Page-specific inits
  if (document.getElementById("productsGrid")) {
    renderProducts();
    initFilters();
  }
  if (document.getElementById("cartContainer")) {
    renderCart();
  }
  if (document.getElementById("contactForm")) {
    initContactForm();
  }
  initNewsletter();
});
