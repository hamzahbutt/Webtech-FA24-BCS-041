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

// Add one product to the cart
// Add a product to the cart (qty defaults to 1)
function addToCart(product, qty = 1) {
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.qty += qty;          // already in cart, so add to its quantity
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

// Run once when the page opens, so the number is correct right away
updateBadge();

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