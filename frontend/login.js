
document.addEventListener("DOMContentLoaded", function () {

    console.log("LIFEHUB login.js loaded successfully!");

    const form = document.getElementById("loginForm");
    const message = document.getElementById("message");

    if (!form || !message) {
        console.error("Login form or message element not found!");
        return;
    }

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!email || !password) {
            message.textContent = "Please enter email and password.";
            message.style.color = "red";
            return;
        }

        message.textContent = "Checking login...";
        message.style.color = "#38bdf8";

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (response.ok && data.success) {

                message.textContent = "Login successful!";
                message.style.color = "#16a34a";

                if (data.user.role === "admin") {
                    setTimeout(function () {
                        window.location.href = "admin.html";
                    }, 1000);
                } else {
                    setTimeout(function () {
                        window.location.href = "dashboard.html";
                    }, 1000);
                }

            } else {

                message.textContent =
                    data.message || "Invalid email or password.";

                message.style.color = "red";

            }

        } catch (error) {

            console.error("Login error:", error);

            message.textContent =
                "Cannot connect to LIFEHUB server.";

            message.style.color = "red";

        }

    });

});
