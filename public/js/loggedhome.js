// Mensajes motivacionales sobre aprendizaje y matemáticas
const motivationalMessages = [
    "El aprendizaje nunca agota la mente. – Leonardo da Vinci",
    "Las matemáticas son la música de la razón. – James Joseph Sylvester",
    "La educación es el arma más poderosa que puedes usar para cambiar el mundo. – Nelson Mandela",
    "El éxito es la suma de pequeños esfuerzos repetidos día tras día. – Robert Collier",
    "No te preocupes por tus dificultades en matemáticas. Te puedo asegurar que las mías son aún mayores. – Albert Einstein",
    "Aprender es un tesoro que seguirá a su dueño a todas partes. – Proverbio chino",
    "La única manera de aprender matemáticas es haciendo matemáticas. – Paul Halmos",
    "Nunca consideres el estudio como una obligación, sino como una oportunidad para penetrar en el bello y maravilloso mundo del saber. – Albert Einstein",
    "El aprendizaje es experiencia, todo lo demás es información. – Albert Einstein",
    "El genio se hace con un 1% de talento, y un 99% de trabajo. – Albert Einstein",
    "La educación no es preparación para la vida; la educación es la vida en sí misma. – John Dewey",
    "El aprendizaje es un viaje, no un destino.",
    "La curiosidad es la mecha en la vela del aprendizaje. – William Arthur Ward",
    "El fracaso es la oportunidad de comenzar de nuevo, pero más inteligentemente. – Henry Ford",
    "Nunca dejes de aprender, porque la vida nunca deja de enseñar."
];

// Selecciona un mensaje aleatorio y lo muestra en el DOM
function setRandomMotivationalMessage() {
    const idx = Math.floor(Math.random() * motivationalMessages.length);
    const message = motivationalMessages[idx];
    const messageElement = document.querySelector('.motivational-message p');
    if (messageElement) {
        messageElement.textContent = message;
    }
}

document.addEventListener('DOMContentLoaded', setRandomMotivationalMessage);
document.getElementById('new-message-btn').addEventListener('click', setRandomMotivationalMessage);
