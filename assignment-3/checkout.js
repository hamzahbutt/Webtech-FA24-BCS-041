const SHIPPING = 299;   // flat shipping fee in Rs

// 21990 -> "Rs 21,990.00"
function money(amount) {
  return "Rs " + amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function renderSummary() {
  const itemsBox = document.getElementById("summary-items");

  if (cart.length === 0) {
    itemsBox.innerHTML =
      '<p class="text-secondary">Your cart is empty. <a href="index.html" class="text-decoration-underline">Continue shopping</a></p>';
  } else {
    itemsBox.innerHTML = cart.map(item => `
      <div class="sum-item">
        <div class="sum-img">
          <img src="${item.image}" alt="${item.name}">
          <span class="sum-qty">${item.qty}</span>
        </div>
        <div class="sum-info">${item.name}</div>
        <div class="sum-price">${money(item.price * item.qty)}</div>
      </div>`).join("");
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = cart.length > 0 ? SHIPPING : 0;

  document.getElementById("sum-subtotal").textContent = money(subtotal);
  document.getElementById("sum-shipping").textContent = money(shipping);
  document.getElementById("sum-total").textContent = money(subtotal + shipping);
}

renderSummary();