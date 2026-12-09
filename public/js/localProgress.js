const key = 'mathplay:completed-lessons';

export function loadLocalProgress() {
    const asSet = values => new Set(Array.isArray(values) ? values.filter(value => typeof value === 'string') : []);
    try {
        const stored = JSON.parse(localStorage.getItem(key));
        return {
            lessons: asSet(Array.isArray(stored) ? stored : stored?.lessons),
            challenges: asSet(stored?.challenges)
        };
    } catch {
        return { lessons: new Set(), challenges: new Set() };
    }
}

export function saveLocalLesson(id, challengeId) {
    const progress = loadLocalProgress();
    if (challengeId) {
        progress.challenges.add(challengeId);
    } else {
        progress.lessons.add(id);
    }
    localStorage.setItem(key, JSON.stringify({
        lessons: [...progress.lessons],
        challenges: [...progress.challenges]
    }));
}

export function resetLocalProgress() {
    localStorage.removeItem(key);
}

const { lessons } = loadLocalProgress();
for (const card of document.querySelectorAll('[data-local-lesson]')) {
    if (lessons.has(card.dataset.localLesson)) {
        card.querySelector('.game-action').textContent = 'Volver a jugar ↗';
        const award = card.querySelector('[data-points]');
        award.textContent = `${award.dataset.points} puntos ganados`;
        award.dataset.earned = 'true';
    }
}
