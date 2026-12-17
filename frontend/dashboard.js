
document.addEventListener("DOMContentLoaded", async function () {

    console.log("LIFEHUB Dashboard Loaded Successfully!");

    const userName = document.getElementById("userName");
    const statusMessage = document.getElementById("statusMessage");
    const logoutBtn = document.getElementById("logoutBtn");

    // Check login session
    try {

        statusMessage.textContent = "Checking your account...";

        const response = await fetch(
            "http://127.0.0.1:5000/api/me",
            {
                method: "GET",
                credentials: "include"
            }
        );

        const data = await response.json();

        console.log("User session:", data);

        // Check the response from Flask
        if (!response.ok || !data.logged_in) {

            userName.textContent = "Guest";

            statusMessage.textContent =
                "Login session not found. Please login again.";

            return;
        }

        // Display registered user's name
        userName.textContent = data.name;

        statusMessage.textContent =
            "Your account is active!";

    } catch (error) {

        console.error("Dashboard Error:", error);

        statusMessage.textContent =
            "Cannot connect to LIFEHUB backend.";

    }

    // Logout functionality
    logoutBtn.addEventListener("click", async function () {

        logoutBtn.disabled = true;
        logoutBtn.textContent = "Logging out...";

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/logout",
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            if (response.ok) {

                window.location.replace("login.html");

            } else {

                statusMessage.textContent = "Logout failed.";

                logoutBtn.disabled = false;
                logoutBtn.textContent = "Logout";

            }

        } catch (error) {

            console.error("Logout Error:", error);

            statusMessage.textContent =
                "Server connection failed.";

            logoutBtn.disabled = false;
            logoutBtn.textContent = "Logout";

        }

    });

});