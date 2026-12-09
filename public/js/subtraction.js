import { pickAnswerTile, renderAnswerTiles } from './answerTiles.js';

const circleCount = 5;
const totalExercises = circleCount + 1;
const chips = document.getElementById('subtraction-circles');
const question = document.getElementById('subtraction-question');
const feedback = document.getElementById('feedback');
const hint = document.getElementById('subtraction-hint');
const result = document.getElementById('result');
const options = document.getElementById('subtraction-options');
const next = document.getElementById('next-exercise');
const finish = document.getElementById('completeLessonButton');
const progress = document.getElementById('subtraction-progress');
const counter = document.getElementById('subtraction-count');
const tools = document.querySelector('.practice-tools');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const values = Array.from({ length: totalExercises }, (_, index) => index);
let subtract = 0;
let timer;

function activeChips() {
    return Array.from(chips.querySelectorAll('button[aria-pressed="false"]'));
}

function setRemoved(chip, removed) {
    chip.setAttribute('aria-pressed', String(removed));
}

function showResult() {
    const remaining = activeChips().length;
    result.textContent = `${circleCount} − ${circleCount - remaining} = ${remaining}`;
}

function resetChips() {
    clearInterval(timer);
    chips.querySelectorAll('button').forEach(chip => {
        setRemoved(chip, false);
        chip.classList.remove('hinted');
    });
    hint.textContent = '';
    showResult();
}

function showExercise(focus = false) {
    question.textContent = `${circleCount} − ${subtract} = ?`;
    counter.textContent = `Ejercicio ${subtract + 1} de ${totalExercises}`;
    feedback.textContent = '';
    feedback.removeAttribute('data-result');
    next.hidden = true;
    tools.hidden = false;
    chips.replaceChildren(...Array.from({ length: circleCount }, (_, index) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'subtraction-circle';
        chip.setAttribute('aria-label', `Quitar ficha ${index + 1}`);
        return chip;
    }));
    resetChips();
    renderAnswerTiles(options, values);
    if (focus) question.focus();
}

chips.addEventListener('click', event => {
    const chip = event.target.closest('button:enabled');
    if (!chip) return;
    clearInterval(timer);
    setRemoved(chip, chip.getAttribute('aria-pressed') === 'false');
    showResult();
    if (hint.textContent) showHint();
});

options.addEventListener('click', event => {
    const correct = pickAnswerTile(options, event, circleCount - subtract);
    if (correct === null) return;
    feedback.dataset.result = correct ? 'correct' : 'incorrect';
    feedback.textContent = correct ? '¡Correcto!' : 'Prueba otro número. Puedes contar las fichas.';
    if (!correct) return;

    clearInterval(timer);
    const removed = Array.from(chips.querySelectorAll('button[aria-pressed="true"]'));
    if (removed.length > subtract) {
        removed.slice(subtract).forEach(chip => setRemoved(chip, false));
    } else {
        activeChips().slice(0, subtract - removed.length).forEach(chip => setRemoved(chip, true));
    }
    showResult();
    hint.textContent = '';
    question.textContent = `${circleCount} − ${subtract} = ${circleCount - subtract}`;
    progress.value = subtract + 1;
    chips.querySelectorAll('button').forEach(chip => { chip.disabled = true; });
    tools.hidden = true;
    next.hidden = false;
    next.focus();
});

next.addEventListener('click', () => {
    subtract++;
    if (subtract < totalExercises) {
        showExercise(true);
        return;
    }
    counter.textContent = `${totalExercises} de ${totalExercises} restas resueltas`;
    document.getElementById('current-exercise').hidden = true;
    document.getElementById('subtraction-done').hidden = false;
    finish.focus();
});

document.getElementById('reset-exercise').addEventListener('click', resetChips);
function showHint() {
    chips.querySelectorAll('.hinted').forEach(chip => chip.classList.remove('hinted'));
    const remaining = subtract - (circleCount - activeChips().length);
    hint.textContent = remaining === 1 ? 'Falta quitar una ficha.' :
        remaining > 1 ? `Falta quitar ${remaining} fichas.` :
        remaining < 0 ? `Devuelve ${Math.abs(remaining)} ${remaining === -1 ? 'ficha' : 'fichas'}.` :
            'Ya quitaste las fichas necesarias. Cuenta cuántas quedan.';
    activeChips().slice(0, Math.max(0, remaining)).forEach(chip => chip.classList.add('hinted'));
}

document.getElementById('show-hint').addEventListener('click', showHint);
document.getElementById('auto-solve').addEventListener('click', () => {
    resetChips();
    if (motion.matches) {
        activeChips().slice(0, subtract).forEach(chip => setRemoved(chip, true));
        showResult();
    } else if (subtract > 0) {
        timer = setInterval(() => {
            const remaining = activeChips();
            setRemoved(remaining[0], true);
            showResult();
            if (remaining.length - 1 === circleCount - subtract) clearInterval(timer);
        }, 340);
    }
});

showExercise();
