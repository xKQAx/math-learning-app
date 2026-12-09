const difficulties = [
    { maxSubtract: 5, minAnswer: 1, maxAnswer: 5 },
    { maxSubtract: 7, minAnswer: 3, maxAnswer: 9 },
    { maxSubtract: 10, minAnswer: 5, maxAnswer: 15 }
];
const totalProblems = 10;
const play = document.getElementById('differencePlay');
const board = play.querySelector('.game-board');
const finish = document.getElementById('differenceEnd');
const firstNumber = document.getElementById('firstNumber');
const secondNumber = document.getElementById('secondNumber');
const writtenAnswer = document.getElementById('answer');
const firstBlocks = document.getElementById('firstNumberBlocks');
const secondBlocks = document.getElementById('secondNumberBlocks');
const resultBlocks = document.getElementById('resultBlocks');
const feedback = document.getElementById('differenceFeedback');
const check = document.getElementById('checkBtn');
const clear = document.getElementById('clearBtn');
const next = document.getElementById('nextBtn');
const hint = document.getElementById('hintModal');
const keypad = play.querySelector('.number-pad');
const levelButtons = document.querySelectorAll('.level-btn');
const progress = document.getElementById('differenceProgress');
const progressFill = document.getElementById('progressFill');
const problemNumber = document.getElementById('currentProblem');
let problems = [];
let completed = 0;
let problem;
let entry = '';
let answered = false;

function prepareLevel({ maxSubtract, minAnswer, maxAnswer }) {
    problems = [];
    for (let subtract = 1; subtract <= maxSubtract; subtract++) {
        for (let answer = minAnswer; answer <= maxAnswer && subtract + answer < 20; answer++) {
            problems.push({ first: subtract + answer, subtract, answer });
        }
    }
}

function renderBlocks(container, count, removed = 0) {
    const blocks = Array.from({ length: count }, (_, index) => {
        const block = document.createElement('span');
        block.className = index < count - removed ? 'block' : 'block removed';
        return block;
    });
    container.replaceChildren(...blocks);
}

function showEntry() {
    writtenAnswer.textContent = entry || '?';
    check.disabled = answered || !entry;
    clear.disabled = answered || !entry;
}

function showProgress() {
    progress.setAttribute('aria-valuenow', completed);
    progressFill.style.width = `${completed / totalProblems * 100}%`;
}

function showProblem() {
    const nextIndex = Math.floor(Math.random() * problems.length);
    [problem] = problems.splice(nextIndex, 1);
    firstNumber.textContent = problem.first;
    secondNumber.textContent = problem.subtract;
    problemNumber.textContent = completed + 1;
    board.setAttribute('aria-label', `¿Cuánto es ${problem.first} menos ${problem.subtract}?`);
    feedback.textContent = '';
    feedback.removeAttribute('data-result');
    answered = false;
    entry = '';
    next.hidden = true;
    keypad.querySelectorAll('[data-num]').forEach(button => { button.disabled = false; });
    renderBlocks(firstBlocks, problem.first);
    renderBlocks(secondBlocks, problem.subtract);
    resultBlocks.replaceChildren();
    showEntry();
}

function addDigit(digit) {
    if (answered || entry.length >= 2) return;
    entry += digit;
    showEntry();
}

function checkAnswer() {
    if (answered || !entry) return;
    if (Number(entry) !== problem.answer) {
        feedback.dataset.result = 'incorrect';
        feedback.textContent = 'Inténtalo de nuevo.';
        entry = '';
        showEntry();
        board.focus();
        return;
    }

    answered = true;
    completed++;
    feedback.dataset.result = 'correct';
    feedback.textContent = '¡Correcto!';
    renderBlocks(firstBlocks, problem.first, problem.subtract);
    renderBlocks(resultBlocks, problem.answer);
    keypad.querySelectorAll('[data-num]').forEach(button => { button.disabled = true; });
    showEntry();
    showProgress();
    next.hidden = false;
    next.focus();
}

function restart() {
    const activeLevel = document.querySelector('.level-btn[aria-pressed="true"]');
    prepareLevel(difficulties[Number(activeLevel.dataset.level) - 1]);
    completed = 0;
    finish.hidden = true;
    play.hidden = false;
    showProgress();
    showProblem();
    board.focus();
}

keypad.addEventListener('click', event => {
    const button = event.target.closest('[data-num]');
    if (button) addDigit(button.dataset.num);
});
check.addEventListener('click', checkAnswer);
clear.addEventListener('click', () => {
    entry = '';
    showEntry();
    board.focus();
});
next.addEventListener('click', () => {
    if (!answered) return;
    if (completed === totalProblems) {
        play.hidden = true;
        finish.hidden = false;
        document.getElementById('finishLessonButton').focus();
        return;
    }
    showProblem();
    board.focus();
});

board.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || answered) return;
    if (/^[0-9]$/.test(event.key)) {
        addDigit(event.key);
    } else if (event.key === 'Backspace') {
        entry = entry.slice(0, -1);
        showEntry();
    } else if (event.key === 'Enter' && event.target === board) {
        checkAnswer();
    } else {
        return;
    }
    event.preventDefault();
});

document.getElementById('hintBtn').addEventListener('click', () => {
    document.getElementById('hintText').textContent =
        `Empieza con ${problem.first} bloques. Tacha ${problem.subtract} y cuenta los que siguen de color.`;
    renderBlocks(document.getElementById('hintBlocks'), problem.first, problem.subtract);
    hint.showModal();
});
document.getElementById('playAgainBtn').addEventListener('click', restart);
levelButtons.forEach(button => {
    button.addEventListener('click', () => {
        levelButtons.forEach(level => {
            level.classList.toggle('active', level === button);
            level.setAttribute('aria-pressed', level === button);
        });
        restart();
    });
});

prepareLevel(difficulties[0]);
showProgress();
showProblem();
