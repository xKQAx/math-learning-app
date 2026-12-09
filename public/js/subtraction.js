const circleCount = 5;
const totalExercises = circleCount + 1;
const form = document.getElementById('subtraction-form');
const group = document.getElementById('subtraction-circles');
const answer = document.getElementById('user-answer');
const question = document.getElementById('subtraction-question');
const feedback = document.getElementById('feedback');
const hint = document.getElementById('subtraction-hint');
const result = document.getElementById('result');
const next = document.getElementById('next-exercise');
const finish = document.getElementById('completeLessonButton');
const progress = document.getElementById('subtraction-progress');
const counter = document.getElementById('subtraction-count');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let subtract = 0;
let timer;

function availableCircles() {
    return Array.from(group.querySelectorAll('button:enabled'));
}

function showResult() {
    const remaining = availableCircles().length;
    result.textContent = `${circleCount} − ${circleCount - remaining} = ${remaining}`;
}

function showExercise(focus = false) {
    clearInterval(timer);
    question.textContent = `${circleCount} − ${subtract} =`;
    counter.textContent = `Ejercicio ${subtract + 1} de ${totalExercises}`;
    feedback.textContent = '';
    feedback.removeAttribute('data-result');
    hint.textContent = '';
    form.reset();
    next.disabled = true;
    group.replaceChildren(...Array.from({ length: circleCount }, (_, index) => {
        const circle = document.createElement('button');
        circle.type = 'button';
        circle.className = 'subtraction-circle';
        circle.setAttribute('aria-label', `Quitar círculo ${index + 1}`);
        return circle;
    }));
    showResult();
    if (focus) answer.focus();
}

group.addEventListener('click', event => {
    const circle = event.target.closest('button:enabled');
    if (!circle) return;
    clearInterval(timer);
    circle.disabled = true;
    showResult();
    if (hint.textContent) showHint();
    (availableCircles()[0] || answer).focus();
});

function validateAnswer() {
    const correct = answer.validity.valid && answer.valueAsNumber === circleCount - subtract;
    feedback.textContent = !answer.value ? '' : (correct ? '¡Correcto!' : 'Inténtalo de nuevo.');
    feedback.dataset.result = correct ? 'correct' : 'incorrect';
    next.disabled = !correct;
    return correct;
}

answer.addEventListener('input', validateAnswer);
form.addEventListener('submit', event => {
    event.preventDefault();
    if (!validateAnswer()) return;
    subtract++;
    progress.value = subtract;
    if (subtract < totalExercises) {
        showExercise(true);
        return;
    }
    clearInterval(timer);
    counter.textContent = `${totalExercises} de ${totalExercises} restas resueltas`;
    document.getElementById('current-exercise').hidden = true;
    document.getElementById('subtraction-done').hidden = false;
    finish.hidden = false;
    finish.focus();
});

document.getElementById('reset-exercise').addEventListener('click', () => showExercise(true));
function showHint() {
    group.querySelectorAll('.hinted').forEach(circle => circle.classList.remove('hinted'));
    const remaining = subtract - (circleCount - availableCircles().length);
    hint.textContent = remaining === 1 ? 'Falta un círculo por quitar.' :
        remaining > 1 ? `Faltan ${remaining} círculos por quitar.` :
        remaining < 0 ? 'Quitaste más círculos de los necesarios. Reinicia para probar otra vez.' :
            'Ya quitaste los círculos necesarios. Cuenta cuántos quedan.';
    availableCircles().forEach((circle, index) => circle.classList.toggle('hinted', index < remaining));
}
document.getElementById('show-hint').addEventListener('click', showHint);
document.getElementById('auto-solve').addEventListener('click', () => {
    clearInterval(timer);
    hint.textContent = '';
    group.querySelectorAll('button').forEach(circle => {
        circle.disabled = false;
        circle.classList.remove('hinted');
    });
    showResult();
    if (motion.matches) {
        availableCircles().slice(0, subtract).forEach(circle => { circle.disabled = true; });
        showResult();
    } else if (subtract > 0) {
        timer = setInterval(() => {
            const remaining = availableCircles();
            remaining[0].disabled = true;
            showResult();
            if (remaining.length - 1 === circleCount - subtract) clearInterval(timer);
        }, 420);
    }
});

showExercise();
