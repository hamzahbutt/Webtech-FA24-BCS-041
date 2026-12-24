// 21990 -> "Rs 21,990.00"
function money(amount) {
  return "Rs " + amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Draws the whole cart on the page
function renderCart() {
  const itemsBox = document.getElementById("cart-items");
  const footer = document.getElementById("cart-footer");

  // Empty cart: show a message and hide the total/checkout area
  if (cart.length === 0) {
    itemsBox.innerHTML =
      '<p class="py-4">Your cart is empty. <a href="index.html" class="text-decoration-underline">Continue shopping</a></p>';
    footer.hidden = true;
    return;
  }

  footer.hidden = false;

  // map: turn every cart item into one row of HTML
  itemsBox.innerHTML = cart.map(item => `
    <div class="cart-row">
      <img src="${item.image}" alt="${item.name}">

      <div>
        <div class="fw-semibold">${item.name}</div>
        <div class="small text-secondary mb-2">${money(item.price)} each</div>
        <div class="cart-qty">
          <button type="button" data-action="minus" data-id="${item.id}">-</button>
          <span>${item.qty}</span>
          <button type="button" data-action="plus" data-id="${item.id}">+</button>
        </div>
      </div>

      <div class="text-end">
        <div class="fw-bold mb-2">${money(item.price * item.qty)}</div>
        <button type="button" class="btn btn-sm btn-outline-dark rounded-0"
                data-action="remove" data-id="${item.id}">Remove</button>
      </div>
    </div>`).join("");

  // reduce: add up price x quantity for every item
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  document.getElementById("cart-total").textContent = money(total);
}

// One listener for all the -, + and Remove buttons
document.getElementById("cart-items").addEventListener("click", function (event) {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;                       // click was not on one of our buttons

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  const item = cart.find(i => i.id === id);
  if (!item) return;

  if (action === "plus") {
    changeQty(id, 1);
  }
  if (action === "minus" && item.qty > 1) {   // minus stops at 1, use Remove to delete
    changeQty(id, -1);
  }
  if (action === "remove") {
    removeFromCart(id);
  }

  renderCart();                           // redraw so the page shows the new numbers
});

renderCart();