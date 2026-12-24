// 1. Find out which product we are showing (from the ?id=5 part of the address)
const params = new URLSearchParams(window.location.search);
const productId = Number(params.get("id")) || 1;   // if there is no id, show product 1

let currentProduct = null;

// 2. Load products.json and find our product
async function loadProduct() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) {
      throw new Error("Could not load products.json");
    }
    const products = await response.json();

    currentProduct = products.find(p => p.id === productId);

    if (!currentProduct) {
      document.getElementById("product-area").innerHTML =
        '<p>Product not found. <a href="index.html">Back to shop</a></p>';
      return;
    }

    showProduct(products);
  } catch (error) {
    console.error("Problem loading product:", error);
  }
}

// 3. Put the product's details into the empty boxes on the page
function showProduct(products) {
  document.title = currentProduct.name + " - Outfitters";
  document.getElementById("crumb").textContent = currentProduct.name;
  document.getElementById("p-title").textContent = currentProduct.name;
  document.getElementById("p-meta").textContent = currentProduct.meta;
  document.getElementById("p-price").textContent = "PKR " + currentProduct.price.toLocaleString("en-US");

  const mainImg = document.getElementById("main-img");
  mainImg.src = currentProduct.image;
  mainImg.alt = currentProduct.name;

  // 4 small pictures: this product first, then 3 others
  const others = products.filter(p => p.id !== currentProduct.id);
  const thumbList = [currentProduct, ...others].slice(0, 4);

  document.getElementById("thumbs").innerHTML = thumbList.map(p => `
    <div class="col-3">
      <div class="img-wrap thumb" data-src="${p.image}">
        <img src="${p.image}" alt="${p.name}">
      </div>
    </div>`).join("");
}

// Clicking a small picture shows it big
document.getElementById("thumbs").addEventListener("click", function (event) {
  const thumb = event.target.closest(".thumb");
  if (thumb) {
    document.getElementById("main-img").src = thumb.dataset.src;
  }
});

// Clicking a size highlights it (and un-highlights the others)
document.getElementById("sizes").addEventListener("click", function (event) {
  const btn = event.target.closest(".size-btn");
  if (!btn) return;
  document.querySelectorAll(".size-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
});

// Quantity - and + buttons
const qtyInput = document.getElementById("qty");

document.getElementById("qty-minus").addEventListener("click", function () {
  qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);   // never below 1
});

document.getElementById("qty-plus").addEventListener("click", function () {
  qtyInput.value = Number(qtyInput.value) + 1;
});

// Add to Cart button
const addBtn = document.getElementById("add-to-cart");

addBtn.addEventListener("click", function () {
  if (!currentProduct) return;

  const qty = Math.max(1, Number(qtyInput.value) || 1);
  addToCart(currentProduct, qty);

  addBtn.textContent = "ADDED ✓";
  setTimeout(function () {
    addBtn.textContent = "ADD TO CART";
  }, 1200);
});

loadProduct();