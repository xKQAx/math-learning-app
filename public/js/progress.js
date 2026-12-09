const resetButton = document.getElementById('reset-progress');
const dialog = document.getElementById('reset-dialog');
const form = document.getElementById('reset-form');
const status = document.getElementById('reset-status');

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
