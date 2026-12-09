import { loadLocalProgress, resetLocalProgress } from './localProgress.js';

const resetButton = document.getElementById('reset-progress');
const dialog = document.getElementById('reset-dialog');
const form = document.getElementById('reset-form');
const status = document.getElementById('reset-status');
const localMode = document.body.hasAttribute('data-local-progress');

if (localMode) {
    const completed = loadLocalProgress();
    let points = 0;
    let count = 0;
    for (const lesson of document.querySelectorAll('[data-lesson-id]')) {
        if (!completed.has(lesson.dataset.lessonId)) continue;
        lesson.hidden = false;
        points += Number(lesson.dataset.lessonPoints);
        count++;
    }
    document.getElementById('completed-count').textContent = count;
    document.getElementById('progress-points').textContent = points;
    document.getElementById('empty-progress').hidden = count > 0;
    resetButton.hidden = count === 0;
}

resetButton?.addEventListener('click', () => {
    status.textContent = '';
    dialog.showModal();
});

form.addEventListener('submit', async event => {
    if (event.submitter?.value !== 'reset') return;
    event.preventDefault();
    const buttons = Array.from(form.querySelectorAll('button'));
    buttons.forEach(button => { button.disabled = true; });
    status.textContent = 'Reiniciando…';
    try {
        if (localMode) {
            resetLocalProgress();
            window.location.reload();
            return;
        }
        const response = await fetch('/progress/reset', { method: 'POST' });
        if (response.status === 401) {
            window.location.assign('/login');
        } else if (response.ok) {
            window.location.reload();
        } else {
            throw new Error('No se pudo reiniciar el progreso.');
        }
    } catch {
        status.textContent = 'No se pudo reiniciar el progreso. Inténtalo de nuevo.';
        buttons.forEach(button => { button.disabled = false; });
    }
});

dialog.addEventListener('cancel', event => {
    if (form.querySelector('button:disabled')) event.preventDefault();
});
