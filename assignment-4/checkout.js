const SHIPPING = 299;   // must match the shipping fee in server/routes/orders.js

// 21990 -> "Rs 21,990.00"
function money(amount) {
  return "Rs " + amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// ---------- Order summary (grey box on the right) ----------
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
const submitBtn = form.querySelector('button[type="submit"]');

// Checks ONE field. Shows or hides its error. Returns true if it is fine.
function checkField(input) {
  let ok;

  if (rules[input.id]) {
    ok = rules[input.id].test(input.value.trim());
  } else {
    ok = input.value !== "";      // the city dropdown: must pick one
  }

  input.classList.toggle("is-invalid", !ok);
  return ok;
}

fields.forEach(field => {
  field.addEventListener("blur", () => checkField(field));
  field.addEventListener("input", () => {
    if (field.classList.contains("is-invalid")) {
      checkField(field);
    }
  });
});

// ---------- Login notice (you must be logged in to order) ----------
if (!getToken()) {
  const notice = document.createElement("div");
  notice.className = "alert alert-warning mt-3 mb-0";
  notice.innerHTML =
    'Please <a href="login.html?next=checkout.html" class="alert-link">log in</a> or ' +
    '<a href="register.html?next=checkout.html" class="alert-link">create an account</a> to place your order.';
  form.before(notice);
}

// Shows a red message above the PLACE ORDER button
function showOrderError(text) {
  let box = document.getElementById("order-error");
  if (!box) {
    box = document.createElement("div");
    box.id = "order-error";
    box.className = "alert alert-danger mt-3 mb-0";
    submitBtn.before(box);
  }
  box.textContent = text;
}

// ---------- PLACE ORDER ----------
form.addEventListener("submit", async function (event) {
  event.preventDefault();                       // we send the order ourselves

  if (cart.length === 0) {
    showOrderError("Your cart is empty. Add something first.");
    return;
  }

  const results = [...fields].map(checkField);
  if (!results.every(result => result === true)) {
    form.querySelector(".is-invalid").focus();  // jump to the first mistake
    return;
  }

  if (!getToken()) {
    window.location.href = "login.html?next=checkout.html";
    return;
  }

  // What we send to the server: customer details + only { id, qty } for each item.
  // (The server looks up the real prices itself.)
  const order = {
    customer: {
      name: document.getElementById("firstname").value.trim() + " " + document.getElementById("lastname").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      address: document.getElementById("address").value.trim(),
      city: document.getElementById("city").value
    },
    items: cart.map(item => ({ id: item.id, qty: item.qty }))
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "PLACING ORDER...";

  try {
    const response = await fetch(API_URL + "/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + getToken()
      },
      body: JSON.stringify(order)
    });
    const data = await response.json();

    if (response.status === 401) {              // token missing or expired
      clearLogin();
      window.location.href = "login.html?next=checkout.html";
      return;
    }

    if (!response.ok) {                         // 400 etc.: show the server's message
      showOrderError(data.error || "Could not place the order.");
      return;
    }

    // 201 Created: success
    cart = [];
    saveCart();
    updateBadge();

    document.querySelector(".co-left .co-inner").innerHTML = `
      <div class="text-center py-5">
        <h2 class="h3">Thank you, ${document.getElementById("firstname").value.trim()}!</h2>
        <p>Your order <strong>#${data.orderId}</strong> has been placed.</p>
        <p>Total paid: <strong>${money(data.total)}</strong></p>
        <a href="index.html" class="btn btn-dark rounded-3">Continue shopping</a>
      </div>`;
    renderSummary();
  } catch (error) {
    console.error("Order failed:", error);
    showOrderError("Cannot reach the server. Is it running (npm start)?");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "PLACE ORDER";
  }
});
