import { resetLocalProgress } from './localProgress.js';
import { renderRewardPath } from './rewards.js';

const resetButton = document.getElementById('reset-progress');
const dialog = document.getElementById('reset-dialog');
const form = document.getElementById('reset-form');
const status = document.getElementById('reset-status');
const localMode = document.body.hasAttribute('data-local-progress');
const { points, lessonPoints, completedLessons } = renderRewardPath();

if (localMode) {
    let count = 0;
    for (const lesson of document.querySelectorAll('[data-lesson-id]')) {
        if (!completedLessons.has(lesson.dataset.lessonId)) continue;
        const award = lesson.querySelector('.lesson-award');
        award.dataset.earned = 'true';
        award.textContent = `${lessonPoints[lesson.dataset.lessonId]} puntos ganados`;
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
