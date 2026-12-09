const additions = [];
const subtractions = [];
for (let first = 1; first <= 10; first++) {
    for (let second = 1; second <= first; second++) {
        if (first + second <= 10) additions.push([first, '+', second]);
        subtractions.push([first, '−', second]);
    }
}

function takeExercise(pool) {
    const choice = Math.floor(Math.random() * pool.length);
    return pool.splice(choice, 1)[0];
}

const exercises = Array.from({ length: 3 }, () => [
    takeExercise(additions), takeExercise(subtractions)
]).flat();

const form = document.getElementById('practice-form');
const answer = document.getElementById('practice-answer');
const question = document.getElementById('practice-question');
const count = document.getElementById('practice-count');
const feedback = document.getElementById('practice-feedback');
const progress = document.getElementById('practice-progress');
const check = form.querySelector('button');
const next = document.getElementById('practice-next');
const finish = document.getElementById('practice-finish');
const hintToggle = document.getElementById('practice-hint-toggle');
const hint = document.getElementById('practice-hint');
const hintText = document.getElementById('practice-hint-text');
const counters = document.getElementById('practice-hint-counters');
let index = 0;

function setHint(open) {
    hint.hidden = !open;
    hintToggle.setAttribute('aria-expanded', String(open));
    hintToggle.textContent = open ? 'Ocultar pista' : 'Ver pista';
}

hintToggle.addEventListener('click', () => {
    if (!hint.hidden) {
        setHint(false);
        return;
    }
    const [first, operator, second] = exercises[index];
    const adding = operator === '+';
    hintText.textContent = adding ?
        `Junta las ${first} fichas azules y las ${second} naranjas. ¿Cuántas hay?` :
        `Empieza con ${first} fichas y quita ${second}. ¿Cuántas quedan?`;
    const total = adding ? first + second : first;
    const marked = adding ? first : first - second;
    counters.replaceChildren(...Array.from({ length: total }, (_, position) => {
        const chip = document.createElement('span');
        if (position >= marked) chip.className = adding ? 'chip-added' : 'chip-removed';
        return chip;
    }));
    setHint(true);
});

function displayExercise(focus = false) {
    const [first, operator, second] = exercises[index];
    question.textContent = `${first} ${operator} ${second} =`;
    count.textContent = `Ejercicio ${index + 1} de ${exercises.length}`;
    form.reset();
    check.disabled = false;
    answer.readOnly = false;
    next.hidden = true;
    hintToggle.hidden = false;
    setHint(false);
    feedback.textContent = '';
    feedback.removeAttribute('data-result');
    if (focus) answer.focus();
}

form.addEventListener('submit', event => {
    event.preventDefault();
    if (answer.readOnly) return;

    const [first, operator, second] = exercises[index];
    const expected = operator === '+' ? first + second : first - second;
    if (answer.valueAsNumber !== expected) {
        feedback.dataset.result = 'incorrect';
        feedback.textContent = 'Inténtalo de nuevo.';
        answer.select();
        return;
    }

    progress.value = index + 1;
    feedback.dataset.result = 'correct';
    hintToggle.hidden = true;
    setHint(false);
    if (index === exercises.length - 1) {
        form.hidden = true;
        feedback.textContent = '¡Completaste todos los ejercicios!';
        finish.hidden = false;
        finish.disabled = false;
        finish.focus();
        return;
    }

    feedback.textContent = '¡Correcto!';
    answer.readOnly = true;
    check.hidden = true;
    next.hidden = false;
    next.focus();
});

next.addEventListener('click', () => {
    index++;
    check.hidden = false;
    displayExercise(true);
});
displayExercise();
