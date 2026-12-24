let allProducts = [];

// Builds the HTML for ONE product card (same markup you had before)
function makeCard(product) {
  return `
    <div class="col">
      <div class="card product-card border-0 h-100">
        <a href="product.html?id=${product.id}" class="img-wrap"><img src="${product.image}" alt="${product.name}"></a>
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
async function loadProduct() {
  try {
    // one request for this product, one for the list (used by the small pictures)
    const [oneResponse, allResponse] = await Promise.all([
      fetch(API_URL + "/products/" + productId),
      fetch(API_URL + "/products")
    ]);

    if (oneResponse.status === 404) {
      document.getElementById("product-area").innerHTML =
        '<p>Product not found. <a href="index.html">Back to shop</a></p>';
      return;
    }
    if (!oneResponse.ok || !allResponse.ok) {
      throw new Error("Server error");
    }

    currentProduct = await oneResponse.json();
    const products = await allResponse.json();
    showProduct(products);
  } catch (error) {
    console.error("Problem loading product:", error);
    document.getElementById("product-area").innerHTML =
      "<p>Could not reach the server. Is it running (npm start)?</p>";
  }
}

loadProducts();

// Listen for clicks on any "Add to Cart" button
document.addEventListener("click", function (event) {
  const button = event.target.closest(".add-btn");
  if (!button) return;                       // the click was not on an Add button

  const id = Number(button.dataset.id);      // read data-id from the button
  const product = allProducts.find(p => p.id === id);

  if (product) {
    addToCart(product);
  }
});