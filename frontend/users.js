
document.addEventListener("DOMContentLoaded", async function () {

    const API = "http://127.0.0.1:5000";

    const message = document.getElementById("usersMessage");
    const tableBody = document.getElementById("usersTableBody");
    const searchInput = document.getElementById("searchInput");
    const logoutBtn = document.getElementById("logoutBtn");

    let allUsers = [];

    // Check admin access
    try {
        const response = await fetch(`${API}/api/me`, {
            credentials: "include"
        });

        if (!response.ok) {
            window.location.href = "login.html";
            return;
        }

        const currentUser = await response.json();

        if (currentUser.user.role !== "admin") {
            alert("Access denied. Admin only.");
            window.location.href = "dashboard.html";
            return;
        }

        // Load users
        await loadUsers();

    } catch (error) {
        message.textContent = "Cannot connect to LIFEHUB backend.";
        console.error(error);
    }

    async function loadUsers() {

        message.textContent = "Loading users...";

        try {
            const response = await fetch(`${API}/api/admin/users`, {
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load users.");
            }

            allUsers = Array.isArray(data) ? data : data.users || [];

            displayUsers(allUsers);

        } catch (error) {
            message.textContent = error.message;
            console.error(error);
        }
    }

    // Display users safely
    function displayUsers(users) {

        tableBody.replaceChildren();

        if (users.length === 0) {
            message.textContent = "No users found.";
            return;
        }

        message.textContent = `Showing ${users.length} user(s).`;

        users.forEach(function (user) {

            const row = document.createElement("tr");

            function addCell(value) {
                const cell = document.createElement("td");
                cell.textContent = value ?? "-";
                row.appendChild(cell);
                return cell;
            }

            addCell(user.id);
            addCell(user.name);
            addCell(user.email);

            const roleCell = document.createElement("td");
            const roleBadge = document.createElement("span");

            const role = (user.role || "user").toLowerCase();

            roleBadge.textContent = role === "admin" ? "ADMIN" : "USER";
            roleBadge.className = "role " +
                (role === "admin" ? "admin" : "user");

            roleCell.appendChild(roleBadge);
            row.appendChild(roleCell);

            let registeredDate = "-";

            if (user.created_at) {
                const date = new Date(user.created_at);

                if (!Number.isNaN(date.getTime())) {
                    registeredDate = date.toLocaleDateString();
                }
            }

            addCell(registeredDate);

            tableBody.appendChild(row);
        });
    }

    // Search by name or email
    searchInput.addEventListener("input", function () {

        const searchText = searchInput.value.toLowerCase().trim();

        const filteredUsers = allUsers.filter(function (user) {

            const name = (user.name || "").toLowerCase();
            const email = (user.email || "").toLowerCase();

            return name.includes(searchText) ||
                   email.includes(searchText);
        });

        displayUsers(filteredUsers);
    });

    // Logout
    logoutBtn.addEventListener("click", async function (event) {

        event.preventDefault();

        try {
            await fetch(`${API}/api/logout`, {
                method: "POST",
                credentials: "include"
            });
        } catch (error) {
            console.error(error);
        }

        window.location.href = "login.html";
    });

});
