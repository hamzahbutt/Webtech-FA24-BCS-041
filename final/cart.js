// ========== API settings ==========
// The backend address. If you change the server PORT in .env, change it here too.
const API_URL = "http://localhost:3000/api";

// ========== Login helpers (the token is kept in localStorage) ==========
function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch (error) {
    return null;
  }
}

function saveLogin(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function clearLogin() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

// Makes the header "Account" icon go to the login page, or log you out if you are logged in
function updateAccountLink() {
  const link = document.querySelector('a[aria-label="Account"]');
  if (!link) return;

  const user = getUser();
  if (getToken() && user) {
    link.href = "#";
    link.title = "Logged in as " + user.name + " (click to log out)";
    link.addEventListener("click", function (event) {
      event.preventDefault();
      if (confirm("Log out " + user.name + "?")) {
        clearLogin();
        window.location.reload();
      }
    });
  } else {
    link.href = "login.html";
    link.title = "Log in";
  }
}

// ========== Cart ==========
// Load the saved cart from the browser (or start with an empty list)
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Save the cart into the browser's storage
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Show the total number of items on the cart icon
function updateBadge() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const badge = document.querySelector(".cart-badge");
  if (badge) {
    badge.textContent = totalItems;
  }
}

// Add a product to the cart (qty defaults to 1)
function addToCart(product, qty = 1) {
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: qty
    });
  }

  saveCart();
  updateBadge();
}

// Change the quantity of one product (change is +1 or -1)
function changeQty(id, change) {
  cart = cart
    .map(item => item.id === id ? { ...item, qty: item.qty + change } : item)
    .filter(item => item.qty > 0);
  saveCart();
  updateBadge();
}

// Remove one product completely
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateBadge();
}

// Run once when the page opens
updateBadge();
updateAccountLink();
