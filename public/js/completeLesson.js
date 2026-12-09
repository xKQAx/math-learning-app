import { saveLocalLesson } from './localProgress.js';
import { renderRewardPath } from './rewards.js';

document.addEventListener('click', async event => {
    const button = event.target.closest('button[data-complete-lesson]');
    if (!button || button.disabled) return;

    const status = document.querySelector('[data-progress-status]');
    const { completeLesson: lessonId, challengeId } = button.dataset;
    const locked = Array.from(button.parentElement.querySelectorAll('[data-save-lock]:enabled'));
    const localMode = document.body.hasAttribute('data-local-progress');
    const lockedMessage = 'Este reto vuelve a estar bloqueado. Revisa tus puntos en Progreso.';
    if (localMode && challengeId && !renderRewardPath().rewards.some(reward => reward.id === challengeId && reward.unlocked)) {
        status.textContent = lockedMessage;
        return;
    }
    button.disabled = true;
    locked.forEach(control => { control.disabled = true; });
    status.textContent = 'Guardando progreso…';
    try {
        if (localMode) {
            saveLocalLesson(lessonId, challengeId);
            window.location.assign('/progress');
            return;
        }
        const response = await fetch('/progress/complete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lessonId, challengeId })
        });
        if (response.status === 401) {
            window.location.assign('/login');
            return;
        }
        if (response.status === 403 && challengeId) throw new Error(lockedMessage);
        if (!response.ok) throw new Error();
        window.location.assign('/progress');
    } catch (error) {
        status.textContent = error.message === lockedMessage ? lockedMessage :
            'No se pudo guardar el progreso. Inténtalo de nuevo.';
        button.disabled = false;
        locked.forEach(control => { control.disabled = false; });
    }
});
