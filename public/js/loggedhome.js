const tips = [
    'Para una resta, empieza con la cantidad mayor y quita la cantidad menor.',
    'Prueba con fichas o con tus dedos para ver cuántos números juntas.',
    'En una suma puedes cambiar el orden de los números. El resultado se mantiene.',
    'Para encontrar el número que falta, cuenta desde el que ya tienes hasta el total.'
];
const tip = document.querySelector('.motivational-message p');
let index = 0;

document.getElementById('new-message-btn').addEventListener('click', () => {
    index = (index + 1) % tips.length;
    tip.textContent = tips[index];
});
