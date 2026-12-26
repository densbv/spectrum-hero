class Game {

    //Setup
    currentState = '';
    states = ['start', 'intro', 'playing'];
    stage = 0;
    stagesConfig = [
        { flowSpeed: 2 },
        { flowSpeed: 3 },
        { flowSpeed: 4 }
    ];
    introTimer = 0;
    stageBannerTimer = 0;
    flowSpeed = 2;
    isPaused = false;
    score = 0;
    isGameOver = false;
    meteors = [];
    meteorDebrises = [];
    crystals = [];
    spawnTimer = 0;
    nextSpawn = 90;
    bullets = [];
    keys = {};
    isTouching = false;
    isTouchFire = false;
    targetX = 0;
    targetY = 0;
    isMobile = false;
    sound = null;
    enemy = null;
    enemySpawnTimer = 0;
    enemyNextSpawn = 120;
    bulletsEnemy = [];

    constructor(hero, sound) {
        this.targetX = hero.x;
        this.targetY = hero.y;
        this.currentState = this.states[0];
        this.sound = sound;
    }

    draw(ctx, canvas, starfield, hud, hero) {
        switch (this.currentState) {
            case "start":
                // 1. Drawing a starry background
                starfield.draw(ctx, canvas);

                ctx.beginPath();
                ctx.strokeStyle = '#00d4ff';
                ctx.lineWidth = 3;
                ctx.roundRect(canvas.width / 2 - 100, canvas.height / 2 - 64, 200, 64, 14);
                ctx.stroke();

                ctx.fillStyle = '#00d4ff';
                ctx.font = 'bold 36px monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('PLAY', canvas.width / 2, canvas.height / 2 - 30);
                ctx.textBaseline = 'alphabetic';

                ctx.fillStyle = '#ffffff';
                ctx.font = '18px monospace';
                ctx.fillText('Press Enter or touch to start', canvas.width / 2, canvas.height / 2 + 30);

                ctx.fillStyle = '#00ff88';
                ctx.font = 'bold 36px monospace';
                ctx.textAlign = 'center';
                ctx.fillText('Spectrum Hero', canvas.width / 2, canvas.height / 4);

                hero.draw(ctx);
                break;
            case "intro":
                // 1. Drawing a starry background
                starfield.draw(ctx, canvas);
                hero.draw(ctx);
                break;
            case "playing":
                // 1. Drawing a starry background
                starfield.draw(ctx, canvas);

                // 2. Draw Crystals
                this.crystals.forEach(crystal => {
                    crystal.draw(ctx);
                });

                // 3. Draw Meteors
                this.meteors.forEach(meteor => {
                    meteor.draw(ctx);
                });

                // 3-1. Draw MeteorsDebris
                this.meteorDebrises.forEach(meteorDebris => {
                    meteorDebris.draw(ctx);
                });

                // 4. Draw Hero
                hero.draw(ctx);

                // 5. Drawing the enemy
                if (this.enemy) {
                    this.enemy.draw(ctx);
                }
                // 6. Draw the enemy's attacks
                this.bulletsEnemy.forEach(bulletEnemy => {
                    bulletEnemy.draw(ctx);
                });

                // 7. Draw Hero Bullets
                this.bullets.forEach(bullet => {
                    bullet.draw(ctx);
                });

                // 8. HUD 
                hud.draw(ctx, canvas, this.score, hero, this.isPaused, this.isGameOver, this.isTouchFire);

                // STAGE
                if (this.stageBannerTimer > 0) {
                    ctx.fillStyle = 'white';
                    ctx.font = '32px monospace';
                    ctx.textAlign = 'center';
                    ctx.fillText(`Stage ${this.stage}`, canvas.width / 2, canvas.height / 2);
                }
                break;
        }

    }

    update(canvas, hero, starfield) {
        switch (this.currentState) {
            case "start":
                starfield.update(this.flowSpeed, canvas);//Updating the state of the starry sky    
                const targetY = canvas.height - canvas.height / 4;
                if (hero.y > targetY) {
                    hero.y -= hero.speed;
                    this.targetY = hero.y;
                }
                break;
            case "intro":
                const targetY1 = canvas.height / 2;
                const targetY2 = canvas.height - canvas.height / 4;
                if (this.introTimer > 0) {
                    this.introTimer--;
                    if (this.introTimer >= 258 && hero.y > targetY1) {
                        hero.y -= hero.speed;
                        this.targetY = hero.y;
                    } else if (this.introTimer <= 42 && hero.y < targetY2) {
                        hero.y += hero.speed;
                        this.targetY = hero.y;
                    }
                } else {
                    this.flowSpeed = 2;
                    this.currentState = this.states[2];
                    this.stage = 1;
                    this.stageBannerTimer = 120;
                }
                starfield.update(this.flowSpeed, canvas);//Updating the state of the starry sky 
                break;
            case "playing":
                if (this.stageBannerTimer > 0) this.stageBannerTimer--;
                hero.update(this.keys, this.isTouching, this.targetX, this.targetY, canvas, this.isMobile);//Updating the hero's state
                starfield.update(this.flowSpeed, canvas);//Updating the state of the starry sky

                hero.shootCooldown++;//Hero Shot counter

                //Conditions for auto-fire
                if ((this.keys[' '] || this.isTouchFire) && !this.isPaused && !this.isGameOver && hero.shootCooldown >= 15) {
                    if (hero.laserEnergy >= 5) {
                        const bullet = new Bullet(hero.x + hero.size.w / 2 - 2, hero.y);
                        this.bullets.push(bullet);
                        this.sound.playLaser();
                        hero.laserEnergy -= 5;
                        hero.shootCooldown = 0;
                    }
                }

                this.meteorDebrises.forEach(meteorDebris => {
                    meteorDebris.update();
                });

                // Updating and verifying METEORS interactions 
                this.meteors.forEach(meteor => {
                    meteor.update(this.flowSpeed);
                    if (!meteor.destroyed && this.enemy) {
                        if (this.isCollidingShip(this.enemy, meteor)) { //Collision detection Enemy
                            meteor.destroyed = true;
                            const meteorDebris = new MeteorDebris(meteor);
                            this.meteorDebrises.push(meteorDebris);
                        }
                    }
                    if (!meteor.destroyed && hero.invulnerableTimer === 0) {
                        if (this.isCollidingShip(hero, meteor)) { //Collision detection Hero
                            hero.damage(this.isMobile);
                            meteor.destroyed = true;
                            const meteorDebris = new MeteorDebris(meteor);
                            this.meteorDebrises.push(meteorDebris);
                        }
                    }
                });

                //CRYSTALS 
                this.crystals.forEach(crystal => {
                    crystal.update(this.flowSpeed);
                    if (!crystal.destroyed) {
                        if (this.isCollidingShip(hero, crystal)) { //Collision detection Hero
                            if (crystal.color === 'green') {
                                if (hero.laserEnergy >= 100) {
                                    this.score += 10;
                                } else {
                                    hero.laserEnergy = Math.min(100, hero.laserEnergy + 20);
                                }
                            }
                            if (crystal.color === 'blue') {
                                if (hero.armorEnergy >= 100) {
                                    this.score += 10;
                                } else {
                                    hero.armorEnergy = Math.min(100, hero.armorEnergy + 20);
                                }
                            }

                            crystal.destroyed = true;
                        }
                    }
                });

                //Spawn Meteors and Crystals 
                this.spawnTimer += this.flowSpeed;
                if (this.spawnTimer >= this.nextSpawn) {
                    const meteor = new Meteor(canvas, this.enemy);// New Meteor
                    this.meteors.push(meteor);
                    if (meteor.type === "big" && Math.random() < 0.3) {
                        this.crystals.push(new Crystal(meteor.x + meteor.size.w / 2 - 12, // New Crystal
                            meteor.y + meteor.size.h / 2 - 24, meteor.speed));
                    }
                    this.spawnTimer = 0;
                    this.nextSpawn = Math.floor(Math.random() * 120) + 120;
                }

                // Spawn Enemy 
                if (this.enemy === null) this.enemySpawnTimer++;
                if (this.enemySpawnTimer >= this.enemyNextSpawn) {
                    this.enemy = new Enemy(this.stage);
                    this.enemy.x = Math.random() * (canvas.width - this.enemy.size.w);
                    this.enemy.y = -100;
                    this.enemy.destroyed = false;
                    this.enemySpawnTimer = 0;
                    this.enemyNextSpawn = Math.floor(Math.random() * 240) + 240;
                    this.enemy.modeTimer = 300;
                }

                // Enemy Update 
                if (this.enemy) {
                    this.enemy.update(canvas, hero, this.isMobile);
                    this.enemy.shootCooldown++;
                    let shootCount = 90; // длинная пауза между сериями
                    if (this.enemy.mode === 1) {
                        shootCount = 30; // режим охоты
                    } else if (this.enemy.burstLeft > 0) {
                        shootCount = 10; // очередь уже идёт — стреляем быстро!
                    }
                    if (this.enemy.shootCooldown >= shootCount) {
                        if (this.enemy.mode === 0) {
                            if (this.enemy.burstLeft === 0) {
                                this.enemy.burstLeft = Math.floor(Math.random() * 3) + 2; // зарядили ещё 2..4 пули
                            } else {
                                this.enemy.burstLeft--; // выстрелили одну из очереди
                            }
                        }
                        this.sound.playEnemyLaser();
                        const bulletEnemy = new Bullet(this.enemy.x + this.enemy.size.w / 2 - 2,
                            this.enemy.y + this.enemy.size.h / 2 + 30);
                        bulletEnemy.directionY = -1;
                        bulletEnemy.speed = 12;
                        bulletEnemy.color = this.enemy.color;
                        this.bulletsEnemy.push(bulletEnemy);
                        this.enemy.shootCooldown = 0;
                    }
                    if (this.isCollidingShip(this.enemy, hero) && hero.invulnerableTimer === 0) { //Collision detection Enemy-Hero
                        if (!this.enemy.shieldActive) {
                            this.enemy.damage(this.isMobile);
                        }
                        if (this.enemy.life <= 0) {
                            this.score += 100;
                            this.enemy = null;
                            this.enemySpawnTimer = 0;
                            this.stage++;
                            this.stageBannerTimer = 120;
                            this.flowSpeed = this.stagesConfig[Math.min(this.stage - 1, this.stagesConfig.length - 1)].flowSpeed;
                        }
                        hero.damage(this.isMobile);
                    }
                }

                //Bullets Enemy Update
                this.bulletsEnemy.forEach(bulletEnemy => {
                    bulletEnemy.update();
                    this.meteors.forEach(meteor => {
                        if (this.isCollidingBullet(bulletEnemy, meteor)) { //Collision detection BulletEnemy
                            bulletEnemy.y = canvas.height + 100; // bullet hit, deleting bullet
                            meteor.destroyed = true;
                            const meteorDebris = new MeteorDebris(meteor);
                            this.meteorDebrises.push(meteorDebris);
                        }
                    });
                    if (this.isCollidingBullet(bulletEnemy, hero) && hero.invulnerableTimer === 0) { //Collision detection BulletEnemy
                        bulletEnemy.y = canvas.height + 100; //bullet hit, deleting bullet
                        hero.damage(this.isMobile);
                    }
                });
                this.bulletsEnemy = this.bulletsEnemy.filter(b => b.y < canvas.height); //clearing an array

                //Bullets Hero Update
                this.bullets.forEach(bullet => {
                    bullet.update();
                    this.meteors.forEach(meteor => {
                        if (this.isCollidingBullet(bullet, meteor)) { //Collision detection Hero Bullet
                            bullet.y = -100; //bullet hit, deleting bullet
                            meteor.destroyed = true;
                            this.score += 10;
                            const meteorDebris = new MeteorDebris(meteor);
                            this.meteorDebrises.push(meteorDebris);
                        }
                    });
                    if (this.enemy && this.isCollidingBullet(bullet, this.enemy)) { //Collision detection Hero Bullet
                        bullet.y = -100; //bullet hit, deleting bullet
                        if (!this.enemy.shieldActive) {
                            this.enemy.damage(this.isMobile);
                        }
                        if (this.enemy.life <= 0) {
                            this.score += 100;
                            this.enemy = null;
                            this.enemySpawnTimer = 0;
                            this.stage++;
                            this.stageBannerTimer = 120;
                            this.flowSpeed = this.stagesConfig[Math.min(this.stage - 1, this.stagesConfig.length - 1)].flowSpeed;
                        }
                    }
                });
                this.bullets = this.bullets.filter(b => b.y + b.height > 0);//clearing an array
                this.meteors = this.meteors.filter(m => m.y < canvas.height && !m.destroyed);
                this.meteorDebrises = this.meteorDebrises.filter(md => md.life > 0);
                this.crystals = this.crystals.filter(c => c.y < canvas.height && !c.destroyed);

                if (hero.invulnerableTimer > 0) hero.invulnerableTimer--;
                if (hero.lives <= 0) { this.isGameOver = true; }
                break;
        }
    }

    //Collision detection Bullet
    isCollidingBullet(bullet, object) {
        return bullet.x < object.x + object.size.w
            && bullet.x + bullet.width > object.x
            && bullet.y < object.y + object.size.h
            && bullet.y + bullet.height > object.y ? true : false;
    }

    //Collision detection Ship
    isCollidingShip(ship, object) {
        return ship.x + 6 < object.x + object.size.w
            && ship.x + 6 + ship.size.w - 12 > object.x
            && ship.y < object.y + object.size.h
            && ship.y + ship.size.h - 12 > object.y ? true : false;
    }

    reset(hero, canvas) {
        hero.reset(canvas);
        //hero.startCoordinates(canvas);
        this.flowSpeed = 2;
        this.isPaused = false;
        this.score = 0;
        this.isGameOver = false;
        this.meteors = [];
        this.meteorDebrises = [];
        this.crystals = [];
        this.spawnTimer = 0;
        this.bullets = [];
        this.targetX = hero.x;
        this.targetY = hero.y;
        this.enemy = null;
        this.enemySpawnTimer = 0;
        this.bulletsEnemy = [];
        this.stage = 1;
        this.stageBannerTimer = 120;
    }
}