
const brandList = {
    Electronics: ["Samsung", "Apple", "HP", "Dell", "Lenovo", "Sony", "Acer"],
    Accessories: ["boAt", "JBL", "Logitech", "Noise", "Realme"],
    Fashion: ["Nike", "Adidas", "Puma", "Levi's", "Polo"],
    Home: ["Philips", "LG", "Samsung", "Prestige", "Bajaj"],
    Stationery: ["Classmate", "Parker", "Cello", "Reynolds"],
    Beauty: ["Nivea", "Lakme", "Maybelline", "L'Oreal"],
    Sports: ["Nivia", "Yonex", "Cosco", "Decathlon"]
};

const productTemplates = {
    Electronics: [
        ["Laptop",35000,85000,"photo-1496181133206-80ce9b88a853"],
        ["Smartphone",12000,75000,"photo-1511707171634-5f897ff02aa9"],
        ["Tablet",10000,45000,"photo-1544244015-0df4b3ffc6b0"],
        ["Monitor",8000,30000,"photo-1527443224154-c4a3942d3acf"],
        ["Camera",15000,90000,"photo-1516035069371-29a1b244cc32"],
        ["Printer",5000,18000,"photo-1612815154858-60aa4c59eaa6"]
    ],
    Accessories: [
        ["Headphones",800,8000,"photo-1505740420928-5e560c06d30e"],
        ["Smart Watch",1200,12000,"photo-1523275335684-37898b6baf30"],
        ["Wireless Mouse",400,2500,"photo-1527814050087-3793815479db"],
        ["Keyboard",700,4000,"photo-1587829741301-dc798b83add3"],
        ["Speaker",900,6000,"photo-1608043152269-423dbba4e7e1"]
    ],
    Fashion: [
        ["Casual T-Shirt",399,1499,"photo-1521572163474-6864f9cf17ab"],
        ["Sports Shoes",1200,6500,"photo-1542291026-7eec264c27ff"],
        ["Backpack",799,3500,"photo-1553062407-98eeb64c6a62"],
        ["Jeans",999,2999,"photo-1542272604-787c3835535d"]
    ],
    Home: [
        ["Table Lamp",599,2500,"photo-1507473885765-e6ed057f782c"],
        ["Coffee Maker",1500,7000,"photo-1495474472287-4d71bcdd2085"],
        ["Mixer Grinder",1800,6000,"photo-1570222094114-d054a817e56b"],
        ["Chair",1200,8000,"photo-1503602642458-232111445657"]
    ],
    Stationery: [
        ["Notebook",50,250,"photo-1531346878377-a5be20888e57"],
        ["Pen Set",100,600,"photo-1583485088034-697b5bc54ccd"],
        ["School Bag",500,1800,"photo-1553062407-98eeb64c6a62"],
        ["Desk Organizer",200,900,"photo-1498050108023-c5249f4df085"]
    ],
    Beauty: [
        ["Face Cream",150,900,"photo-1608248543803-ba4f8c70ae0b"],
        ["Perfume",500,3500,"photo-1541643600914-78b084683601"],
        ["Skin Care Kit",400,2000,"photo-1556229010-6c3f2c9ca5f8"]
    ],
    Sports: [
        ["Football",400,1500,"photo-1579952363873-27f3bade9f55"],
        ["Cricket Bat",900,5000,"photo-1531415074968-036ba1b575da"],
        ["Badminton Racket",600,3000,"photo-1626224583764-f87db24ac4ea"],
        ["Gym Bag",500,1800,"photo-1622560480654-d96214fdc887"]
    ]
};

const products = [];
let productId = 1;

Object.keys(productTemplates).forEach(category => {
    const brands = brandList[category];
    const templates = productTemplates[category];

    for (let i = 0; i < 150; i++) {
        const template = templates[i % templates.length];
        const brand = brands[i % brands.length];
        const id = productId++;

        const priceRange = template[2] - template[1];
        const price = Math.round(
            template[1] + (i % 10) * priceRange / 10
        );

        products.push({
            id,
            name: brand + " " + template[0] + " " + (100 + i),
            model: "LH-" + id,
            brand,
            category,
            price,
            rating: Number((3.8 + (i % 13) / 10).toFixed(1)),
            image: "https://images.unsplash.com/" + template[3] +
                "?auto=format&fit=crop&w=600&q=80",
            specifications: {
                Brand: brand,
                Category: category,
                Model: "LH-" + id,
                Warranty: "1 Year",
                Availability: "Demo catalogue",
                Price: "₹" + price.toLocaleString("en-IN")
            }
        });
    }
});

// Make products available to the details page
window.LIFEHUB_PRODUCTS = products;

let cart = JSON.parse(localStorage.getItem("lifehubCart") || "[]");

const productList = document.getElementById("productList");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const cartCount = document.getElementById("cartCount");
const message = document.getElementById("message");
const productCount = document.getElementById("productCount");

function displayProducts() {
    const search = searchInput.value.toLowerCase();
    const category = categoryFilter.value;

    const filtered = products.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(search) ||
            product.brand.toLowerCase().includes(search) ||
            product.model.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || product.category === category;

        return matchesSearch && matchesCategory;
    });

    productList.innerHTML = "";
    productCount.textContent = filtered.length + " products";

    if (filtered.length === 0) {
        productList.innerHTML = '<p class="empty">No products found.</p>';
        return;
    }

    filtered.slice(0, 40).forEach(product => {
        const card = document.createElement("div");
        card.className = "product";

        const imageBox = document.createElement("div");
        imageBox.className = "product-image";

        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.name;
        img.loading = "lazy";

        imageBox.appendChild(img);

        const info = document.createElement("div");
        info.className = "product-info";

        const brand = document.createElement("p");
        brand.className = "brand";
        brand.textContent = product.brand;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const rating = document.createElement("p");
        rating.className = "rating";
        rating.textContent = "★ " + product.rating + " / 5";

        const price = document.createElement("div");
        price.className = "price";
        price.textContent = "₹" + product.price.toLocaleString("en-IN");

        const label = document.createElement("span");
        label.className = "category";
        label.textContent = product.category;

        // View Details button
        const detailsButton = document.createElement("button");
        detailsButton.className = "details-btn";
        detailsButton.textContent = "View Details";
        detailsButton.addEventListener("click", () => {
            localStorage.setItem(
                "lifehubSelectedProduct",
                JSON.stringify(product)
            );
            window.location.href = "product.html";
        });

        // Add to Cart button
        const button = document.createElement("button");
        button.className = "add-btn";
        button.textContent = "Add to Cart";
        button.addEventListener("click", () => addToCart(product.id));

        info.append(
            brand, name, rating, label, price,
            detailsButton, button
        );

        card.append(imageBox, info);
        productList.appendChild(card);
    });
}

function addToCart(id) {
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({id, quantity: 1});
    }

    saveCart();
    message.textContent = "Product added to cart successfully!";

    setTimeout(() => {
        message.textContent = "";
    }, 2000);
}

function saveCart() {
    localStorage.setItem("lifehubCart", JSON.stringify(cart));

    cartCount.textContent = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );
}

function openCart() {
    window.location.href = "cart.html";
}

function syncSearch(value) {
    searchInput.value = value;
    displayProducts();
}

searchInput.addEventListener("input", displayProducts);
categoryFilter.addEventListener("change", displayProducts);

displayProducts();
saveCart();

console.log("LIFEHUB catalogue loaded:", products.length, "products");
