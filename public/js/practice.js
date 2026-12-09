import { pickAnswerTile, renderAnswerTiles } from './answerTiles.js';
import { renderRewardPath } from './rewards.js';

const totalExercises = 6;
const { rewards } = renderRewardPath();
const requested = new URLSearchParams(window.location.search).get('reto');
const selected = rewards.find(reward => reward.id === requested);
const challenge = selected?.unlocked ? selected : null;
const { min, limit } = challenge || { min: 1, limit: 10 };
const additions = [];
const subtractions = [];
for (let first = 1; first <= limit; first++) {
    for (let second = 1; second <= first; second++) {
        if (first + second >= min && first + second <= limit) additions.push([first, '+', second]);
        if (first >= min) subtractions.push([first, '−', second]);
    }
}

const play = document.getElementById('practice-play');
const done = document.getElementById('practice-done');
const board = document.getElementById('tile-board');
const left = document.getElementById('tile-left');
const right = document.getElementById('tile-right');
const leftLabel = document.getElementById('tile-left-label');
const rightLabel = document.getElementById('tile-right-label');
const instructions = document.getElementById('tile-instructions');
const tilesCount = document.getElementById('tile-count');
const question = document.getElementById('practice-question');
const count = document.getElementById('practice-count');
const feedback = document.getElementById('practice-feedback');
const progress = document.getElementById('practice-progress');
const track = document.getElementById('round-track');
const stars = document.getElementById('practice-stars');
const options = document.getElementById('practice-options');
const next = document.getElementById('practice-next');
const finish = document.getElementById('practice-finish');
const hint = document.getElementById('practice-hint-toggle');
const difficulty = document.getElementById('practice-difficulty');
const accessNote = document.getElementById('practice-access-note');
if (challenge) {
    difficulty.textContent = challenge.title;
    board.dataset.extended = 'true';
    finish.dataset.challengeId = challenge.id;
    finish.textContent = 'Guardar reto superado';
    document.getElementById('back-to-basics').hidden = false;
} else if (selected) {
    accessNote.textContent = `Este reto se desbloquea con ${selected.requiredPoints} puntos. Por ahora estás jugando hasta 10.`;
    accessNote.hidden = false;
}
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const steps = Array.from({ length: totalExercises }, () => document.createElement('span'));
track.replaceChildren(...steps);

let round;
let index;
let score;
let firstAttempt;

function shuffle(values) {
    for (let index = values.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1));
        [values[index], values[other]] = [values[other], values[index]];
    }
    return values;
}

function showProgress(solved) {
    progress.value = solved;
    steps.forEach((step, position) => {
        step.classList.toggle('solved', position < solved);
        step.classList.toggle('current', position === index && position === solved);
    });
    stars.textContent = score;
}

function makeChip(number, movable) {
    const chip = document.createElement(movable ? 'button' : 'span');
    chip.className = 'table-chip';
    if (movable) {
        chip.type = 'button';
        chip.dataset.number = number;
        chip.setAttribute('aria-label', `Mover ficha ${number}`);
    } else {
        chip.setAttribute('aria-hidden', 'true');
    }
    return chip;
}

function moveChip(chip, target, action) {
    const initial = chip.getBoundingClientRect();
    target.appendChild(chip);
    chip.setAttribute('aria-label', `${action} ficha ${chip.dataset.number}`);
    chip.getAnimations().forEach(animation => animation.cancel());
    if (motion.matches) return;

    const final = chip.getBoundingClientRect();
    chip.animate([
        { translate: `${initial.left - final.left}px ${initial.top - final.top}px`, scale: 1.16 },
        { translate: '0 0', scale: 1 }
    ], { duration: 280, easing: 'cubic-bezier(.18,.8,.28,1)' });
}

function describeBoard() {
    tilesCount.textContent = `${left.childElementCount} fichas en ${leftLabel.textContent.toLowerCase()}. ${right.childElementCount} en ${rightLabel.textContent.toLowerCase()}.`;
}

function startRound(focus = false) {
    const sums = shuffle([...additions]).slice(0, totalExercises / 2);
    const differences = shuffle([...subtractions]).slice(0, totalExercises / 2);
    round = sums.flatMap((sum, index) => [sum, differences[index]]);
    index = 0;
    score = 0;
    play.hidden = false;
    done.hidden = true;
    document.querySelector('[data-progress-status]').textContent = '';
    showExercise(focus);
}

function showExercise(focus = true) {
    const [first, operator, second] = round[index];
    const adding = operator === '+';
    firstAttempt = true;
    count.textContent = `Ronda · ${index + 1} de ${totalExercises}`;
    question.textContent = `${first} ${operator} ${second} = ?`;
    leftLabel.textContent = adding ? 'Juntas' : 'En la mesa';
    rightLabel.textContent = adding ? 'Por sumar' : 'Fuera de la mesa';
    instructions.textContent = adding ? 'Toca las fichas naranjas para juntarlas con las azules.' : `Quita ${second === 1 ? 'una ficha' : second + ' fichas'} de la mesa.`;
    board.dataset.operation = adding ? 'add' : 'subtract';
    left.replaceChildren(...Array.from({ length: first }, (_, index) => makeChip(index + 1, !adding)));
    right.replaceChildren(...Array.from({ length: adding ? second : 0 }, (_, index) => {
        const chip = makeChip(index + 1, true);
        chip.classList.add('orange-chip');
        return chip;
    }));
    describeBoard();

    const expected = adding ? first + second : first - second;
    const minOption = Math.max(0, expected - 3);
    const countOptions = Math.min(limit, expected + 3) - minOption + 1;
    const alternatives = Array.from({ length: countOptions }, (_, index) => minOption + index)
        .filter(value => value !== expected);
    renderAnswerTiles(options, shuffle([expected, ...shuffle(alternatives).slice(0, 3)]));
    showProgress(index);
    feedback.textContent = '';
    feedback.removeAttribute('data-result');
    next.hidden = true;
    hint.hidden = false;
    if (focus) question.focus();
}

board.addEventListener('click', event => {
    const chip = event.target.closest('button.table-chip:enabled');
    if (!chip) return;

    const origin = chip.parentElement;
    const target = origin === left ? right : left;
    const adding = board.dataset.operation === 'add';
    const action = (adding ? target === left : target === right) ? 'Devolver' : 'Mover';
    const keyboard = chip.matches(':focus-visible');
    moveChip(chip, target, action);
    describeBoard();
    if (keyboard) (origin.querySelector('button') || chip).focus({ preventScroll: true });
});

function showSolutionOnBoard() {
    const [, operator, second] = round[index];
    if (operator === '+') {
        Array.from(right.querySelectorAll('button')).forEach(chip => moveChip(chip, left, 'Devolver'));
    } else {
        const removed = right.childElementCount;
        if (removed > second) {
            Array.from(right.children).slice(second).forEach(chip => moveChip(chip, left, 'Mover'));
        } else {
            Array.from(left.children).slice(0, second - removed).forEach(chip => moveChip(chip, right, 'Devolver'));
        }
    }
    describeBoard();
}

hint.addEventListener('click', () => {
    showSolutionOnBoard();
    feedback.textContent = 'Cuenta las fichas que quedaron juntas a la izquierda.';
    feedback.removeAttribute('data-result');
});

options.addEventListener('click', event => {
    const [first, operator, second] = round[index];
    const expected = operator === '+' ? first + second : first - second;
    const correct = pickAnswerTile(options, event, expected);
    if (correct === null) return;
    if (!correct) {
        firstAttempt = false;
        feedback.dataset.result = 'incorrect';
        feedback.textContent = 'Prueba otro número. Las fichas pueden ayudarte.';
        return;
    }

    if (firstAttempt) score++;
    showSolutionOnBoard();
    question.textContent = `${first} ${operator} ${second} = ${expected}`;
    showProgress(index + 1);
    feedback.dataset.result = 'correct';
    feedback.textContent = firstAttempt ? '¡Correcto! Ganaste una estrella.' : '¡Bien! Encontraste el resultado.';
    board.querySelectorAll('button.table-chip').forEach(chip => { chip.disabled = true; });
    hint.hidden = true;
    next.hidden = false;
    next.focus();
});

next.addEventListener('click', () => {
    index++;
    if (index < totalExercises) {
        showExercise();
        return;
    }
    count.textContent = `${totalExercises} de ${totalExercises} ejercicios resueltos`;
    play.hidden = true;
    done.hidden = false;
    document.getElementById('practice-summary').textContent = score === 1 ?
        'Ganaste una estrella por acertar al primer intento.' :
        `Ganaste ${score} estrellas por tus aciertos al primer intento.`;
    finish.focus();
});

document.getElementById('practice-replay').addEventListener('click', () => startRound(true));
startRound();
