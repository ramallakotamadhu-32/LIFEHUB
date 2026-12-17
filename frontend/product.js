
const product = JSON.parse(
    localStorage.getItem("lifehubSelectedProduct") || "null"
);

const mainImage = document.getElementById("mainImage");
const imageCounter = document.getElementById("imageCounter");

let currentImage = 0;

// Available image gallery.
// These are illustrative images, not genuine 360-degree product photos.
let images = [];

if (product) {
    images = [
        product.image,
        product.image.replace("w=600", "w=900"),
        product.image.replace("w=600", "w=1200")
    ];
}

function loadProduct() {
    if (!product) {
        document.querySelector(".container").innerHTML =
            "<h2>Product not found. Please return to the store.</h2>";
        return;
    }

    document.getElementById("brand").textContent =
        "Brand: " + product.brand;

    document.getElementById("productName").textContent =
        product.name;

    document.getElementById("rating").textContent =
        "★ " + product.rating + " / 5";

    document.getElementById("price").textContent =
        "₹" + product.price.toLocaleString("en-IN");

    document.getElementById("model").textContent =
        "Model: " + product.model;

    document.getElementById("description").textContent =
        product.name + " belongs to the " +
        product.category +
        " category. Explore its product information and specifications.";

    const table = document.getElementById("specificationTable");

    table.innerHTML = "";

    Object.entries(product.specifications).forEach(([key, value]) => {
        const row = document.createElement("tr");

        const heading = document.createElement("td");
        heading.textContent = key;

        const detail = document.createElement("td");
        detail.textContent = value;

        row.append(heading, detail);
        table.appendChild(row);
    });

    showImage();
}

function showImage() {
    mainImage.src = images[currentImage];

    imageCounter.textContent =
        "Image " + (currentImage + 1) + " of " + images.length;
}

function nextImage() {
    if (!product) return;

    currentImage = (currentImage + 1) % images.length;
    showImage();
}

function previousImage() {
    if (!product) return;

    currentImage =
        (currentImage - 1 + images.length) % images.length;

    showImage();
}

function addProductToCart() {
    if (!product) return;

    let cart = JSON.parse(
        localStorage.getItem("lifehubCart") || "[]"
    );

    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            quantity: 1
        });
    }

    localStorage.setItem("lifehubCart", JSON.stringify(cart));

    document.getElementById("message").textContent =
        "✓ Product added to your cart successfully!";

    // Buy Now currently adds the product to cart.
}

loadProduct();
