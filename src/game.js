const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d'); // наша «кисточка»

const hero = new Hero();


resizeCanvas();
startHeroCoordinates();
setTimeout(resizeCanvas, 200);

//Initial stars
const stars = [];
for (let i = 0; i < 50; i++) {
    const star = {};
    star.x = Math.random() * canvas.width;
    star.y = Math.random() * canvas.height;
    star.size = Math.random() * 1 + 1.5;
    star.speed = Math.random() * 2 + 0.5;
    stars.push(star);
}

//Setup
let flowSpeed = 2;
let isPaused = false;
let score = 0;
let lives = 3;
let invulnerableTimer = 0;
let isGameOver = false;
let meteors = [];
let crystals = [];
let spawnTimer = 0;
let nextSpawn = 90;
let bullets = [];
const keys = {};
let isTouching = false;
let targetX = hero.x;
let targetY = hero.y;
const laserImg = new Image();
laserImg.src = 'assets/icons/laserGreen14.png';
const armorImg = new Image();
armorImg.src = 'assets/icons/armor_icon.png';

let enemy = null;
let enemySpawnTimer = 0;
let enemyNextSpawn = 120;
let bulletsEnemy = [];


//Events
canvas.addEventListener('touchstart', function (event) {
    event.preventDefault();
    isTouching = true;
    targetX = event.touches[0].clientX - hero.size.w / 2;
    targetY = event.touches[0].clientY - hero.size.h - 30;
    if (isTouching && isGameOver) {
        restartGame();
    }
    if (isTouching && !isPaused && !isGameOver) {
        if (hero.laserEnergy >= 5) {
            const bullet = new Bullet(hero.x + hero.size.w / 2 - 2, hero.y);
            bullets.push(bullet);
            hero.laserEnergy -= 5;
        }
    }
}, { passive: false });
canvas.addEventListener('touchend', function (event) {
    isTouching = false;
});
canvas.addEventListener('touchmove', function (event) {
    event.preventDefault();
    flowSpeed = 2;
    targetX = event.touches[0].clientX - hero.size.w / 2;
    targetY = event.touches[0].clientY - hero.size.h - 30;
    if (targetX < 0) targetX = 0;
    if (targetX > canvas.width - hero.size.w) targetX = canvas.width - hero.size.w;
    if (targetY < 0) targetY = 0;
    if (targetY > canvas.height - hero.size.h) targetY = canvas.height - hero.size.h;
}, { passive: false });


window.addEventListener('keydown', function (event) {
    keys[event.key] = true;
    if (event.code === 'KeyP' || event.code === 'Escape') {
        isPaused = !isPaused;
    }
    if (isGameOver && event.code === 'KeyR') {
        restartGame();
    }
    if (event.code === 'Space' && !isPaused && !isGameOver) {
        if (hero.laserEnergy >= 5) {
            const bullet = new Bullet(hero.x + hero.size.w / 2 - 2, hero.y);
            bullets.push(bullet);
            hero.laserEnergy -= 5;
        }
    }
    if (event.code === 'Digit1') flowSpeed = 2; //(крейсерский ход)
    if (event.code === 'Digit2') flowSpeed = 4; //(ускоренный)
    if (event.code === 'Digit3') flowSpeed = 6; //( форсаж!)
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
    if (hero.x > canvas.width - hero.size.w) hero.x = canvas.width - hero.size.w;
    if (hero.y > canvas.height - hero.size.h) hero.y = canvas.height - hero.size.h - 60;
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

    // Draw Crystals
    crystals.forEach(crystal => {
        crystal.draw(ctx);
    });

    // Draw Meteors
    meteors.forEach(meteor => {
        meteor.draw(ctx);
    });


    // Draw Hero
    hero.draw(ctx, invulnerableTimer);

    if (enemy) {
        enemy.draw(ctx);
        bulletsEnemy.forEach(bulletEnemy => {
            bulletEnemy.draw(ctx);
        });

    }


    // Draw Bullets
    bullets.forEach(bullet => {
        bullet.draw(ctx);
    });

    if (isPaused) {
        ctx.fillStyle = 'white';
        ctx.font = '32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    }

    const formattedScore = String(score).padStart(6, '0');
    ctx.fillStyle = '#fff';
    ctx.font = '24px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(formattedScore, canvas.width - 30, 45);

    ctx.fillStyle = '#ff4466';
    ctx.font = '24px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('♥ '.repeat(lives), 30, 45);

    ctx.fillStyle = '#00ff88';
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.drawImage(laserImg, 30, 55, 14, 14);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(50, 56, 100, 10);
    ctx.fillStyle = '#00ff88';
    ctx.fillRect(50, 56, hero.laserEnergy, 10);

    ctx.fillStyle = '#00d4ff';
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.drawImage(armorImg, 30, 75, 14, 14);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(50, 76, 100, 10);
    ctx.fillStyle = '#00d4ff';
    ctx.fillRect(50, 76, hero.armorEnergy, 10);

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
    hero.update(keys, isTouching, targetX, targetY, canvas);
    stars.forEach(star => {
        star.y += star.speed * flowSpeed;;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });

    meteors.forEach(meteor => {
        meteor.update(flowSpeed);
        if (!meteor.destroyed && enemy) {
            if (isCollidingShip(enemy, meteor)) {
                meteor.destroyed = true;
            }
        }
        if (!meteor.destroyed && invulnerableTimer === 0) {
            if (isCollidingShip(hero, meteor)) {
                if (hero.armorEnergy >= 40) {
                    hero.armorEnergy -= 40;
                    invulnerableTimer = 60;
                    meteor.destroyed = true;
                } else {
                    lives--;
                    meteor.destroyed = true;
                    invulnerableTimer = 120;
                }
            }
        }
    });

    crystals.forEach(crystal => {
        crystal.update(flowSpeed);
        if (!crystal.destroyed) {
            if (isCollidingShip(hero, crystal)) {
                hero.laserEnergy = Math.min(100, hero.laserEnergy + 20);
                crystal.destroyed = true;
            }
        }
    });

    spawnTimer += flowSpeed;
    if (spawnTimer >= nextSpawn) {
        const meteor = new Meteor(canvas, enemy);
        meteors.push(meteor);
        if (meteor.type === "big" && Math.random() < 0.3) {
            crystals.push(new Crystal(meteor.x + meteor.size.w / 2 - 12,
                meteor.y + meteor.size.h / 2 - 24, meteor.speed));
        }
        spawnTimer = 0;
        nextSpawn = Math.floor(Math.random() * 120) + 120;
    }
    if (enemy === null) enemySpawnTimer++;
    if (enemySpawnTimer >= enemyNextSpawn) {
        enemy = new Enemy();
        enemy.x = canvas.width / 2 - enemy.size.w / 2;
        enemy.y = -100;
        enemy.destroyed = false;
        enemySpawnTimer = 0;
        enemyNextSpawn = Math.floor(Math.random() * 240) + 240;
    }
    if (enemy) {
        enemy.update(canvas);
        enemy.shootCooldown++;
        if (enemy.shootCooldown >= 60) {
            const bulletEnemy = new Bullet(enemy.x + enemy.size.w / 2 - 2, enemy.y + enemy.size.h / 2 + 30);
            bulletEnemy.directionY = -1;
            bulletEnemy.speed = 10;
            bulletsEnemy.push(bulletEnemy);
            enemy.shootCooldown = 0;
        }

    }
    bulletsEnemy.forEach(bulletEnemy => {
        bulletEnemy.update();
        meteors.forEach(meteor => {
            if (isCollidingBullet(bulletEnemy, meteor)) {
                bulletEnemy.y = canvas.height + 100; // буллет хит, удаление пули
                meteor.destroyed = true;
            }
        });
        if (isCollidingBullet(bulletEnemy, hero) && invulnerableTimer === 0) {
            bulletEnemy.y = canvas.height + 100; // буллет хит, удаление пули
            if (hero.armorEnergy >= 40) {
                hero.armorEnergy -= 40;
                invulnerableTimer = 60;
            } else {
                lives--;
                invulnerableTimer = 120;
            }
        }
    });
    bulletsEnemy = bulletsEnemy.filter(b => b.y < canvas.height);
    bullets.forEach(bullet => {
        bullet.update();
        meteors.forEach(meteor => {
            if (isCollidingBullet(bullet, meteor)) {
                bullet.y = -100; // буллет хит, удаление пули
                meteor.destroyed = true;
                score += 10;
            }
        });
        if (enemy && isCollidingBullet(bullet, enemy)) {
            bullet.y = -100; // буллет хит, удаление пули
            enemy.life -= 10;
            enemy.hitTimer = 6;
            if (enemy.life <= 0) {
                score += 100;
                enemy = null;
                enemySpawnTimer = 0;
            }
        }
    });
    bullets = bullets.filter(b => b.y + b.height > 0);
    meteors = meteors.filter(m => m.y < canvas.height && !m.destroyed);
    crystals = crystals.filter(c => c.y < canvas.height && !c.destroyed);

    if (invulnerableTimer > 0) invulnerableTimer--;
    if (lives <= 0) { isGameOver = true; }
}

function restartGame() {
    startHeroCoordinates();
    flowSpeed = 2;
    isPaused = false;
    score = 0;
    lives = 3;
    invulnerableTimer = 0;
    isGameOver = false;
    meteors = [];
    crystals = [];
    spawnTimer = 0;
    bullets = [];
    targetX = hero.x;
    targetY = hero.y;
    hero.laserEnergy = 100;
    hero.armorEnergy = 100;
    enemy = null;
    enemySpawnTimer = 0;
    bulletsEnemy = [];
}

function startHeroCoordinates() {
    hero.x = canvas.width / 2 - hero.size.w / 2;
    hero.y = canvas.height - hero.size.h - 80;
}

function isCollidingBullet(bullet, object) {
    return bullet.x < object.x + object.size.w
        && bullet.x + bullet.width > object.x
        && bullet.y < object.y + object.size.h
        && bullet.y + bullet.height > object.y ? true : false;
}

function isCollidingShip(ship, object) {
    return ship.x + 6 < object.x + object.size.w
        && ship.x + 6 + ship.size.w - 12 > object.x
        && ship.y < object.y + object.size.h
        && ship.y + ship.size.h - 12 > object.y ? true : false;
}