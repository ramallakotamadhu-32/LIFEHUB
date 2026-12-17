
const orderItems = document.getElementById("orderItems");
const checkoutForm = document.getElementById("checkoutForm");
const message = document.getElementById("message");

let cart = JSON.parse(
    localStorage.getItem("lifehubCart") || "[]"
);

function getProducts() {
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

    let products = [];
    let id = 1;

    Object.keys(templates).forEach(category => {
        for (let i = 0; i < 150; i++) {
            const template = templates[category][i % templates[category].length];
            const brand = brands[category][i % brands[category].length];

            const price = Math.round(
                template[1] + (i % 10) *
                (template[2] - template[1]) / 10
            );

            products.push({
                id,
                name: brand + " " + template[0] + " " + (100 + i),
                price
            });

            id++;
        }
    });

    return products;
}

const products = getProducts();

function money(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}

function displayOrderSummary() {
    orderItems.innerHTML = "";

    let subtotal = 0;

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return;

        const amount = product.price * item.quantity;
        subtotal += amount;

        const div = document.createElement("div");
        div.style.marginBottom = "15px";

        const name = document.createElement("p");
        name.textContent = product.name;

        const detail = document.createElement("p");
        detail.textContent =
            item.quantity + " × " + money(product.price) +
            " = " + money(amount);

        div.append(name, detail);
        orderItems.appendChild(div);
    });

    const delivery = subtotal === 0 ? 0 : subtotal >= 1000 ? 0 : 50;

    document.getElementById("subtotal").textContent = money(subtotal);

    document.getElementById("delivery").textContent =
        delivery === 0 && subtotal > 0 ? "FREE" : money(delivery);

    document.getElementById("total").textContent =
        money(subtotal + delivery);

    return {
        subtotal,
        delivery,
        total: subtotal + delivery
    };
}


// PLACE ORDER - SAVE TO FLASK DATABASE
checkoutForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        message.textContent = "Your cart is empty!";
        return;
    }

    const customer = {
        name: document.getElementById("customerName").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        city: document.getElementById("city").value.trim(),
        state: document.getElementById("state").value.trim(),
        pincode: document.getElementById("pincode").value.trim()
    };

    if (!/^[0-9]{10}$/.test(customer.phone)) {
        message.textContent = "Enter a valid 10-digit mobile number.";
        return;
    }

    if (!/^[0-9]{6}$/.test(customer.pincode)) {
        message.textContent = "Enter a valid 6-digit PIN code.";
        return;
    }

    const selectedPayment = document.querySelector(
        'input[name="payment"]:checked'
    );

    if (!selectedPayment) {
        message.textContent = "Please select a payment method.";
        return;
    }

    const totals = displayOrderSummary();

    const items = cart.map(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return null;

        return {
            id: item.id,
            name: product.name,
            price: product.price,
            quantity: item.quantity
        };
    }).filter(Boolean);

    if (items.length === 0) {
        message.textContent = "No valid products found in your cart.";
        return;
    }

    const orderId = "LH" + Date.now();

    const order = {
        orderId,
        date: new Date().toLocaleString("en-IN"),
        customer,
        payment: selectedPayment.value,
        paymentMethod: selectedPayment.value,
        items,
        subtotal: totals.subtotal,
        delivery: totals.delivery,
        total: totals.total,
        status: "Pending"
    };

    const placeButton = checkoutForm.querySelector(
        'button[type="submit"], input[type="submit"]'
    );

    if (placeButton) {
        placeButton.disabled = true;
        if (placeButton.tagName === "BUTTON") {
            placeButton.textContent = "Placing Order...";
        }
    }

    message.textContent = "Saving your order...";

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/orders",
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    orderId: order.orderId,
                    customer: order.customer,
                    paymentMethod: order.paymentMethod,
                    paymentStatus: "Not verified",
                    items: order.items,
                    total: order.total
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Order could not be saved.");
        }

        // Keep a local copy for older LIFEHUB pages.
        let orders = [];

        try {
            const savedOrders = JSON.parse(
                localStorage.getItem("lifehubOrders") || "[]"
            );

            orders = Array.isArray(savedOrders) ? savedOrders : [];
        } catch (error) {
            orders = [];
        }

        orders.push(order);

        localStorage.setItem(
            "lifehubOrders",
            JSON.stringify(orders)
        );

        localStorage.setItem(
            "lifehubLatestOrder",
            JSON.stringify(order)
        );

        localStorage.removeItem("lifehubCart");

        // Move to success page only after database confirms.
        window.location.href = "order-success.html";

    } catch (error) {
        console.error("Order error:", error);

        message.textContent =
            error.message === "Failed to fetch"
                ? "Cannot connect to LIFEHUB backend. Check that Flask is running."
                : error.message;

        if (placeButton) {
            placeButton.disabled = false;

            if (placeButton.tagName === "BUTTON") {
                placeButton.textContent = "Place Order";
            }
        }
    }
});

displayOrderSummary();
