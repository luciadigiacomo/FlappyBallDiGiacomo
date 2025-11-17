// Variables del juego
let canvas, ctx;
let ballImage = new Image();
ballImage.src = 'trionda.png';

let ball = {
    x: 100,
    y: 250,
    radius: 20,
    velocity: 0,
    gravity: 0.5,
    jumpPower: -8
};

let pipes = [];
let score = 0;
let gameRunning = false;
let gameOver = false;

// Elementos del DOM
const welcomeScreen = document.getElementById('welcome-screen');
const gameScreen = document.getElementById('game-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const scoreDisplay = document.getElementById('score');
const finalScoreDisplay = document.getElementById('final-score');
const resultMessage = document.getElementById('result-message');

// Inicialización
function init() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');

    // Ajustar tamaño del canvas
    canvas.width = 800;
    canvas.height = 600;

    // Event listeners
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', startGame);
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            jump();
        }
    });
}

// Iniciar juego
function startGame() {
    // Resetear variables
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.velocity = 0;
    pipes = [];
    score = 0;
    gameRunning = true;
    gameOver = false;

    // Ocultar pantallas
    welcomeScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');

    // Mostrar instrucciones temporalmente
    const gameInstructions = document.querySelector('.game-instructions');
    if (gameInstructions) {
        gameInstructions.style.opacity = '1';
        gameInstructions.style.visibility = 'visible';
        setTimeout(() => {
            gameInstructions.style.transition = 'opacity 0.5s ease';
            gameInstructions.style.opacity = '0';
            setTimeout(() => {
                gameInstructions.style.visibility = 'hidden';
            }, 500);
        }, 4000);
    }

    // Actualizar puntuación
    updateScore();

    // Crear primera tubería
    createPipe();

    // Iniciar loop del juego
    gameLoop();
}

// Crear tubería (portería)
function createPipe() {
    const gap = 150;
    const minHeight = 50;
    const maxHeight = canvas.height - gap - minHeight;
    const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;

    pipes.push({
        x: canvas.width,
        topHeight: topHeight,
        bottomY: topHeight + gap,
        width: 60,
        passed: false
    });
}

// Saltar (solo Space)
function jump() {
    if (!gameRunning || gameOver) return;
    ball.velocity = ball.jumpPower;
}

// Actualizar lógica del juego
function update() {
    if (!gameRunning || gameOver) return;

    // Aplicar gravedad
    ball.velocity += ball.gravity;
    ball.y += ball.velocity;

    // Limitar posición del balón
    if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.velocity = 0;
    }
    if (ball.y + ball.radius > canvas.height) {
        endGame();
        return;
    }

    // Mover y crear tuberías
    for (let i = pipes.length - 1; i >= 0; i--) {
        pipes[i].x -= 3;

        // Detectar colisión
        if (ball.x + ball.radius > pipes[i].x &&
            ball.x - ball.radius < pipes[i].x + pipes[i].width) {
            if (ball.y - ball.radius < pipes[i].topHeight ||
                ball.y + ball.radius > pipes[i].bottomY) {
                endGame();
                return;
            }
        }

        // Puntuación
        if (!pipes[i].passed && ball.x > pipes[i].x + pipes[i].width) {
            pipes[i].passed = true;
            score++;
            updateScore();
        }

        // Eliminar tuberías fuera de pantalla
        if (pipes[i].x + pipes[i].width < 0) {
            pipes.splice(i, 1);
        }
    }

    // Crear nueva tubería
    if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 300) {
        createPipe();
    }
}

// Dibujar en canvas
function draw() {
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Fondo del juego (cielo y césped)
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.5, '#98D8C8');
    gradient.addColorStop(1, '#5a9a3a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dibujar tuberías (porterías)
    pipes.forEach(pipe => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeRect(pipe.x, 0, pipe.width, pipe.topHeight);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(pipe.x, pipe.bottomY, pipe.width, canvas.height - pipe.bottomY);
        ctx.strokeRect(pipe.x, pipe.bottomY, pipe.width, canvas.height - pipe.bottomY);
    });

    // Dibujar pelota como imagen
    ctx.drawImage(ballImage, ball.x - ball.radius, ball.y - ball.radius, ball.radius * 2, ball.radius * 2);
}

// Actualizar puntuación
function updateScore() {
    scoreDisplay.textContent = score;
}

// Terminar juego
function endGame() {
    gameOver = true;
    gameRunning = false;

    // Reiniciar posición de la pelota al medio
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.velocity = 0;

    // Mostrar pantalla final
    finalScoreDisplay.textContent = score;

    if (score > 5) {
        resultMessage.textContent = '¡Crack total! Metiste todas las que tenías.';
        resultMessage.style.color = '#ffd700';
    } else if (score >= 3 && score <= 5) {
        resultMessage.textContent = '¡Buen partido! Estuviste ahí ahí.';
        resultMessage.style.color = '#4a90e2';
    } else {
        resultMessage.textContent = 'Hoy no fue tu día, pero volvés a intentarlo.';
        resultMessage.style.color = '#ffffff';
    }

    setTimeout(() => {
        gameScreen.classList.add('hidden');
        gameOverScreen.classList.remove('hidden');
    }, 500);
}

// Loop principal del juego
function gameLoop() {
    if (!gameRunning && !gameOver) return;

    update();
    draw();

    if (gameRunning || gameOver) {
        requestAnimationFrame(gameLoop);
    }
}

// Inicializar cuando se carga la página
window.addEventListener('load', init);
