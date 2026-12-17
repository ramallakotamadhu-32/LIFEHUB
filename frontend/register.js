
document.addEventListener("DOMContentLoaded", function () {

    console.log("LIFEHUB register.js loaded!");

    const form = document.getElementById("registerForm");
    const message = document.getElementById("message");

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            message.style.color = "#ff7777";
            message.textContent = "Passwords do not match!";
            return;
        }

        message.textContent = "Creating account...";
        message.style.color = "#38bdf8";

        try {
            const response = await fetch("http://127.0.0.1:5000/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                message.style.color = "#4ade80";
                message.textContent = "Registration successful!";

                form.reset();

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1500);

            } else {
                message.style.color = "#ff7777";
                message.textContent = data.message;
            }

        } catch (error) {
            console.error(error);
            message.style.color = "#ff7777";
            message.textContent = "Cannot connect to LIFEHUB server.";
        }
    });
});
