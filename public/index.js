//import { formatDate } from "../../src/utils/helpers.js";

async function render() {
  await loadProducts();
  await loadSuppliers();
  attachEventHandlers();
}

async function loadProducts() {
  const tbody = document.querySelector("tbody");

  const productsResponse = await fetch("http://localhost:1115/products");

  const products = await productsResponse.json();
  console.log(products);

  products.forEach((product) => {
    tbody.innerHTML += `<tr>
          <th scope="row">${product.id}</th>
          <td>${product.name}</td>
          <td>${product.product_sku}</td>
          <td>${product.category}</td>
          <td>${product.unit_price}</td>
          <td>${product.stock}</td>
        </tr>`;
  });
}

async function loadSuppliers() {
  const suppliersSelect = document.getElementById("supplier");

  const suppliersResponse = await fetch("http://localhost:1115/suppliers");

  const suppliers = await suppliersResponse.json();
  console.log(suppliers);

  suppliers.forEach((supplier) => {

    suppliersSelect.innerHTML += `
        <option data-id="${supplier.id}" value=${supplier.id}>${supplier.name}
        </option>`;
  });
}

function attachEventHandlers() {
  const form = document.getElementById("product-form");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const productName = document.getElementById("name").value;
    const category = document.getElementById("category").value;
    const unitPrice = document.getElementById("unit-price").value;
    const stock = document.getElementById("stock").value;

    const supplier = document.getElementById("supplier").value;

    const sku = `${productName.slice(2, 4)} - ${category.slice(2, 4)} - ${stock - 5}`;

    const response = await fetch("http://localhost:1115/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: productName,
        category,
        unitPrice,
        sku,
        'supplierId': supplier,
        stock
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error);
      return;
    }

    alert("Product created successfully");
    form.reset();
  });
}

await render();
