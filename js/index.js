import Player from "./player.js";
import Quiz from "./quiz.js";
import Question from "./question.js";

const quizOptionsForm = document.getElementById("quizOptions");
const questionsContainer = document.getElementById("questionsContainer");
const startQuizBtn = document.getElementById("startQuiz");

async function startQuiz() {
    const playerName = document.getElementById("playerName").value || "Player";
    const category = document.getElementById("categoryMenu").value;
    const difficulty = document.getElementById("difficultyOptions").value;
    const numQuestions = document.getElementById("questionsNumber").value;

    // Loading State
    quizOptionsForm.classList.add("hidden");
    questionsContainer.innerHTML = `
        <div class="loading-overlay">
            <div class="loading-spinner"></div>
            <p class="loading-text">Generating Challenges...</p>
        </div>
    `;

    try {
        const player = new Player(playerName);
        const quiz = new Quiz(player, category, difficulty, numQuestions);
        
        await quiz.getQuestions();
        
        
        const firstQuestion = new Question(quiz, questionsContainer, () => {
            location.reload(); 
        });
        firstQuestion.displayQuestion();
        
    } catch (error) {
        questionsContainer.innerHTML = `
            <div class="game-card error-card">
                <i class="fa-solid fa-circle-exclamation error-icon"></i>
                <h3 class="error-title">Oops!</h3>
                <p class="error-message">${error.message}</p>
                <button class="btn-play" onclick="location.reload()">Try Again</button>
            </div>
        `;
    }
}

startQuizBtn.addEventListener("click", startQuiz);