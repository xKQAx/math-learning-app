import { loadLocalProgress } from './localProgress.js';

export function renderRewardPath() {
    const path = document.getElementById('retos');
    const localMode = document.body.hasAttribute('data-local-progress');
    const progress = localMode ? loadLocalProgress() : null;
    const lessonPoints = JSON.parse(path.dataset.lessonPoints);
    const points = localMode ?
        [...progress.lessons].reduce((sum, id) => sum + (Object.hasOwn(lessonPoints, id) ? lessonPoints[id] : 0), 0) :
        Number(path.dataset.earnedPoints);

    const rewards = Array.from(path.querySelectorAll('[data-challenge-id]'), card => {
        const { challengeId, requiredPoints, min, limit } = card.dataset;
        const unlocked = points >= Number(requiredPoints);
        const completed = localMode ? progress.challenges.has(challengeId) : card.dataset.completed === 'true';
        card.dataset.state = unlocked ? (completed ? 'done' : 'open') : 'locked';
        card.querySelector('.reward-state').textContent =
            !unlocked ? 'Por desbloquear' : completed ? '★ Superado' : 'Disponible';
        const link = card.querySelector('[data-play-challenge]');
        link.hidden = !unlocked;
        link.textContent = completed ? 'Volver a jugar' : 'Jugar reto';
        return { id: challengeId, requiredPoints: Number(requiredPoints), title: card.querySelector('h3').textContent,
            min: Number(min), limit: Number(limit), unlocked, completed };
    });

    const next = rewards.find(reward => !reward.unlocked);
    const cleared = rewards.filter(reward => reward.completed).length;
    const goal = next ? next.requiredPoints : rewards.length;
    const value = next ? points : cleared;
    const goalText = path.querySelector('[data-next-reward]');
    if (next) {
        const gap = goal - points;
        const title = document.createElement('strong');
        title.textContent = next.title;
        goalText.replaceChildren(gap === 1 ? 'Falta 1 punto para abrir ' : `Faltan ${gap} puntos para abrir `, title, '.');
    } else {
        goalText.textContent = cleared === rewards.length ?
            '¡Superaste los dos retos!' : 'Ya tienes los dos retos desbloqueados.';
    }
    const meter = path.querySelector('[data-reward-meter]');
    meter.max = goal;
    meter.value = value;
    meter.setAttribute('aria-label', next ? 'Puntos hacia el próximo reto' : 'Retos superados');
    path.querySelector('[data-reward-meter-text]').textContent = `${value} de ${goal} ${next ? 'puntos' : 'retos superados'}`;
    path.querySelector('[data-open-rewards]').textContent =
        `${rewards.filter(reward => reward.unlocked).length}/${rewards.length}`;
    return { rewards, points, lessonPoints, completedLessons: progress?.lessons };
}
