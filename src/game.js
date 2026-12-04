const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d'); // наша «кисточка»

resizeCanvas();

const shipImg = new Image();
shipImg.src = 'assets/ship_4.png'
const speed = 2;
const heroSize = 48;
let heroX = canvas.width / 2;
let heroY = canvas.height - heroSize - 60;
const stars = [];
//const starCount = Math.floor(Math.random() * 81) + 70;

for (let i = 0; i < 70; i++) {
    const star = {};
    star.x = Math.random() * canvas.width;
    star.y = Math.random() * canvas.height;
    star.size = Math.random() * 1 + 1.5;
    star.speed = Math.random() * 2 + 0.5;
    stars.push(star);
}

let bullets = [];

const keys = {};

window.addEventListener('keydown', function (event) {
    keys[event.key] = true;
    if (event.code === 'Space'){
        const bullet = {
            width: 4,
            height: 16,
            x: heroX + heroSize / 2 - 2,
            y: heroY,
            speed: 8
        };
        bullets.push(bullet);
    }
});

window.addEventListener('keyup', function (event) {
    keys[event.key] = false;
});

window.addEventListener('resize', function (event) {
    resizeCanvas();
});

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.imageSmoothingEnabled = false;
}

function gameLoop() {
    update(); // 1. Посчитали новые координаты
    draw();   // 2. Нарисовали квадрат на новом месте
    requestAnimationFrame(gameLoop); // 3. Сказали браузеру: «Повтори это через 1/60 секунды»
}

gameLoop(); // Запустили моторчик один раз при старте!

function draw() {
    // 1. Закрашиваем весь экран космоса чёрным цветом
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Рисуем звезды
    ctx.fillStyle = 'white';
    ctx.shadowBlur = 8; 
    ctx.shadowColor = 'white';
    stars.forEach(star => {
        ctx.fillRect(star.x, star.y, star.size, star.size);
    });
    ctx.shadowBlur = 0;
    

    // 3. Берём зелёную краску и рисуем героя (40x40 пикселей)
    ctx.fillStyle = '#00ff88';
    //ctx.fillRect(heroX, heroY, heroSize, heroSize);
    ctx.drawImage(shipImg, heroX, heroY, heroSize, heroSize);

    ctx.shadowBlur = 10; 
    ctx.shadowColor = '#00ff88';
    ctx.fillStyle = '#00ff88';
    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height)
    });
    ctx.shadowBlur = 0;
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
        star.y += star.speed;
        if(star.y > canvas.height){
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });
    bullets.forEach(bullet => {
        bullet.y -= bullet.speed;
    });
    bullets = bullets.filter(b => b.y + b.height > 0);
}