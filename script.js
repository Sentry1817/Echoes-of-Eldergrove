let masterQuestions = [];
let currentQuestions = [];
let currentEnemy = {};
let score = 0;
let playerHealth = 100;
let enemyHealth = 100;
let turnInProgress = false;
const playerDamage = 100;
const enemyDamage = 25;

// NEW: Variables for the timer
let questionTimer;
const TIME_PER_QUESTION = 15000; // 15 seconds in milliseconds

const statsEl = document.querySelector('.stats');
const introTextEl = document.getElementById('intro-text');
const playerHealthBar = document.getElementById('player-health-bar');
const enemyHealthBar = document.getElementById('enemy-health-bar');
const enemyNameEl = document.getElementById('enemy-name');
const questionEl = document.getElementById('question');
const optionsContainer = document.getElementById('options-container');
const resultEl = document.getElementById('result');
const nextButton = document.getElementById('next-button');
const highScoreEl = document.getElementById('high-score');
const timerBarEl = document.getElementById('timer-bar');

async function initGame() {
    try {
        const response = await fetch('questions.json');
        if (!response.ok) throw new Error('Network response was not ok');
        masterQuestions = await response.json();
        displayHighScore();
        startGame();
    } catch (error) {
        console.error('Failed to load questions:', error);
        questionEl.innerHTML = "Failed to load questions. Please check the console for errors.";
    }
}

function startGame() {
    currentQuestions = [...masterQuestions].sort(() => Math.random() - 0.5);
    playerHealth = 100;
    score = 0;
    statsEl.style.display = 'block';
    enemyNameEl.style.display = 'block';
    introTextEl.style.display = 'block';
    nextButton.innerText = "Next Encounter";
    nextButton.onclick = nextEncounter;
    nextEncounter();
}

function nextEncounter() {
    if (currentQuestions.length === 0) {
        endGame(true);
        return;
    }
    currentEnemy = currentQuestions.pop();
    enemyHealth = 100; 
    enemyHealthBar.classList.add('animated');
    updateUI();
    enemyNameEl.innerHTML = `A ${currentEnemy.enemy} appears!`;
    questionEl.innerHTML = currentEnemy.question;
    optionsContainer.innerHTML = '';
    currentEnemy.options.forEach(option => {
        const button = document.createElement('button');
        button.innerHTML = option;
        button.onclick = () => checkAnswer(option);
        optionsContainer.appendChild(button);
    });
    resultEl.innerHTML = '';
    nextButton.style.display = 'none';
    turnInProgress = false;
    startTimer(); // NEW: Start the timer for the new question
}

// NEW: Function to start the question timer
function startTimer() {
    timerBarEl.style.transition = 'none'; // Reset transition
    timerBarEl.style.width = '100%'; // Reset bar to full
    
    // Force a browser repaint before starting the animation
    setTimeout(() => {
        timerBarEl.style.transition = `width ${TIME_PER_QUESTION / 1000}s linear`;
        timerBarEl.style.width = '0%';
    }, 20);

    // Set a timeout for when the time is up
    clearTimeout(questionTimer); // Clear any existing timer
    questionTimer = setTimeout(timeUp, TIME_PER_QUESTION);
}

// NEW: Function to handle running out of time
function timeUp() {
    turnInProgress = true;
    Array.from(optionsContainer.children).forEach(button => button.disabled = true);
    
    playerHealth -= enemyDamage;
    resultEl.innerHTML = "<span style='color: #d9534f;'>Time's up! The beast strikes!</span>";
    
    Array.from(optionsContainer.children).forEach(button => {
        if (button.innerHTML.toLowerCase() === currentEnemy.answer.toLowerCase()) {
            button.classList.add('correct-answer');
        }
    });
    
    updateUI();

    if (playerHealth <= 0) {
        endGame(false);
    } else {
        nextButton.style.display = 'inline-block';
    }
}

function checkAnswer(selected) {
    if (turnInProgress) return;
    clearTimeout(questionTimer); // NEW: Stop the timer as soon as an answer is selected
    turnInProgress = true;
    Array.from(optionsContainer.children).forEach(button => button.disabled = true);
    
    if (selected.toLowerCase() === currentEnemy.answer.toLowerCase()) {
        enemyHealth -= playerDamage;
        resultEl.innerHTML = "<span style='color: #5cb85c;'>A direct hit!</span>";
        score++;
    } else {
        playerHealth -= enemyDamage;
        resultEl.innerHTML = "<span style='color: #d9534f;'>You stumble! The beast strikes!</span>";
        Array.from(optionsContainer.children).forEach(button => {
            if (button.innerHTML.toLowerCase() === currentEnemy.answer.toLowerCase()) {
                button.classList.add('correct-answer');
            }
        });
    }

    if (enemyHealth < 0) enemyHealth = 0;
    
    if (enemyHealth <= 0) {
        enemyHealthBar.classList.remove('animated');
    }
    updateUI();

    if (playerHealth <= 0) {
        endGame(false);
    } else if (enemyHealth <= 0) {
        resultEl.innerHTML = `<span style='color: #5cb85c;'>The ${currentEnemy.enemy} has been vanquished!</span>`;
        nextButton.style.display = 'inline-block';
    } else {
        nextButton.style.display = 'inline-block';
    }
}

function updateUI() {
    playerHealthBar.style.width = Math.max(0, playerHealth) + '%';
    enemyHealthBar.style.width = enemyHealth + '%';
}

function endGame(playerWon) {
    clearTimeout(questionTimer); // NEW: Stop any active timers when the game ends
    questionEl.innerHTML = '';
    optionsContainer.innerHTML = '';
    statsEl.style.display = 'none';
    enemyNameEl.style.display = 'none';
    introTextEl.style.display = 'none';
    
    checkHighScore();

    if (playerWon) {
        resultEl.innerHTML = `
            <h2 style="color: #4CAF50;">Victory!</h2>
            <p>You answered ${score} out of ${masterQuestions.length} questions correctly!</p>
        `;
    } else {
        resultEl.innerHTML = `
            <h2 style="color: #d9534f;">Game Over</h2>
            <p>You answered ${score} out of ${masterQuestions.length} questions correctly before falling.</p>
        `;
    }
    nextButton.style.display = 'inline-block';
    nextButton.innerText = "Restart Game";
    nextButton.onclick = startGame;
}

function displayHighScore() {
    const highScore = localStorage.getItem('eldergroveHighScore') || 0;
    highScoreEl.innerText = `High Score: ${highScore}`;
}

function checkHighScore() {
    const highScore = localStorage.getItem('eldergroveHighScore') || 0;
    if (score > highScore) {
        localStorage.setItem('eldergroveHighScore', score);
        displayHighScore();
    }
}

document.addEventListener('DOMContentLoaded', initGame);