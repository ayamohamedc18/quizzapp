export default class Question {
    constructor(quiz, container, onQuizEnd) {
        this.quiz = quiz;
        this.container = container;
        this.onQuizEnd = onQuizEnd;
        this.questionData = quiz.getCurrentQuestion();
        this.index = quiz.currentQuestionIndex;

        this.question = this.decodeHtml(this.questionData.question);
        this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);
        this.category = this.decodeHtml(this.questionData.category);
        this.wrongAnswers = this.questionData.incorrect_answers.map(a => this.decodeHtml(a));
        
        this.allAnswers = this.shuffleAnswers();
        this.answered = false;
        this.timerInterval = null;
        this.timeRemaining = 30;

        this.handleKeyDown = this.handleKeyDown.bind(this);
    }

    decodeHtml(html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        return doc.documentElement.textContent;
    }

    shuffleAnswers() {
        const answers = [...this.wrongAnswers, this.correctAnswer];
        for (let i = answers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [answers[i], answers[j]] = [answers[j], answers[i]];
        }
        return answers;
    }

    displayQuestion() {
        const progress = ((this.index + 1) / this.quiz.numberOfQuestions) * 100;
        const currentNum = this.index + 1;
        const totalNum = this.quiz.numberOfQuestions;

        this.container.innerHTML = `
            <div class="game-card question-card">
                <div class="xp-bar-container">
                    <div class="xp-bar-header">
                        <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
                        <span class="xp-value">Question ${currentNum}/${totalNum}</span>
                    </div>
                    <div class="xp-bar">
                        <div class="xp-bar-fill" style="width: ${progress}%"></div>
                    </div>
                </div>

                <div class="stats-row">
                    <div class="stat-badge category">
                        <i class="fa-solid fa-bookmark"></i>
                        <span>${this.category}</span>
                    </div>
                    <div class="stat-badge difficulty ${this.quiz.difficulty}">
                        <i class="fa-solid fa-gauge-high"></i>
                        <span>${this.quiz.difficulty}</span>
                    </div>
                    <div class="stat-badge timer">
                        <i class="fa-solid fa-stopwatch"></i>
                        <span class="timer-value">${this.timeRemaining}s</span>
                    </div>
                </div>

                <h2 class="question-text">${this.question}</h2>

                <div class="answers-grid">
                    ${this.allAnswers.map((answer, i) => `
                        <button type="button" class="answer-btn" data-answer="${answer}">
                            <span class="answer-key">${i + 1}</span>
                            <span class="answer-text">${answer}</span>
                        </button>
                    `).join("")}
                </div>

                <div class="score-panel">
                    <div class="score-item">
                        <div class="score-item-label">Score</div>
                        <div class="score-item-value">${this.quiz.player.score}</div>
                    </div>
                </div>
            </div>
        `;

        this.addEventListeners();
        this.startTimer();
    }

    addEventListeners() {
        const buttons = this.container.querySelectorAll(".answer-btn");
        buttons.forEach(btn => btn.addEventListener("click", () => this.checkAnswer(btn)));
        document.addEventListener("keydown", this.handleKeyDown);
    }

    handleKeyDown(e) {
        if (this.answered) return;
        const keys = ["1", "2", "3", "4"];
        if (keys.includes(e.key)) {
            const btns = this.container.querySelectorAll(".answer-btn");
            this.checkAnswer(btns[parseInt(e.key) - 1]);
        }
    }

    startTimer() {
        const timerValue = this.container.querySelector(".timer-value");
        const timerBadge = this.container.querySelector(".stat-badge.timer");

        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            if (timerValue) timerValue.textContent = `${this.timeRemaining}s`;

            if (this.timeRemaining <= 10 && timerBadge) {
                timerBadge.classList.add("warning");
            }

            if (this.timeRemaining <= 0) {
                this.stopTimer();
                this.handleTimeUp();
            }
        }, 1000);
    }

    stopTimer() {
        clearInterval(this.timerInterval);
    }

    checkAnswer(btn) {
        if (this.answered || !btn) return;
        this.answered = true;
        this.stopTimer();
        document.removeEventListener("keydown", this.handleKeyDown);

        const isCorrect = btn.dataset.answer === this.correctAnswer;
        if (isCorrect) {
            btn.classList.add("correct");
            this.quiz.incrementScore();
            // Immediate score update
            this.container.querySelector(".score-item-value").textContent = this.quiz.player.score;
        } else {
            btn.classList.add("wrong");
            this.highlightCorrectAnswer();
        }

        this.disableButtons();
        setTimeout(() => this.animateExit(), 1500);
    }

    handleTimeUp() {
        this.answered = true;
        this.disableButtons();
        this.highlightCorrectAnswer();
        
        const msg = document.createElement("div");
        msg.className = "time-up-message";
        msg.innerHTML = `<i class="fa-solid fa-clock"></i> TIME'S UP!`;
        this.container.querySelector(".question-text").after(msg);

        setTimeout(() => this.animateExit(), 2000);
    }

    highlightCorrectAnswer() {
        const buttons = this.container.querySelectorAll(".answer-btn");
        buttons.forEach(btn => {
            if (btn.dataset.answer === this.correctAnswer) {
                btn.classList.add("correct-reveal");
            }
        });
    }

    disableButtons() {
        const buttons = this.container.querySelectorAll(".answer-btn");
        buttons.forEach(btn => {
            btn.disabled = true;
            if (!btn.classList.contains("correct") && 
                !btn.classList.contains("wrong") && 
                !btn.classList.contains("correct-reveal")) {
                btn.classList.add("disabled");
            }
        });
    }

    animateExit() {
        const card = this.container.querySelector(".question-card");
        if (card) card.classList.add("exit");
        setTimeout(() => this.getNextQuestion(), 500);
    }

    getNextQuestion() {
        if (this.quiz.nextQuestion()) {
            const next = new Question(this.quiz, this.container, this.onQuizEnd);
            next.displayQuestion();
        } else {
            this.showResults();
        }
    }

    showResults() {
        const results = this.quiz.endQuiz();
        const accuracy = Math.round((results.score / results.totalQuestions) * 100);
        
        this.container.innerHTML = `
            <div class="game-card results-card">
                <div class="results-trophy"><i class="fa-solid fa-trophy"></i></div>
                <h2 class="results-title">Quiz Complete!</h2>
                <p class="results-score-display">${results.score}/${results.totalQuestions}</p>
                <p class="results-percentage">${accuracy}% Accuracy</p>
                <button type="button" class="btn-restart" id="playAgain">
                    <i class="fa-solid fa-rotate-right"></i> Play Again
                </button>
            </div>
        `;
        
        document.getElementById("playAgain").addEventListener("click", this.onQuizEnd);
    }
}