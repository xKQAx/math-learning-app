import { saveLocalLesson } from './localProgress.js';

document.addEventListener('click', async event => {
    const button = event.target.closest('button[data-complete-lesson]');
    if (!button || button.disabled) return;

    const status = document.querySelector('[data-progress-status]');
    const locked = Array.from(button.parentElement.querySelectorAll('[data-save-lock]:enabled'));
    button.disabled = true;
    locked.forEach(control => { control.disabled = true; });
    status.textContent = 'Guardando progreso…';
    try {
        if (document.body.hasAttribute('data-local-progress')) {
            saveLocalLesson(button.dataset.completeLesson);
            window.location.assign('/progress');
            return;
        }
        const response = await fetch('/progress/complete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lessonId: button.dataset.completeLesson })
        });
        if (response.status === 401) {
            window.location.assign('/login');
            return;
        }
        if (!response.ok) throw new Error('No se pudo guardar el progreso.');
        window.location.assign('/progress');
    } catch {
        status.textContent = 'No se pudo guardar el progreso. Inténtalo de nuevo.';
        button.disabled = false;
        locked.forEach(control => { control.disabled = false; });
    }
});
