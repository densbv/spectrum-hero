const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d'); // наша «кисточка»
    let heroX = 380;
    let heroY = 500;
    const speed = 10;

function draw() {
    // 1. Закрашиваем весь экран космоса чёрным цветом
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Берём зелёную краску и рисуем героя (40x40 пикселей)
    ctx.fillStyle = '#00ff88';
    ctx.fillRect(heroX, heroY, 40, 40);
}

draw();

window.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft' && heroX >= 10) {
        heroX -= speed;
    }
    if (event.key === 'ArrowRight' && heroX < 760) {
        heroX += speed;
    }
    if (event.key === 'ArrowUp' && heroY >= 10) {
        heroY -= speed;
    }
    if (event.key === 'ArrowDown' && heroY < 560) {
        heroY += speed;
    }
    draw(); // Перерисовываем экран с новыми координатами!
});