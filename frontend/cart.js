
const cartItems = document.getElementById("cartItems");

let cart = JSON.parse(
    localStorage.getItem("lifehubCart") || "[]"
);

// Generate the same catalogue used in shopping.js
function getProductCatalogue() {
    const brands = {
        Electronics: ["Samsung", "Apple", "HP", "Dell", "Lenovo", "Sony", "Acer"],
        Accessories: ["boAt", "JBL", "Logitech", "Noise", "Realme"],
        Fashion: ["Nike", "Adidas", "Puma", "Levi's", "Polo"],
        Home: ["Philips", "LG", "Samsung", "Prestige", "Bajaj"],
        Stationery: ["Classmate", "Parker", "Cello", "Reynolds"],
        Beauty: ["Nivea", "Lakme", "Maybelline", "L'Oreal"],
        Sports: ["Nivia", "Yonex", "Cosco", "Decathlon"]
    };

    const templates = {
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
    let id = 1;

    Object.keys(templates).forEach(category => {
        for (let i = 0; i < 150; i++) {
            const template = templates[category][i % templates[category].length];
            const brand = brands[category][i % brands[category].length];

            const price = Math.round(
                template[1] +
                (i % 10) * (template[2] - template[1]) / 10
            );

            products.push({
                id,
                name: brand + " " + template[0] + " " + (100 + i),
                brand,
                category,
                price,
                image: "https://images.unsplash.com/" + template[3] +
                    "?auto=format&fit=crop&w=600&q=80"
            });

            id++;
        }
    });

    return products;
}

const products = getProductCatalogue();

function money(amount) {
    return "₹" + amount.toLocaleString("en-IN");
}

function saveCart() {
    localStorage.setItem("lifehubCart", JSON.stringify(cart));
}

function displayCart() {
    cartItems.innerHTML = "";

    let subtotal = 0;

    cart = cart.filter(item =>
        products.some(product => product.id === item.id) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );

    saveCart();

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty">
                <h3>Your cart is empty!</h3>
                <p>Add products to start shopping.</p>
                <a class="shop-btn" href="shopping.html">Shop Now</a>
            </div>
        `;

        updateSummary(0);
        return;
    }

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);

        const amount = product.price * item.quantity;
        subtotal += amount;

        const div = document.createElement("div");
        div.className = "cart-item";

        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.name;

        const details = document.createElement("div");
        details.className = "item-details";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const brand = document.createElement("p");
        brand.textContent = "Brand: " + product.brand;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = money(product.price);

        const quantity = document.createElement("div");
        quantity.className = "quantity";

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.onclick = () => changeQuantity(item.id, -1);

        const count = document.createElement("span");
        count.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.onclick = () => changeQuantity(item.id, 1);

        quantity.append(minus, count, plus);

        const remove = document.createElement("button");
        remove.className = "remove-btn";
        remove.textContent = "Remove";
        remove.onclick = () => removeProduct(item.id);

        details.append(name, brand, price, quantity, remove);
        div.append(img, details);

        cartItems.appendChild(div);
    });

    updateSummary(subtotal);
}

function changeQuantity(id, change) {
    const item = cart.find(p => p.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(p => p.id !== id);
    }

    saveCart();
    displayCart();
}

function removeProduct(id) {
    cart = cart.filter(item => item.id !== id);

    saveCart();
    displayCart();
}

function updateSummary(subtotal) {
    const delivery = subtotal === 0 ? 0 :
        subtotal >= 1000 ? 0 : 50;

    document.getElementById("subtotal").textContent =
        money(subtotal);

    document.getElementById("delivery").textContent =
        subtotal > 0 && delivery === 0 ? "FREE" : money(delivery);

    document.getElementById("total").textContent =
        money(subtotal + delivery);
}

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    window.location.href = "checkout.html";
}

displayCart();
