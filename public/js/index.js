document.addEventListener('DOMContentLoaded', () => {
    if (window.AOS) {
        window.AOS.init({ duration: 800, easing: 'ease-in-out', once: true });
    } else {
        document.querySelectorAll('[data-aos]').forEach(element => element.removeAttribute('data-aos'));
    }
    
    // Animación de números flotantes
    animateFloatingElements();
});

// Función para animar elementos flotantes
function animateFloatingElements() {
    const floatingElements = document.querySelectorAll('.floating-shapes .shape');
    
    floatingElements.forEach(element => {
        // Posición inicial aleatoria
        const randomX = Math.random() * 100;
        const randomY = Math.random() * 50;
        element.style.left = `${randomX}%`;
        element.style.top = `${randomY}%`;
        
        // Animación continua
        setInterval(() => {
            const newX = Math.random() * 100;
            const newY = Math.random() * 50;
            
            element.style.transition = 'all 10s ease-in-out';
            element.style.left = `${newX}%`;
            element.style.top = `${newY}%`;
            element.style.transform = `rotate(${Math.random() * 360}deg)`;
        }, 10000 + Math.random() * 5000); // Timing ligeramente diferente para cada elemento
    });
    
    // Animación de números en la sección CTA
    const floatingNumbers = document.querySelectorAll('.floating-numbers span');
    
    floatingNumbers.forEach(number => {
        setInterval(() => {
            // Animación de rebote vertical aleatoria
            const newY = -15 + Math.random() * 30;
            number.style.transform = `translateY(${newY}px)`;
        }, 2000 + Math.random() * 1000);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const slider = document.querySelector('.how-it-works-slider');
    const steps = document.querySelectorAll('.how-it-works-step');
    const prevBtn = document.querySelector('.how-it-works-slider-container .prev-btn');
    const nextBtn = document.querySelector('.how-it-works-slider-container .next-btn');
    let currentIndex = 0;

    // Función para mover el slider
    function moveSlider(index) {
        const offset = -index * 100; // Calcula el desplazamiento en porcentaje
        slider.style.transform = `translateX(${offset}%)`;
        currentIndex = index;
    }

    // Event listener para el botón "Anterior"
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            let newIndex = currentIndex - 1;
            if (newIndex < 0) newIndex = steps.length - 1; // Vuelve al último paso si está en el primero
            moveSlider(newIndex);
        });
    }

    // Event listener para el botón "Siguiente"
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            let newIndex = currentIndex + 1;
            if (newIndex >= steps.length) newIndex = 0; // Vuelve al primer paso si está en el último
            moveSlider(newIndex);
        });
    }

    // Avance automático del slider cada 5 segundos
    setInterval(() => {
        let newIndex = currentIndex + 1;
        if (newIndex >= steps.length) newIndex = 0;
        moveSlider(newIndex);
    }, 5000);

    // Inicializar el slider en el primer paso
    moveSlider(currentIndex);
});
