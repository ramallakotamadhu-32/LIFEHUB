
document.addEventListener("DOMContentLoaded", async function () {

    const API = "http://127.0.0.1:5000";
    const message = document.getElementById("adminMessage");

    async function loadDashboard() {

        try {
            // Check admin login
            const userResponse = await fetch(API + "/api/me", {
                credentials: "include"
            });

            if (!userResponse.ok) {
                message.textContent = "Please login first.";
                window.location.href = "login.html";
                return;
            }

            const user = await userResponse.json();

            if (!user.logged_in || user.role !== "admin") {
                message.textContent = "Admin access denied.";
                window.location.href = "dashboard.html";
                return;
            }

            message.textContent =
                "Welcome, " + user.name + " (Administrator)";

            message.style.color = "green";

            // Load dashboard statistics
            const statsResponse = await fetch(
                API + "/api/admin/stats",
                { credentials: "include" }
            );

            if (!statsResponse.ok) {
                throw new Error("Could not load statistics");
            }

            const stats = await statsResponse.json();

            setValue("totalUsers", stats.total_users);
            setValue("totalAdmins", stats.total_admins);
            setValue("totalNormalUsers", stats.total_normal_users);

            // Total orders
            setValue("totalOrders", stats.total_orders);

            // Calculate total order value from database orders
            const ordersResponse = await fetch(
                API + "/api/admin/orders",
                { credentials: "include" }
            );

            if (ordersResponse.ok) {
                const ordersData = await ordersResponse.json();

                const orders = Array.isArray(ordersData)
                    ? ordersData
                    : ordersData.orders || [];

                const totalValue = orders.reduce(
                    (sum, order) => sum + Number(order.total || 0),
                    0
                );

                setValue(
                    "totalOrderValue",
                    "₹" + totalValue.toLocaleString("en-IN")
                );
            }

        } catch (error) {

            console.error("Admin Dashboard Error:", error);

            message.textContent =
                "Cannot connect to LIFEHUB server. Check Flask.";

            message.style.color = "red";

            [
                "totalUsers",
                "totalAdmins",
                "totalNormalUsers",
                "totalOrders",
                "totalOrderValue"
            ].forEach(id => setValue(id, "--"));
        }
    }

    function setValue(id, value) {
        const element = document.getElementById(id);

        if (element && value !== undefined && value !== null) {
            element.textContent = value;
        }
    }

    await loadDashboard();

    // Logout
    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", async function (event) {

            event.preventDefault();

            try {
                await fetch(API + "/api/logout", {
                    method: "POST",
                    credentials: "include"
                });
            } catch (error) {
                console.error("Logout error:", error);
            }

            window.location.href = "login.html";
        });
    }

});
