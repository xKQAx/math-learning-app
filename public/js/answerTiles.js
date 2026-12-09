export function renderAnswerTiles(container, values) {
    container.replaceChildren(...values.map(value => {
        const tile = document.createElement('button');
        tile.className = 'answer-tile';
        tile.type = 'button';
        tile.value = value;
        tile.textContent = value;
        return tile;
    }));
}

export function pickAnswerTile(container, event, expected) {
    const tile = event.target.closest('.answer-tile:enabled');
    if (!tile) return null;

    const correct = Number(tile.value) === expected;
    tile.dataset.result = correct ? 'correct' : 'incorrect';
    if (correct) {
        container.querySelectorAll('button').forEach(button => { button.disabled = true; });
    } else {
        tile.disabled = true;
        container.querySelector('button:enabled')?.focus({ preventScroll: true });
    }
    return correct;
}
