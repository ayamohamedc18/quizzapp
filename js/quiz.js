export default class Quiz {
    constructor(player, category, difficulty, numberOfQuestions) {
        this.player = player;
        this.category = category;
        this.difficulty = difficulty;
        this.numberOfQuestions = numberOfQuestions;
        this.questions = [];
        this.currentQuestionIndex = 0;
    }

    async getQuestions() {
        
        const categoryParam = this.category ? `&category=${this.category}` : "";
        const url = `https://opentdb.com/api.php?amount=${this.numberOfQuestions}${categoryParam}&difficulty=${this.difficulty}&type=multiple`;

        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch questions");

        const data = await response.json();
        if (data.response_code !== 0) throw new Error("No questions found. Try a different category.");

        this.questions = data.results;
        return this.questions;
    }

    getCurrentQuestion() {
        return this.questions[this.currentQuestionIndex];
    }

    nextQuestion() {
        this.currentQuestionIndex++;
        return this.currentQuestionIndex < this.questions.length;
    }

    incrementScore() {
        this.player.increaseScore();
    }

    endQuiz() {
        return {
            playerName: this.player.name,
            score: this.player.score,
            totalQuestions: this.questions.length
        };
    }
}