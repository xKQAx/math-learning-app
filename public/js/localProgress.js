const key = 'mathplay:completed-lessons';

export function loadLocalProgress() {
    try {
        const stored = JSON.parse(localStorage.getItem(key));
        return new Set(Array.isArray(stored) ? stored : []);
    } catch {
        return new Set();
    }
}

export function saveLocalLesson(id) {
    const completed = loadLocalProgress();
    completed.add(id);
    localStorage.setItem(key, JSON.stringify(Array.from(completed)));
}

export function resetLocalProgress() {
    localStorage.removeItem(key);
}

const stored = loadLocalProgress();
for (const card of document.querySelectorAll('[data-local-lesson]')) {
    if (stored.has(card.dataset.localLesson)) {
        card.querySelector('.game-action').textContent = 'Volver a jugar ↗';
    }
}
