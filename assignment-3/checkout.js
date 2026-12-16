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

// ---------- Validation with regular expressions ----------
const rules = {
  firstname: /^[A-Za-z][A-Za-z '-]{1,29}$/,
  lastname:  /^[A-Za-z][A-Za-z '-]{1,29}$/,
  email:     /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone:     /^03\d{2}-\d{7}$/,
  address:   /^[A-Za-z0-9\s,.#\/'-]{5,100}$/
};

const form = document.getElementById("checkout-form");
const fields = form.querySelectorAll("#firstname, #lastname, #email, #phone, #address, #city");

// Checks ONE field. Shows or hides its error. Returns true if it is fine.
function checkField(input) {
  let ok;

  if (rules[input.id]) {
    ok = rules[input.id].test(input.value.trim());   // test against the regex
  } else {
    ok = input.value !== "";                         // the city dropdown: must pick one
  }

  input.classList.toggle("is-invalid", !ok);         // add class if NOT ok
  return ok;
}

// Check each field when the user leaves it, and re-check while they fix it
fields.forEach(field => {
  field.addEventListener("blur", () => checkField(field));
  field.addEventListener("input", () => {
    if (field.classList.contains("is-invalid")) {
      checkField(field);
    }
  });
});

// When the user presses PLACE ORDER
form.addEventListener("submit", function (event) {
  event.preventDefault();                     // always stop the normal submit

  if (cart.length === 0) {
    alert("Your cart is empty. Add something first.");
    return;
  }

  // check every field (map runs checkField on all of them)
  const results = [...fields].map(checkField);
  const allGood = results.every(result => result === true);

  if (!allGood) {
    form.querySelector(".is-invalid").focus();   // jump to the first mistake
    return;                                      // STOP here: order is blocked
  }

  // Everything is valid: place the order
  const firstName = document.getElementById("firstname").value.trim();

  cart = [];
  saveCart();
  updateBadge();

  document.querySelector(".co-left .co-inner").innerHTML = `
    <div class="text-center py-5">
      <h2 class="h3">Thank you, ${firstName}!</h2>
      <p>Your order has been placed.</p>
      <a href="index.html" class="btn btn-dark rounded-3">Continue shopping</a>
    </div>`;
});