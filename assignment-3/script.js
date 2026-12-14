// Builds the HTML for ONE product card (same markup you had before)
function makeCard(product) {
  return `
    <div class="col">
      <div class="card product-card border-0 h-100">
        <a href="product.html" class="img-wrap"><img src="${product.image}" alt="${product.name}"></a>
        <button class="btn add-btn" data-id="${product.id}">Add to Cart</button>
        <div class="card-body px-0 pt-2">
          <h3 class="p-name">${product.name}</h3>
          <p class="p-meta">${product.meta}</p>
          <p class="p-price">PKR ${product.price.toLocaleString("en-US")}</p>
          <div><span class="swatch navy"></span><span class="swatch slate"></span></div>
        </div>
      </div>
    </div>`;
}

// Loads products.json and fills both grids
async function loadProducts() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) {
      throw new Error("Could not load products.json");
    }
    const products = await response.json();

    const focusProducts = products.filter(p => p.section === "focus");
    const denimProducts = products.filter(p => p.section === "denim");

    document.getElementById("focus-grid").innerHTML = focusProducts.map(makeCard).join("");
    document.getElementById("denim-grid").innerHTML = denimProducts.map(makeCard).join("");
  } catch (error) {
    console.error("Problem loading products:", error);
  }
}

loadProducts();