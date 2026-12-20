(() => {
    const canvas = document.getElementById('gameCanvas'); //Game field
    const ctx = canvas.getContext('2d'); //our “paintbrush”

    const hero = new Hero(); //Create Hero

    resizeCanvas(); //adjusting the game board
    hero.startCoordinates(canvas); //set the hero's starting coordinates
    setTimeout(resizeCanvas, 200);

    //Сreating a starry sky background
    const starfield = new Starfield(canvas);
    //Creating HUD
    const hud = new Hud();

    //Creating new Game and Setup
    let game = new Game(hero);

    //Events
    canvas.addEventListener('touchstart', function (event) {
        event.preventDefault();
        game.isTouching = true;
        game.targetX = event.touches[0].clientX - hero.size.w / 2;
        game.targetY = event.touches[0].clientY - hero.size.h - 30;
        if (game.isTouching && game.isGameOver) {
            game.reset(hero, canvas);
        }
    }, { passive: false });
    canvas.addEventListener('touchend', function () {
        game.isTouching = false;
    });
    canvas.addEventListener('touchmove', function (event) {
        event.preventDefault();
        game.targetX = event.touches[0].clientX - hero.size.w / 2;
        game.targetY = event.touches[0].clientY - hero.size.h - 30;
        if (game.targetX < 0) game.targetX = 0;
        if (game.targetX > canvas.width - hero.size.w) game.targetX = canvas.width - hero.size.w;
        if (game.targetY < 0) game.targetY = 0;
        if (game.targetY > canvas.height - hero.size.h) game.targetY = canvas.height - hero.size.h;
    }, { passive: false });


    window.addEventListener('keydown', function (event) {
        game.keys[event.key] = true;
        if (event.code === 'KeyP' || event.code === 'Escape') {
            game.isPaused = !game.isPaused;
        }
        if (game.isGameOver && event.code === 'KeyR') {
            game.reset(hero, canvas);
        }
        if (event.code === 'Space' && !game.isPaused && !game.isGameOver) {
            if (hero.laserEnergy >= 5) {
                const bullet = new Bullet(hero.x + hero.size.w / 2 - 2, hero.y);
                game.bullets.push(bullet);
                hero.laserEnergy -= 5;
            }
        }
        if (event.code === 'Digit1') game.flowSpeed = 2; //(cruising speed)
        if (event.code === 'Digit2') game.flowSpeed = 4; //(accelerated)
        if (event.code === 'Digit3') game.flowSpeed = 6; //(full throttle!)
    });

    window.addEventListener('keyup', function (event) {
        game.keys[event.key] = false;
    });

    window.addEventListener('resize', function () {
        resizeCanvas();
    });

    //Adjusting the game board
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
            if (!game.isPaused && !game.isGameOver) update(); // 1. Calculated the new coordinates
            draw();   // 2. Drawing
        }
    }

    requestAnimationFrame(gameLoop); //We ran the motor once at startup!

    function draw() {
        // 1. Drawing a starry background
        starfield.draw(ctx, canvas);

        // 2. Draw Crystals
        game.crystals.forEach(crystal => {
            crystal.draw(ctx);
        });

        // 3. Draw Meteors
        game.meteors.forEach(meteor => {
            meteor.draw(ctx);
        });

        // 4. Draw Hero
        hero.draw(ctx);

        // 5. Drawing the enemy
        if (game.enemy) {
            game.enemy.draw(ctx);
        }
        // 6. Draw the enemy's attacks
        game.bulletsEnemy.forEach(bulletEnemy => {
            bulletEnemy.draw(ctx);
        });

        // 7. Draw Hero Bullets
        game.bullets.forEach(bullet => {
            bullet.draw(ctx);
        });

        // 8. Draw system information 
        hud.draw(ctx, canvas, game.score, hero, game.isPaused, game.isGameOver);
    }

    // Function update objects 
    function update() {

        hero.update(game.keys, game.isTouching, game.targetX, game.targetY, canvas);//Updating the hero's state
        starfield.update(game.flowSpeed, canvas);//Updating the state of the starry sky
        hero.shootCooldown++;//Hero Shot counter

        //Conditions for auto-fire
        if (game.isTouching && !game.isPaused && !game.isGameOver && hero.shootCooldown >= 15) {
            if (hero.laserEnergy >= 5) {
                const bullet = new Bullet(hero.x + hero.size.w / 2 - 2, hero.y);
                game.bullets.push(bullet);
                hero.laserEnergy -= 5;
                hero.shootCooldown = 0;
            }
        }

        // Updating and verifying METEORS interactions 
        game.meteors.forEach(meteor => {
            meteor.update(game.flowSpeed);
            if (!meteor.destroyed && game.enemy) {
                if (isCollidingShip(game.enemy, meteor)) { //Collision detection Enemy
                    meteor.destroyed = true;
                }
            }
            if (!meteor.destroyed && hero.invulnerableTimer === 0) {
                if (isCollidingShip(hero, meteor)) { //Collision detection Hero
                    hero.damage();
                    meteor.destroyed = true;
                }
            }
        });

        //CRYSTALS 
        game.crystals.forEach(crystal => {
            crystal.update(game.flowSpeed);
            if (!crystal.destroyed) {
                if (isCollidingShip(hero, crystal)) { //Collision detection Hero
                    hero.laserEnergy = Math.min(100, hero.laserEnergy + 20);
                    crystal.destroyed = true;
                }
            }
        });

        //Spawn Meteors and Crystals 
        game.spawnTimer += game.flowSpeed;
        if (game.spawnTimer >= game.nextSpawn) {
            const meteor = new Meteor(canvas, game.enemy);// New Meteor
            game.meteors.push(meteor);
            if (meteor.type === "big" && Math.random() < 0.3) {
                game.crystals.push(new Crystal(meteor.x + meteor.size.w / 2 - 12, // New Crystal
                    meteor.y + meteor.size.h / 2 - 24, meteor.speed));
            }
            game.spawnTimer = 0;
            game.nextSpawn = Math.floor(Math.random() * 120) + 120;
        }

        // Spawn Enemy 
        if (game.enemy === null) game.enemySpawnTimer++;
        if (game.enemySpawnTimer >= game.enemyNextSpawn) {
            game.enemy = new Enemy();
            game.enemy.x = Math.random() * (canvas.width - game.enemy.size.w);
            game.enemy.y = -100;
            game.enemy.destroyed = false;
            game.enemySpawnTimer = 0;
            game.enemyNextSpawn = Math.floor(Math.random() * 240) + 240;
        }

        // Enemy Update 
        if (game.enemy) {
            game.enemy.update(canvas);
            game.enemy.shootCooldown++;
            if (game.enemy.shootCooldown >= 60) {
                const bulletEnemy = new Bullet(game.enemy.x + game.enemy.size.w / 2 - 2,
                    game.enemy.y + game.enemy.size.h / 2 + 30);
                bulletEnemy.directionY = -1;
                bulletEnemy.speed = 12;
                game.bulletsEnemy.push(bulletEnemy);
                game.enemy.shootCooldown = 0;
            }
            if (isCollidingShip(game.enemy, hero) && hero.invulnerableTimer === 0) {
                game.enemy.damage();
                if (game.enemy.life <= 0) {
                    game.score += 100;
                    game.enemy = null;
                    game.enemySpawnTimer = 0;
                }
                hero.damage();
            }
        }

        //Bullets Enemy Update
        game.bulletsEnemy.forEach(bulletEnemy => {
            bulletEnemy.update();
            game.meteors.forEach(meteor => {
                if (isCollidingBullet(bulletEnemy, meteor)) { //Collision detection BulletEnemy
                    bulletEnemy.y = canvas.height + 100; // bullet hit, deleting bullet
                    meteor.destroyed = true;
                }
            });
            if (isCollidingBullet(bulletEnemy, hero) && hero.invulnerableTimer === 0) { //Collision detection BulletEnemy
                bulletEnemy.y = canvas.height + 100; //bullet hit, deleting bullet
                hero.damage();
            }
        });
        game.bulletsEnemy = game.bulletsEnemy.filter(b => b.y < canvas.height); //clearing an array

        //Bullets Hero Update
        game.bullets.forEach(bullet => {
            bullet.update();
            game.meteors.forEach(meteor => {
                if (isCollidingBullet(bullet, meteor)) { //Collision detection Hero Bullet
                    bullet.y = -100; //bullet hit, deleting bullet
                    meteor.destroyed = true;
                    game.score += 10;
                }
            });
            if (game.enemy && isCollidingBullet(bullet, game.enemy)) { //Collision detection Hero Bullet
                bullet.y = -100; //bullet hit, deleting bullet
                game.enemy.damage();
                if (game.enemy.life <= 0) {
                    game.score += 100;
                    game.enemy = null;
                    game.enemySpawnTimer = 0;
                }
            }
        });
        game.bullets = game.bullets.filter(b => b.y + b.height > 0);//clearing an array
        game.meteors = game.meteors.filter(m => m.y < canvas.height && !m.destroyed);
        game.crystals = game.crystals.filter(c => c.y < canvas.height && !c.destroyed);

        if (hero.invulnerableTimer > 0) hero.invulnerableTimer--;
        if (hero.lives <= 0) { game.isGameOver = true; }
    }

    //Collision detection Bullet
    function isCollidingBullet(bullet, object) {
        return bullet.x < object.x + object.size.w
            && bullet.x + bullet.width > object.x
            && bullet.y < object.y + object.size.h
            && bullet.y + bullet.height > object.y ? true : false;
    }

    //Collision detection Ship
    function isCollidingShip(ship, object) {
        return ship.x + 6 < object.x + object.size.w
            && ship.x + 6 + ship.size.w - 12 > object.x
            && ship.y < object.y + object.size.h
            && ship.y + ship.size.h - 12 > object.y ? true : false;
    }
})();