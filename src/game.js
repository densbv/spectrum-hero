const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d'); // наша «кисточка»

const shipImg = new Image();
shipImg.src = 'assets/ships/ship_4.png';
const speed = 2;
const heroSize = 48;
let heroX = 0;
let heroY = 0;
const stars = [];
//const starCount = Math.floor(Math.random() * 81) + 70;
let flowSpeed = 1;

let isPaused = false;
let score = 0;
let lives = 3;
let invulnerableTimer = 0;
let isGameOver = false;

resizeCanvas();
heroX = canvas.width / 2 - heroSize / 2;
heroY = canvas.height - heroSize - 80;
setTimeout(resizeCanvas, 200);

for (let i = 0; i < 50; i++) {
    const star = {};
    star.x = Math.random() * canvas.width;
    star.y = Math.random() * canvas.height;
    star.size = Math.random() * 1 + 1.5;
    star.speed = Math.random() * 2 + 0.5;
    stars.push(star);
}

let meteors = [];
const meteorTemplates = [
    { type: 'big', img: 'assets/meteors/meteorGrey_big1.png', width: 101, height: 84 },
    { type: 'big', img: 'assets/meteors/meteorGrey_big2.png', width: 120, height: 98 },
    { type: 'big', img: 'assets/meteors/meteorGrey_big3.png', width: 89, height: 82 },
    { type: 'big', img: 'assets/meteors/meteorGrey_big4.png', width: 98, height: 96 },
    { type: 'med', img: 'assets/meteors/meteorGrey_med1.png', width: 43, height: 43 },
    { type: 'med', img: 'assets/meteors/meteorGrey_med2.png', width: 45, height: 40 },
];
let spawnTimer = 0;
let nextSpawn = 90;

let bullets = [];

const keys = {};
let isTouching = false;
let shootCooldown = 0;
let targetX = heroX;
let targetY = heroY;
canvas.addEventListener('touchstart', function (event) {
    event.preventDefault();
    isTouching = true;
    flowSpeed = 2;
    targetX = event.touches[0].clientX - heroSize / 2;
    targetY = event.touches[0].clientY - heroSize - 30;
    if (isTouching && isGameOver) {
        lives = 3;
        score = 0;
        meteors = [];
        bullets = [];
        invulnerableTimer = 0;
        spawnTimer = 0;
        heroX = canvas.width / 2;
        heroY = canvas.height - heroSize - 60;
        targetX = heroX;
        targetY = heroY;
        isGameOver = false;
        flowSpeed = 2;
    }
}, { passive: false });
canvas.addEventListener('touchend', function (event) {
    isTouching = false;
});
canvas.addEventListener('touchmove', function (event) {
    event.preventDefault();
    flowSpeed = 2;
    targetX = event.touches[0].clientX - heroSize / 2;
    targetY = event.touches[0].clientY - heroSize - 30;
    if (targetX < 0) targetX = 0;
    if (targetX > canvas.width - heroSize) targetX = canvas.width - heroSize;
    if (targetY < 0) targetY = 0;
    if (targetY > canvas.height - heroSize) targetY = canvas.height - heroSize;
}, { passive: false });


window.addEventListener('keydown', function (event) {
    keys[event.key] = true;
    if (event.code === 'KeyP' || event.code === 'Escape') {
        isPaused = !isPaused;
    }
    if (isGameOver && event.code === 'KeyR') {
        lives = 3;
        score = 0;
        meteors = [];
        bullets = [];
        invulnerableTimer = 0;
        spawnTimer = 0;
        heroX = canvas.width / 2;
        heroY = canvas.height - heroSize - 60;
        isGameOver = false;
        flowSpeed = 1;
    }
    if (event.code === 'Space' && !isPaused && !isGameOver) {
        const bullet = {
            width: 4,
            height: 16,
            x: heroX + heroSize / 2 - 2,
            y: heroY,
            speed: 8
        };
        bullets.push(bullet);
    }
    if (event.code === 'Digit1') flowSpeed = 1; //(крейсерский ход)
    if (event.code === 'Digit2') flowSpeed = 2; //(ускоренный)
    if (event.code === 'Digit3') flowSpeed = 3.5; //(гиперпрыжок / форсаж!)
});

window.addEventListener('keyup', function (event) {
    keys[event.key] = false;
});

window.addEventListener('resize', function (event) {
    resizeCanvas();
});

function resizeCanvas() {
    canvas.width = document.documentElement.clientWidth;
    canvas.height = document.documentElement.clientHeight;
    ctx.imageSmoothingEnabled = false;
    if (heroX > canvas.width - heroSize) heroX = canvas.width - heroSize;
    if (heroY > canvas.height - heroSize) heroY = canvas.height - heroSize - 60;
}

let lastTime = 0;
const frameInterval = 1000 / 60;

function gameLoop(timestamp) {
    requestAnimationFrame(gameLoop);
    const deltaTime = timestamp - lastTime;
    if (deltaTime >= frameInterval) {
        lastTime = timestamp - (deltaTime % frameInterval);
        if (!isPaused && !isGameOver) update(); // 1. Посчитали новые координаты
        draw();   // 2. Нарисовали квадрат на новом месте
    }
}

requestAnimationFrame(gameLoop); // Запустили моторчик один раз при старте!

function draw() {
    // 1. Закрашиваем весь экран космоса чёрным цветом
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Рисуем звезды
    ctx.fillStyle = '#667788';
    ctx.shadowBlur = 0;
    ctx.shadowColor = '#ffffff';
    stars.forEach(star => {
        ctx.fillRect(star.x, star.y, star.size, star.size);
    });
    ctx.shadowBlur = 0;

    meteors.forEach(meteor => {
        ctx.drawImage(meteor.img, meteor.x, meteor.y, meteor.size.w, meteor.size.h);
    });

    // 3. Берём зелёную краску и рисуем героя (40x40 пикселей)
    ctx.fillStyle = '#00ff88';
    //ctx.fillRect(heroX, heroY, heroSize, heroSize);
    //ctx.drawImage(shipImg, heroX, heroY, heroSize, heroSize);
    if (invulnerableTimer > 0 && Math.floor(invulnerableTimer / 15) % 2 !== 0) {
        ctx.globalAlpha = 0.3;
    }
    ctx.drawImage(shipImg, heroX, heroY, heroSize, heroSize);
    ctx.globalAlpha = 1;

    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00ff88';
    ctx.fillStyle = '#00ff88';
    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height)
    });
    ctx.shadowBlur = 0;

    if (isPaused) {
        ctx.fillStyle = 'white';
        ctx.font = '32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    }

    const formattedScore = String(score).padStart(6, '0');
    ctx.fillStyle = '#00ff88';
    ctx.font = '24px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(formattedScore, canvas.width - 30, 45);

    ctx.fillStyle = '#ff4466';
    ctx.font = '24px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('♥ '.repeat(lives), 30, 45);

    if (isGameOver === true) {
        ctx.fillStyle = '#ff4466';
        ctx.font = '32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);

        ctx.fillStyle = '#ffffff';
        ctx.font = '24px monospace';
        ctx.fillText('Нажмите R для перезапуска', canvas.width / 2, canvas.height / 2 + 30);
    }
}

function update() {
    if (keys['ArrowLeft']) {
        heroX -= speed;
        if (heroX < 0) {
            heroX = 0;
        }
    };
    if (keys['ArrowRight']) {
        heroX += speed;
        if (heroX > canvas.width - heroSize) {
            heroX = canvas.width - heroSize;
        }
    }
    if (keys['ArrowUp']) {
        heroY -= speed;
        if (heroY < 0) {
            heroY = 0;
        }
    }
    if (keys['ArrowDown']) {
        heroY += speed;
        if (heroY > canvas.height - heroSize) {
            heroY = canvas.height - heroSize;
        }
    }
    stars.forEach(star => {
        star.y += star.speed * flowSpeed;;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });
    if (isTouching) {
        shootCooldown++;
        if (targetX != heroX) {
            heroX += (targetX - heroX) * 0.05;
        }
        if (targetY != heroY) {
            heroY += (targetY - heroY) * 0.05;
        }
    }
    if (isTouching && !isPaused && !isGameOver && shootCooldown >= 15) {
        const bullet = {
            width: 4,
            height: 16,
            x: heroX + heroSize / 2 - 2,
            y: heroY,
            speed: 8
        };
        bullets.push(bullet);
        shootCooldown = 0;
    }
    meteors.forEach(meteor => {
        meteor.y += meteor.speed * flowSpeed;
        if (!meteor.destroyed && invulnerableTimer === 0) {
            if (heroX + 6 < meteor.x + meteor.size.w
                && heroX + 6 + heroSize - 12 > meteor.x
                && heroY < meteor.y + meteor.size.h
                && heroY + heroSize - 12 > meteor.y) {
                lives--;
                meteor.destroyed = true;
                invulnerableTimer = 120;
            }
        }
    });

    spawnTimer += flowSpeed;
    if (spawnTimer >= nextSpawn) {
        const meteor = {};
        resetMeteor(meteor);
        meteors.push(meteor);
        spawnTimer = 0;
        nextSpawn = Math.floor(Math.random() * 120) + 120;
    }
    bullets.forEach(bullet => {
        bullet.y -= bullet.speed;
        meteors.forEach(meteor => {
            if (bullet.x < meteor.x + meteor.size.w
                && bullet.x + bullet.width > meteor.x
                && bullet.y < meteor.y + meteor.size.h
                && bullet.y + bullet.height > meteor.y) {
                bullet.y = -100; // буллет хит, удаление пули
                meteor.destroyed = true;
                score += 10;
            }
        });
    });
    bullets = bullets.filter(b => b.y + b.height > 0);
    meteors = meteors.filter(m => m.y < canvas.height && !m.destroyed);

    if (invulnerableTimer > 0) invulnerableTimer--;
    if (lives <= 0) { isGameOver = true; }
}

function resetMeteor(meteor) {
    const randomIndex = Math.floor(Math.random() * meteorTemplates.length);
    const template = meteorTemplates[randomIndex];

    const img = new Image();
    img.src = template.img;

    meteor.img = img;
    meteor.size = { w: template.width, h: template.height };
    meteor.speed = template.type === "med" ? 2 : 1.5;
    meteor.x = Math.random() * (canvas.width - template.width);
    meteor.y = -template.height; // Появляется плавно из-за верхнего края!
}