// --- CONFIGURACIÓN E INICIALIZACIÓN DEL CANVAS ---
const canvas = document.createElement('canvas');
canvas.id = 'webCanvas';
document.body.prepend(canvas);

const ctx = canvas.getContext('2d');
let particles = [];           // Telarañas de fondo
let explosionParticles = [];  // Confeti/Lluvia arácnida de las firmas

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Generar puntos iniciales para la red de fondo
for (let i = 0; i < 30; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2
    });
}

// --- LOGICA DE PÁGINA Y PANTALLAS ---

// Oculta el saludo con transición y activa el contenido de adentro
function entrarPagina() {
    const saludo = document.getElementById('cuadroSaludo');
    saludo.style.transition = 'all 0.5s ease';
    saludo.style.opacity = '0';
    saludo.style.transform = 'scale(0.8)';
    
    setTimeout(() => {
        saludo.style.display = 'none';
        const principal = document.getElementById('contenidoPrincipal');
        if(principal) {
            principal.style.display = 'block';
        }
    }, 500);
}

// Controla el volteo individual de fotos y regreso automático a los 4 segundos
function voltearTarjeta(elemento) {
    if (elemento.classList.contains('flipped')) return;

    elemento.classList.add('flipped');

    setTimeout(() => {
        elemento.classList.remove('flipped');
    }, 4000);
}

// --- INTERACCIÓN DE FIRMAS CON EXPLOSIÓN ARÁCNIDA ---
function efectoFirma(elemento) {
    // Efecto visual táctil en el botón
    elemento.style.transform = 'scale(0.92) rotate(2deg)';
    setTimeout(() => { elemento.style.transform = 'none'; }, 150);

    // Obtener coordenadas exactas considerando el scroll del celular
    const rect = elemento.getBoundingClientRect();
    const posX = rect.left + rect.width / 2 + window.scrollX;
    const posY = rect.top + rect.height / 2 + window.scrollY;

    // Colores Spider-Man
    const colores = ['#e21b1b', '#0055ff', '#ffffff', '#111111'];

    // Generar 40 hilos y papeles volando
    for (let i = 0; i < 40; i++) {
        const angulo = Math.random() * Math.PI * 2;
        const velocidad = Math.random() * 6 + 4; 
        
        explosionParticles.push({
            x: posX,
            y: posY,
            vx: Math.cos(angulo) * velocidad,
            vy: Math.sin(angulo) * velocidad - Math.random() * 3, // Fuerza vertical
            color: colores[Math.floor(Math.random() * colores.length)],
            tamano: Math.random() * 4 + 2,
            tipo: Math.random() > 0.4 ? 'confeti' : 'hilo', 
            vida: 1.0, 
            gravedad: 0.2 
        });
    }
}

// --- BUCLE ÚNICO DE ANIMACIÓN (DIBUJA TODO) ---
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 1. Dibujar telarañas fijas de fondo
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fill();
    });

    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            let dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
            if (dist < 150) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(255, 255, 255, ${1 - dist / 150})`;
                ctx.lineWidth = 0.7;
                ctx.stroke();
            }
        }
    }

    // 2. Dibujar explosión activa de las firmas
    for (let i = explosionParticles.length - 1; i >= 0; i--) {
        let ep = explosionParticles[i];
        
        ep.x += ep.vx;
        ep.y += ep.vy;
        ep.vy += ep.gravedad; 
        ep.vida -= 0.015; // Velocidad de desaparición

        if (ep.vida <= 0) {
            explosionParticles.splice(i, 1);
            continue;
        }

        ctx.save();
        ctx.globalAlpha = ep.vida;
        ctx.fillStyle = ep.color;
        ctx.strokeStyle = ep.color;

        if (ep.tipo === 'confeti') {
            ctx.fillRect(ep.x, ep.y, ep.tamano * 1.5, ep.tamano);
        } else {
            ctx.beginPath();
            ctx.lineWidth = 2;
            ctx.moveTo(ep.x, ep.y);
            ctx.lineTo(ep.x - ep.vx * 2, ep.y - ep.vy * 2);
            ctx.stroke();
        }
        ctx.restore();
    }
    
    requestAnimationFrame(animate);
}

// Iniciar bucle general de dibujo
animate();
