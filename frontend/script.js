
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const serviceCards = document.querySelectorAll(".service-card");
const noResults = document.getElementById("noResults");

function searchServices() {
    const searchText = searchInput.value.toLowerCase().trim();
    let visibleCount = 0;

    serviceCards.forEach(card => {
        const content = card.textContent.toLowerCase();
        const matches = content.includes(searchText);

        card.style.display = matches ? "block" : "none";

        if (matches) {
            visibleCount++;
        }
    });

    noResults.hidden = visibleCount !== 0;
}

searchButton.addEventListener("click", searchServices);

searchInput.addEventListener("input", searchServices);

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("show");
});

navMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navMenu.classList.remove("show");
    });
});

console.log("LIFEHUB homepage loaded successfully!");
// Connect LIFEHUB frontend to Flask backend

async function checkBackend() {
    try {
        const response = await fetch("http://127.0.0.1:5000/api/health");
        const data = await response.json();

        console.log("Backend Connection:", data.status);
        console.log("Server:", data.server);

    } catch (error) {
        console.error("Backend connection failed:", error);
    }
}

checkBackend();