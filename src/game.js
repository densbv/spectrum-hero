const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d'); // наша «кисточка»
resizeCanvas();
const speed = 10;
const heroSize = 40;
let heroX = canvas.width / 2;
let heroY = canvas.height - heroSize - 60

function draw() {
    // 1. Закрашиваем весь экран космоса чёрным цветом
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Берём зелёную краску и рисуем героя (40x40 пикселей)
    ctx.fillStyle = '#00ff88';
    ctx.fillRect(heroX, heroY, heroSize, heroSize);
}

draw();

window.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') {
        heroX -= speed;
        if (heroX < 0) {
            heroX = 0;
        }
    }
    if (event.key === 'ArrowRight') {
        heroX += speed;
        if (heroX > canvas.width - heroSize) {
            heroX = canvas.width - heroSize;
        }
    }
    if (event.key === 'ArrowUp') {
        heroY -= speed;
        if (heroY < 0) {
            heroY = 0;
        }
    }
    if (event.key === 'ArrowDown') {
        heroY += speed;
        if (heroY > canvas.height - heroSize) {
            heroY = canvas.height - heroSize;
        }
    }
    draw(); // Перерисовываем экран с новыми координатами!
});

window.addEventListener('resize', function (event) {
    resizeCanvas();
    draw(); // Перерисовываем экран с новыми координатами!
});

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}