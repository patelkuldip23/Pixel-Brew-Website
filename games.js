
// Pixel & Brew - Game Library API

const API_URL =
    "https://ulaw-computing.github.io/home/module_resources/web-technologies/pixelbrew/api.json";

// HTML elements
const gameContainer = document.getElementById("gameContainer");
const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const resultCount = document.getElementById("resultCount");

const searchInput = document.getElementById("gameSearch");
const categoryFilter = document.getElementById("categoryFilter");
const vibeFilter = document.getElementById("vibeFilter");
const availabilityFilter = document.getElementById("availabilityFilter");

let allGames = [];


// Convert API availability into a consistent true/false value
function isGameAvailable(value) {
    return value === true ||
        String(value).toLowerCase() === "yes" ||
        String(value).toLowerCase() === "true";
}


// Safely display text received from the API
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// Fetch games from the university API
async function loadGames() {

    loadingMessage.hidden = false;
    errorMessage.hidden = true;

    loadingMessage.textContent = "Loading games from our library...";

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to retrieve game data.");
        }

        const data = await response.json();

        // Support an array or an object containing a games array
        allGames = Array.isArray(data) ? data : data.games;

        if (!Array.isArray(allGames)) {
            throw new Error("The API returned an unexpected data format.");
        }

        loadingMessage.hidden = true;

        displayGames(allGames);

    } catch (error) {

        loadingMessage.hidden = true;

        errorMessage.hidden = false;

        errorMessage.textContent =
            "Sorry, we could not load the game library. Please try again later.";

        console.error("Game API error:", error);

    }
}


// Display game cards
function displayGames(games) {

    gameContainer.innerHTML = "";

    if (games.length === 0) {

        gameContainer.innerHTML =
            "<p class='no-results'>No games found. Try another search or filter.</p>";

        resultCount.textContent = "0 games found";

        return;
    }

    games.forEach(game => {

        const available = isGameAvailable(game.available);

        const card = document.createElement("article");

        card.className = "api-game-card";

        card.innerHTML = `
            <div class="game-card-top">
                <span class="game-category">
                    ${escapeHTML(game.category)}
                </span>

                <span class="availability ${available ? "available" : "unavailable"}">
                    ${available ? "Available" : "Unavailable"}
                </span>
            </div>

            <h3>${escapeHTML(game.title)}</h3>

            <p class="game-vibe">
                Vibe: ${escapeHTML(game.vibe)}
            </p>

            <p>${escapeHTML(game.description)}</p>

            <div class="game-details">
                <span>⏱ ${escapeHTML(game.duration_mins)} minutes</span>

                <span>👥 Up to ${escapeHTML(game.max_players)} players</span>
            </div>
        `;

        gameContainer.appendChild(card);

    });

    resultCount.textContent =
        `Showing ${games.length} game(s)`;
}


// Search and filter games
function filterGames() {

    const searchTerm = searchInput.value.toLowerCase().trim();

    const selectedCategory = categoryFilter.value;

    const selectedVibe = vibeFilter.value;

    const selectedAvailability = availabilityFilter.value;

    const filteredGames = allGames.filter(game => {

        const matchesSearch =
            String(game.title).toLowerCase().includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all" ||
            game.category === selectedCategory;

        const matchesVibe =
            selectedVibe === "all" ||
            game.vibe === selectedVibe;

        const available = isGameAvailable(game.available);

        const matchesAvailability =
            selectedAvailability === "all" ||
            (selectedAvailability === "available" && available) ||
            (selectedAvailability === "unavailable" && !available);

        return matchesSearch &&
            matchesCategory &&
            matchesVibe &&
            matchesAvailability;

    });

    displayGames(filteredGames);

}


// Event listeners
searchInput.addEventListener("input", filterGames);

categoryFilter.addEventListener("change", filterGames);

vibeFilter.addEventListener("change", filterGames);

availabilityFilter.addEventListener("change", filterGames);


// Start the application
loadGames();
