var errors = 0;
var score = 0;
var multiplierActive = false;

var cardList = [
    "Darkness", "Dragon", "Electricity", "Fairy", "Fighting",
    "Fire", "Ground", "Leaf", "Normal",
    "Water"
];

var cardSet;
var board = [];
var rows = 4;
var columns = 5;

var cardSelected = null;
var card2Selected = null;
var lastMatchedPair = null; // store last matched pair

// Timer variables
var timeLeft = 60; // seconds
var timerInterval;

// --- Sound effects ---
var correctSound = new Audio("ding-101492.mp3");     // Correct match
var wrongSound = new Audio("vine-boom-162668.mp3");         // Wrong match
var sacrificeSound = new Audio("goofy-ahh-car-horn-200870.mp3"); // Sacrifice pair
var endSound = new Audio("058140_hallelujah-88495.mp3");             // Ending sound
var bgMusic = new Audio("background.mp3");       // Background music
bgMusic.loop = true;
bgMusic.volume = 0.2; // soft background music

// --- Track if first interaction has occurred for autoplay policies ---
let firstInteraction = false;

window.onload = function () {
    shuffleCards();
    startGame();

    // Hook up the existing sacrifice button
    document.getElementById("sacrificeBtn").onclick = () => {
        playBgMusicOnce();
        sacrificePair("multiplier");
    };

    // Start the countdown timer
    startTimer();

    // Start background music after first click on the board
    document.getElementById("board").addEventListener("click", playBgMusicOnce);
};

// --- Play background music once after first interaction ---
function playBgMusicOnce() {
    if (!firstInteraction) {
        bgMusic.play().catch(() => console.log("Background music will play after user interaction."));
        firstInteraction = true;
    }
}

function shuffleCards() {
    cardSet = cardList.concat(cardList); // 30 cards total
    for (let i = cardSet.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [cardSet[i], cardSet[j]] = [cardSet[j], cardSet[i]];
    }
}

function startGame() {
    for (let r = 0; r < rows; r++) {
        let row = [];
        for (let c = 0; c < columns; c++) {
            let cardimg = cardSet.pop();
            row.push(cardimg);

            let card = document.createElement("img");
            card.id = r + "-" + c;
            card.src = cardimg + ".jpg"; // Show briefly
            card.classList.add("card");
            card.addEventListener("click", selectCard);
            document.getElementById("board").append(card);
        }
        board.push(row);
    }

    setTimeout(hideCards, 1000);
}

function hideCards() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
            let card = document.getElementById(r + "-" + c);
            card.src = "back.jpg"; // Hide card face
        }
    }
}

function selectCard() {
    playBgMusicOnce();

    if (this.src.includes("back")) {
        let [r, c] = this.id.split("-").map(Number);
        let cardValue = board[r][c];

        if (!cardSelected) {
            cardSelected = this;
            cardSelected.src = cardValue + ".jpg";
        } else if (!card2Selected && this !== cardSelected) {
            card2Selected = this;
            card2Selected.src = cardValue + ".jpg";

            setTimeout(() => {
                let [r1, c1] = cardSelected.id.split("-").map(Number);
                let [r2, c2] = card2Selected.id.split("-").map(Number);
                let val1 = board[r1][c1];
                let val2 = board[r2][c2];

                if (val1 !== val2) {
                    cardSelected.src = "back.jpg";
                    card2Selected.src = "back.jpg";
                    errors += 1;
                    score -= 5;
                    document.getElementById("score").innerText = "Score: " + score;
                    document.getElementById("errors").innerText = errors;

                    // Play wrong sound
                    wrongSound.currentTime = 0;
                    wrongSound.play();
                } else {
                    let points = 10;
                    if (multiplierActive) {
                        points *= 2;
                        multiplierActive = false;
                    }
                    score += points;
                    document.getElementById("score").innerText = "Score: " + score;

                    // Store matched pair
                    lastMatchedPair = [
                        { r: r1, c: c1 },
                        { r: r2, c: c2 }
                    ];

                    // Mark cards as matched
                    board[r1][c1] = null;
                    board[r2][c2] = null;

                    // Play correct sound
                    correctSound.currentTime = 0;
                    correctSound.play();

                    // Check if game is complete
                    checkGameComplete();
                }

                cardSelected = null;
                card2Selected = null;
            }, 1000);
        }
    }
}

function sacrificePair(effect) {
    if (!lastMatchedPair) {
        alert("You must find a pair first to sacrifice!");
        return;
    }

    // Play sacrifice sound
    sacrificeSound.currentTime = 0;
    sacrificeSound.play();

    lastMatchedPair.forEach(pos => {
        let cardEl = document.getElementById(pos.r + "-" + pos.c);
        cardEl.style.visibility = "hidden";
        board[pos.r][pos.c] = null;
    });

    lastMatchedPair = null;

    if (effect === "multiplier") {
        multiplierActive = true;
        alert("Next match points will be doubled!");
    }

    checkGameComplete();
}

// --- Timer Functions ---
function startTimer() {
    document.getElementById("timer").innerText = timeLeft;
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById("timer").innerText = timeLeft;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            endGame();
        }
    }, 1000);
}

function endGame() {
    alert("Time's up! Final score: " + score);

    // Stop background music
    bgMusic.pause();
    bgMusic.currentTime = 0;

    // Play ending sound
    endSound.currentTime = 0;
    endSound.play();

    // Disable card clicking
    let allCards = document.querySelectorAll(".card");
    allCards.forEach(card => card.removeEventListener("click", selectCard));
}

// --- Check if all pairs are matched ---
function checkGameComplete() {
    let allCleared = board.flat().every(card => card === null);
    if (allCleared) {
        clearInterval(timerInterval); // stop timer
        alert("Congratulations! You matched all pairs!\nFinal score: " + score);

        // Stop background music
        bgMusic.pause();
        bgMusic.currentTime = 0;

        // Play ending sound
        endSound.currentTime = 0;
        endSound.play();

        // Disable further clicking
        let allCards = document.querySelectorAll(".card");
        allCards.forEach(card => card.removeEventListener("click", selectCard));
    }
}
