const levels = [
    { minSum: 5, maxSum: 10, minFirst: 1, maxFirst: 5 },
    { minSum: 6, maxSum: 12, minFirst: 2, maxFirst: 7 },
    { minSum: 8, maxSum: 15, minFirst: 3, maxFirst: 9 },
    { minSum: 10, maxSum: 18, minFirst: 4, maxFirst: 12 },
    { minSum: 12, maxSum: 20, minFirst: 5, maxFirst: 15 }
];
const problemsPerLevel = 5;
const totalProblems = levels.length * problemsPerLevel;
const intro = document.getElementById('game-intro');
const play = document.getElementById('game-play');
const finish = document.getElementById('game-end');
const first = document.querySelector('#first-number .character-body');
const second = document.querySelector('#second-number .character-body');
const result = document.querySelector('#result-number .character-body');
const firstText = document.getElementById('first-number-text');
const resultText = document.getElementById('result-number-text');
const options = document.getElementById('number-options');
const question = document.getElementById('friend-question');
const feedback = document.getElementById('result-feedback');
const next = document.getElementById('next-problem');
const levelNumber = document.getElementById('current-level');
const progress = document.getElementById('friend-progress');
const progressBar = document.getElementById('level-progress');
const roundNumber = document.getElementById('friend-round');
const stars = document.querySelectorAll('#stars-container span');
let completed = 0;
let score = 0;
let correctAnswer;
let firstAttempt;
let remainingProblems = [];

function randomInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
}

function shuffle(values) {
    for (let last = values.length - 1; last > 0; last--) {
        const other = randomInt(0, last);
        [values[last], values[other]] = [values[other], values[last]];
    }
    return values;
}

function showProgress(solvedInLevel) {
    progress.setAttribute('aria-valuenow', solvedInLevel);
    progressBar.style.width = `${solvedInLevel / problemsPerLevel * 100}%`;
}

function showProblem() {
    const level = Math.floor(completed / problemsPerLevel);
    const { minSum, maxSum, minFirst, maxFirst } = levels[level];
    if (completed % problemsPerLevel === 0) {
        remainingProblems = [];
        for (let sum = minSum; sum <= maxSum; sum++) {
            for (let addend = minFirst; addend <= Math.min(maxFirst, sum - 1); addend++) {
                remainingProblems.push([sum, addend]);
            }
        }
        shuffle(remainingProblems);
    }
    const [sum, addend] = remainingProblems.pop();
    correctAnswer = sum - addend;
    firstAttempt = true;
    first.textContent = firstText.textContent = addend;
    result.textContent = resultText.textContent = sum;
    second.textContent = '?';
    feedback.textContent = '';
    feedback.className = 'result-feedback';
    play.classList.remove('solved');
    next.hidden = true;
    levelNumber.textContent = level + 1;
    roundNumber.textContent = `Suma ${completed + 1} de ${totalProblems}`;
    showProgress(completed % problemsPerLevel);

    const minOption = Math.max(1, correctAnswer - 3);
    const maxOption = Math.min(maxSum - 1, correctAnswer + 3);
    const alternatives = Array.from({ length: maxOption - minOption + 1 }, (_, index) => minOption + index)
        .filter(value => value !== correctAnswer);
    const choices = shuffle([correctAnswer, ...shuffle(alternatives).slice(0, 3)]);
    options.replaceChildren(...choices.map(choice => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'number-option';
        button.textContent = choice;
        button.value = choice;
        return button;
    }));
    question.focus();
}

options.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled || !next.hidden) return;
    if (Number(button.value) !== correctAnswer) {
        firstAttempt = false;
        feedback.className = 'result-feedback wrong-answer';
        feedback.textContent = `${button.value} no completa la suma. Prueba otro número.`;
        button.classList.add('tried');
        button.disabled = true;
        options.querySelector('button:enabled').focus();
        return;
    }

    if (firstAttempt) score++;
    completed++;
    showProgress((completed - 1) % problemsPerLevel + 1);
    second.textContent = correctAnswer;
    feedback.className = 'result-feedback correct-answer';
    feedback.textContent = '¡Correcto!';
    play.classList.add('solved');
    button.classList.add('selected');
    options.querySelectorAll('button').forEach(choice => { choice.disabled = true; });
    next.hidden = false;
    next.focus();
});

next.addEventListener('click', () => {
    if (completed < totalProblems) {
        showProblem();
        return;
    }
    document.getElementById('final-score').textContent = score;
    document.getElementById('total-problems').textContent = totalProblems;
    const earnedStars = [0.3, 0.6, 0.8].filter(threshold => score / totalProblems >= threshold).length;
    stars.forEach((star, index) => star.classList.toggle('earned', index < earnedStars));
    play.hidden = true;
    finish.hidden = false;
    document.getElementById('go-home').focus();
});

function start() {
    completed = 0;
    score = 0;
    intro.hidden = finish.hidden = true;
    play.hidden = false;
    showProblem();
}

document.getElementById('start-game').addEventListener('click', start);
document.getElementById('play-again').addEventListener('click', start);
