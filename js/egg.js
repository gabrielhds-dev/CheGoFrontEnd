
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const bananaCount = document.getElementById("banana-count");
const livesCount = document.getElementById("lives-count");

const message = document.getElementById("game-message");
const messageTitle = document.getElementById("message-title");
const messageText = document.getElementById("message-text");
const startButton = document.getElementById("start-button");

const WIDTH = 960;
const HEIGHT = 540;
const WORLD_WIDTH = 2600;

// ======================================
// IMAGENS
// ======================================

const quatiImage = new Image();
quatiImage.src = "../assets/img/quati.png";

const dogImage = new Image();
dogImage.src = "../assets/img/cachorro.webp";

// ======================================
// VARIÁVEIS DO JOGO
// ======================================

let camera = 0;
let running = false;
let won = false;
let gameOver = false;
let hasStarted = false;

let bananasCollected = 0;
let lives = 3;
let invulnerable = 0;

const keys = {
    left: false,
    right: false,
    jump: false
};

// ======================================
// JOGADOR
// ======================================

const player = {
    x: 80,
    y: 350,

    width: 65,
    height: 65,

    vx: 0,
    vy: 0,

    speed: 4.5,
    jumpForce: -12,

    grounded: false,
    facing: 1
};

// ======================================
// PLATAFORMAS
// ======================================

const platforms = [
    { x: 0, y: 470, w: 650, h: 100 },
    { x: 720, y: 470, w: 500, h: 100 },
    { x: 1300, y: 470, w: 600, h: 100 },
    { x: 1980, y: 470, w: 620, h: 100 },

    { x: 220, y: 380, w: 150, h: 20 },
    { x: 470, y: 310, w: 150, h: 20 },
    { x: 790, y: 380, w: 170, h: 20 },
    { x: 1050, y: 310, w: 150, h: 20 },
    { x: 1420, y: 370, w: 170, h: 20 },
    { x: 1690, y: 300, w: 160, h: 20 },
    { x: 2070, y: 380, w: 170, h: 20 },
    { x: 2330, y: 310, w: 150, h: 20 }
];

// ======================================
// BANANAS
// ======================================

const bananaPositions = [
    [400, 420],
    [510, 260],
    [890, 420],
    [1120, 150],
    [1530, 350],
    [1780, 350],
    [2290, 420],
    [2370, 260],
    [600, 420],
    [1940, 500]
];

let bananas = [];

// ======================================
// CACHORROS INIMIGOS
// ======================================

const enemyPositions = [
    { x: 400, minX: 300, maxX: 650, speed: 5 },
    { x: 850, minX: 700, maxX: 1200 , speed: 10 },
    { x: 1450, minX: 1700, maxX: 1850, speed: 1 },
    { x: 2100, minX: 2020, maxX: 2450, speed: 12 }
];

let enemies = [];

function createEnemies() {

    enemies = enemyPositions.map(enemy => ({
        x: enemy.x,
        y: 415,

        width: 65,
        height: 55,

        minX: enemy.minX,
        maxX: enemy.maxX,

        speed: enemy.speed,
        direction: 1
    }));
}

// ======================================
// INICIAR / REINICIAR
// ======================================

function resetGame() {

    player.x = 80;
    player.y = 350;

    player.vx = 0;
    player.vy = 0;

    player.facing = 1;
    player.grounded = false;

    camera = 0;

    bananasCollected = 0;
    lives = 3;

    invulnerable = 0;

    bananaCount.textContent = "0";

    updateLives();

    bananas = bananaPositions.map(position => ({
        x: position[0],
        y: position[1],
        collected: false
    }));

    createEnemies();

    running = true;
    won = false;
    gameOver = false;
    hasStarted = true;

    message.style.display = "none";

    // Limpa teclas pressionadas
    keys.left = false;
    keys.right = false;
    keys.jump = false;
}

// ======================================
// ATUALIZAR VIDAS
// ======================================

function updateLives() {

    if (livesCount) {
        livesCount.textContent = lives;
    }
}

// ======================================
// FUNDO
// ======================================

function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, HEIGHT
    );

    gradient.addColorStop(0, "#72cce8");
    gradient.addColorStop(1, "#c6f2df");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Sol

    ctx.fillStyle = "#ffe477";

    ctx.beginPath();

    ctx.arc(
        820 - camera * 0.1,
        90,
        45,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Montanhas

    ctx.fillStyle = "#7fbd91";

    for (let i = 0; i < 15; i++) {

        let x = i * 250 - (camera * 0.2) % 250;

        ctx.beginPath();

        ctx.moveTo(x - 100, 470);
        ctx.lineTo(x + 70, 220);
        ctx.lineTo(x + 250, 470);

        ctx.fill();
    }

    // Árvores

    for (let i = 0; i < 15; i++) {

        let x = i * 220 - (camera * 0.45) % 220;

        ctx.fillStyle = "#70482e";
        ctx.fillRect(x + 50, 360, 20, 110);

        ctx.fillStyle = "#27854b";

        ctx.beginPath();

        ctx.arc(
            x + 60,
            350,
            45,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }
}

// ======================================
// PLATAFORMAS
// ======================================

function drawPlatforms() {

    platforms.forEach(platform => {

        const x = platform.x - camera;

        if (x + platform.w < 0 || x > WIDTH) {
            return;
        }

        ctx.fillStyle = "#86502c";

        ctx.fillRect(
            x,
            platform.y,
            platform.w,
            platform.h
        );

        ctx.fillStyle = "#48a34d";

        ctx.fillRect(
            x,
            platform.y,
            platform.w,
            12
        );

        ctx.fillStyle = "#367e3c";

        for (let i = 0; i < platform.w; i += 35) {

            ctx.fillRect(
                x + i,
                platform.y + 15,
                20,
                5
            );
        }
    });
}

// ======================================
// DESENHAR BANANAS
// ======================================

function drawBananas() {

    bananas.forEach(banana => {

        if (banana.collected) return;

        const x = banana.x - camera;

        if (x < -30 || x > WIDTH + 30) return;

        ctx.font = "30px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "🍌",
            x,
            banana.y + 10
        );
    });
}

// ======================================
// DESENHAR QUATI REAL
// ======================================

function drawQuati() {

    const x = player.x - camera;
    const y = player.y;

    ctx.save();

    // Efeito de piscar ao receber dano

    if (
        invulnerable > 0 &&
        Math.floor(invulnerable / 8) % 2 === 0
    ) {
        ctx.globalAlpha = 0.35;
    }

    // Inverter imagem conforme direção

    if (player.facing === -1) {

        ctx.translate(
            x + player.width,
            y
        );

        ctx.scale(-1, 1);

        if (quatiImage.complete && quatiImage.naturalWidth > 0) {

            ctx.drawImage(
                quatiImage,
                0,
                0,
                player.width,
                player.height
            );
        }

    } else {

        if (quatiImage.complete && quatiImage.naturalWidth > 0) {

            ctx.drawImage(
                quatiImage,
                x,
                y,
                player.width,
                player.height
            );
        }
    }

    ctx.restore();
}

// ======================================
// DESENHAR CACHORROS
// ======================================



function drawEnemies() {
    enemies.forEach(dog => {
        const x = dog.x - camera;

        if (x + dog.width < 0 || x > WIDTH) {
            return;
        }

        ctx.save();

        // Cachorro andando para a esquerda: imagem invertida
        if (dog.direction === -1) {
            ctx.translate(x + dog.width, dog.y);
            ctx.scale(-1, 1);
        } else {
            ctx.translate(x, dog.y);
        }

        if (dogImage.complete && dogImage.naturalWidth > 0) {
            ctx.drawImage(
                dogImage,
                0,
                0,
                dog.width,
                dog.height
            );
        }

        ctx.restore();
    });
}




// ======================================
// MOVIMENTAÇÃO DO JOGADOR
// ======================================

function updatePlayer() {

    // Movimento horizontal

    if (keys.left) {

        player.vx = -player.speed;
        player.facing = -1;

    } else if (keys.right) {

        player.vx = player.speed;
        player.facing = 1;

    } else {

        player.vx *= 0.75;
    }

    // Pulo

    if (keys.jump && player.grounded) {

        player.vy = player.jumpForce;
        player.grounded = false;
    }

    // Gravidade

    player.vy += 0.55;

    if (player.vy > 14) {
        player.vy = 14;
    }

    // Movimento horizontal

    player.x += player.vx;

    player.x = Math.max(
        0,
        Math.min(
            WORLD_WIDTH - player.width,
            player.x
        )
    );

    // Colisão horizontal

    platforms.forEach(platform => {

        if (
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.w &&
            player.y + player.height > platform.y &&
            player.y < platform.y + platform.h
        ) {

            if (player.vx > 0) {

                player.x = platform.x - player.width;

            } else if (player.vx < 0) {

                player.x = platform.x + platform.w;
            }

            player.vx = 0;
        }
    });

    const previousBottom = player.y + player.height;

    // Movimento vertical

    player.y += player.vy;

    player.grounded = false;

    // Colisão vertical

    platforms.forEach(platform => {

        const horizontalCollision =
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.w;

        if (!horizontalCollision) return;

        const currentBottom =
            player.y + player.height;

        // Pousar na plataforma

        if (
            player.vy >= 0 &&
            previousBottom <= platform.y &&
            currentBottom >= platform.y
        ) {

            player.y = platform.y - player.height;

            player.vy = 0;
            player.grounded = true;
        }

        // Bater a cabeça

        else if (
            player.vy < 0 &&
            player.y < platform.y + platform.h &&
            player.y + player.height > platform.y + platform.h
        ) {

            player.y = platform.y + platform.h;
            player.vy = 0;
        }
    });

    // Caiu no buraco

    

    // Caiu no buraco: perde uma vida
    if (player.y > HEIGHT + 100) {

        lives--;
        updateLives();

        player.x = Math.max(0, player.x - 150);
        player.y = 300;

        player.vx = 0;
        player.vy = 0;

        if (lives <= 0) {
            lives = 0;
            updateLives();

            running = false;
            gameOver = true;

            messageTitle.textContent = "GAME OVER! 💔";
            messageText.textContent =
                "O quati caiu no buraco e perdeu todas as vidas!";

            startButton.textContent = "TENTAR NOVAMENTE";
            message.style.display = "flex";
        }
    }

    // CÂMERA: precisa ficar fora do if acima
    camera = player.x - WIDTH / 2 + player.width / 2;

    camera = Math.max(
        0,
        Math.min(WORLD_WIDTH - WIDTH, camera)
    );

    
}

// ======================================
// MOVIMENTAÇÃO DOS CACHORROS
// ======================================

function updateEnemies() {

    enemies.forEach(dog => {

        // Movimentação

        dog.x += dog.speed * dog.direction;

        // Limite esquerdo

        if (dog.x <= dog.minX) {
            dog.direction = 1;
        }

        // Limite direito

        if (dog.x + dog.width >= dog.maxX) {
            dog.direction = -1;
        }

        // Colisão com o quati

        const collision =

            player.x + player.width > dog.x + 8 &&

            player.x < dog.x + dog.width - 8 &&

            player.y + player.height > dog.y + 8 &&

            player.y < dog.y + dog.height;

        if (collision && invulnerable <= 0) {

            lives--;

            invulnerable = 100;

            // Empurra o quati para trás

            player.x = Math.max(
                0,
                player.x - 100
            );

            player.y = 300;

            player.vx = 0;
            player.vy = -4;

            updateLives();

            // Game Over

            if (lives <= 0) {

                lives = 0;

                updateLives();

                running = false;
                gameOver = true;

                messageTitle.textContent = "GAME OVER! 🐕";

                messageText.textContent =
                    "Os cachorros pegaram o quati! Tente novamente.";

                startButton.textContent = "TENTAR NOVAMENTE";

                message.style.display = "flex";
            }
        }
    });

    // Contagem da invulnerabilidade

    if (invulnerable > 0) {
        invulnerable--;
    }
}

// ======================================
// COLETAR BANANAS
// ======================================

function collectBananas() {

    bananas.forEach(banana => {

        if (banana.collected) return;

        const dx =
            player.x + player.width / 2 - banana.x;

        const dy =
            player.y + player.height / 2 - banana.y;

        const distance = Math.sqrt(
            dx * dx + dy * dy
        );

        if (distance < 38) {

            banana.collected = true;

            bananasCollected++;

            bananaCount.textContent =
                bananasCollected;
        }
    });
}

// ======================================
// CHEGADA
// ======================================

function drawGoal() {

    const x = 2510 - camera;

    ctx.fillStyle = "#70452c";

    ctx.fillRect(
        x,
        365,
        12,
        105
    );

    ctx.fillStyle = "#ffca3a";

    ctx.beginPath();

    ctx.moveTo(x + 12, 365);
    ctx.lineTo(x + 90, 385);
    ctx.lineTo(x + 12, 405);

    ctx.fill();

    ctx.font = "24px Arial";

    ctx.fillText(
        "🏁",
        x + 5,
        350
    );
}

// ======================================
// VERIFICAR VITÓRIA
// ======================================

function checkWin() {

    if (player.x > 2500 && bananasCollected >= 10) {

        running = false;
        won = true;

        messageTitle.textContent =
            "VOCÊ CONSEGUIU! 🎉";

        messageText.textContent =
            "O quati encontrou todas as bananas! Você é uma lenda!";

        startButton.textContent =
            "JOGAR NOVAMENTE";

        message.style.display = "flex";
    }

    else if (player.x > 2500 && bananasCollected < 10) {

        player.x = 2450;

        messageTitle.textContent =
            "Calma aí! 🍌";

        messageText.textContent =
            "Você ainda precisa encontrar todas as 10 bananas!";

        startButton.textContent =
            "CONTINUAR";

        running = false;

        message.style.display = "flex";
    }
}

// ======================================
// LOOP PRINCIPAL
// ======================================

function gameLoop() {

    ctx.clearRect(
        0,
        0,
        WIDTH,
        HEIGHT
    );

    drawBackground();
    drawPlatforms();
    drawBananas();
    drawGoal();

    if (running) {

        updatePlayer();
        updateEnemies();

        if (running) {

            collectBananas();
            checkWin();
        }
    }

    drawEnemies();
    drawQuati();

    requestAnimationFrame(gameLoop);
}

// ======================================
// CONTROLES DO TECLADO
// ======================================

document.addEventListener("keydown", event => {

    if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(event.key)
    ) {
        event.preventDefault();
    }

    if (
        event.key === "ArrowLeft" ||
        event.key.toLowerCase() === "a"
    ) {
        keys.left = true;
    }

    if (
        event.key === "ArrowRight" ||
        event.key.toLowerCase() === "d"
    ) {
        keys.right = true;
    }

    if (
        event.key === " " ||
        event.key === "ArrowUp" ||
        event.key.toLowerCase() === "w"
    ) {
        keys.jump = true;
    }
});

document.addEventListener("keyup", event => {

    if (
        event.key === "ArrowLeft" ||
        event.key.toLowerCase() === "a"
    ) {
        keys.left = false;
    }

    if (
        event.key === "ArrowRight" ||
        event.key.toLowerCase() === "d"
    ) {
        keys.right = false;
    }

    if (
        event.key === " " ||
        event.key === "ArrowUp" ||
        event.key.toLowerCase() === "w"
    ) {
        keys.jump = false;
    }
});

// ======================================
// CONTROLES PARA CELULAR
// ======================================

function mobileControl(buttonId, key) {

    const button = document.getElementById(buttonId);

    if (!button) return;

    button.addEventListener("pointerdown", event => {

        event.preventDefault();

        keys[key] = true;

        button.setPointerCapture(event.pointerId);
    });

    button.addEventListener("pointerup", () => {
        keys[key] = false;
    });

    button.addEventListener("pointercancel", () => {
        keys[key] = false;
    });

    button.addEventListener("lostpointercapture", () => {
        keys[key] = false;
    });
}

mobileControl("left-button", "left");
mobileControl("right-button", "right");
mobileControl("jump-button", "jump");

// ======================================
// BOTÃO JOGAR
// ======================================

startButton.addEventListener("click", () => {

    if (!hasStarted || gameOver || won) {

        resetGame();

    } else {

        running = true;

        message.style.display = "none";
    }
});

// ======================================
// BOTÃO REINICIAR
// ======================================

document.getElementById("restart-button").addEventListener("click", () => {

    resetGame();
});

// ======================================
// PREPARAR JOGO
// ======================================

bananas = bananaPositions.map(position => ({
    x: position[0],
    y: position[1],
    collected: false
}));

createEnemies();

updateLives();

gameLoop();
