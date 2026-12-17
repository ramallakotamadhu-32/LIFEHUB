
document.addEventListener("DOMContentLoaded", function () {

    const ordersList = document.getElementById("ordersList");
    const API = "http://127.0.0.1:5000";

    function money(value) {
        return "₹" + Number(value || 0).toLocaleString("en-IN");
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    async function loadOrders() {

        ordersList.innerHTML = "<p>Loading your orders...</p>";

        try {
            const response = await fetch(API + "/api/orders/my", {
                method: "GET",
                credentials: "include"
            });

            if (response.status === 401) {
                ordersList.innerHTML =
                    "<p>Please login to view your orders.</p>";
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load orders.");
            }

            const orders = Array.isArray(data)
                ? data
                : data.orders || [];

            if (orders.length === 0) {
                ordersList.innerHTML = `
                    <div class="empty-orders">
                        <h2>📦 No Orders Yet</h2>
                        <p>Your orders will appear here after you place an order.</p>
                        <a href="shopping.html">Start Shopping</a>
                    </div>
                `;
                return;
            }

            ordersList.innerHTML = orders.map(order => {

                const orderId = order.orderId || order.order_id || "";
                const customer = order.customer || {};
                const items = Array.isArray(order.items) ? order.items : [];

                const products = items.map(item => `
                    <div class="product-item">
                        <span>
                            ${escapeHTML(item.name || item.title || "Product")}
                            × ${Number(item.quantity || 1)}
                        </span>
                        <strong>
                            ${money(
                                Number(item.price || 0) *
                                Number(item.quantity || 1)
                            )}
                        </strong>
                    </div>
                `).join("");

                return `
                    <div class="order-card">

                        <div class="order-header">
                            <div>
                                <h3>Order #${escapeHTML(orderId)}</h3>
                                <small>
                                    ${escapeHTML(order.date || order.created_at || "")}
                                </small>
                            </div>

                            <span class="status">
                                ${escapeHTML(order.status || "Pending")}
                            </span>
                        </div>

                        <div class="order-products">
                            <h4>Ordered Products</h4>
                            ${products}
                        </div>

                        <div class="order-footer">
                            <span>Payment: ${escapeHTML(
                                order.paymentMethod ||
                                order.payment_method ||
                                "N/A"
                            )}</span>

                            <strong>Total: ${money(order.total)}</strong>
                        </div>

                    </div>
                `;

            }).join("");

        } catch (error) {
            ordersList.innerHTML = `
                <p>Unable to load orders: ${escapeHTML(error.message)}</p>
                <button onclick="location.reload()">Try Again</button>
            `;
        }
    }

    loadOrders();

});
