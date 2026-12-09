const exercises = [
    [2, '+', 3], [5, '−', 2], [4, '+', 2],
    [7, '−', 3], [3, '+', 5], [9, '−', 4]
];

const form = document.getElementById('practice-form');
const answer = document.getElementById('practice-answer');
const question = document.getElementById('practice-question');
const count = document.getElementById('practice-count');
const feedback = document.getElementById('practice-feedback');
const progress = document.getElementById('practice-progress');
const check = form.querySelector('button');
const next = document.getElementById('practice-next');
const finish = document.getElementById('practice-finish');
let index = 0;

function displayExercise(focus = false) {
    const [first, operator, second] = exercises[index];
    question.textContent = `${first} ${operator} ${second} =`;
    count.textContent = `Ejercicio ${index + 1} de ${exercises.length}`;
    form.reset();
    check.disabled = false;
    answer.readOnly = false;
    next.hidden = true;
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
