class Game {

    //Setup
    flowSpeed = 2;
    isPaused = false;
    score = 0;
    isGameOver = false;
    meteors = [];
    crystals = [];
    spawnTimer = 0;
    nextSpawn = 90;
    bullets = [];
    keys = {};
    isTouching = false;
    targetX = 0;
    targetY = 0;

    enemy = null;
    enemySpawnTimer = 0;
    enemyNextSpawn = 120;
    bulletsEnemy = [];

    constructor(hero) {
        this.targetX = hero.x;
        this.targetY = hero.y;
    }

    draw(ctx, canvas, starfield, hud, hero) {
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

        // 8. Draw system information 
        hud.draw(ctx, canvas, this.score, hero, this.isPaused, this.isGameOver);
    }

    update(canvas, hero, starfield) {
        hero.update(this.keys, this.isTouching, this.targetX, this.targetY, canvas);//Updating the hero's state
        starfield.update(this.flowSpeed, canvas);//Updating the state of the starry sky
        hero.shootCooldown++;//Hero Shot counter

        //Conditions for auto-fire
        if (this.isTouching && !this.isPaused && !this.isGameOver && hero.shootCooldown >= 15) {
            if (hero.laserEnergy >= 5) {
                const bullet = new Bullet(hero.x + hero.size.w / 2 - 2, hero.y);
                this.bullets.push(bullet);
                hero.laserEnergy -= 5;
                hero.shootCooldown = 0;
            }
        }

        // Updating and verifying METEORS interactions 
        this.meteors.forEach(meteor => {
            meteor.update(this.flowSpeed);
            if (!meteor.destroyed && this.enemy) {
                if (this.isCollidingShip(this.enemy, meteor)) { //Collision detection Enemy
                    meteor.destroyed = true;
                }
            }
            if (!meteor.destroyed && hero.invulnerableTimer === 0) {
                if (this.isCollidingShip(hero, meteor)) { //Collision detection Hero
                    hero.damage();
                    meteor.destroyed = true;
                }
            }
        });

        //CRYSTALS 
        this.crystals.forEach(crystal => {
            crystal.update(this.flowSpeed);
            if (!crystal.destroyed) {
                if (this.isCollidingShip(hero, crystal)) { //Collision detection Hero
                    hero.laserEnergy = Math.min(100, hero.laserEnergy + 20);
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
            this.enemy = new Enemy();
            this.enemy.x = Math.random() * (canvas.width - this.enemy.size.w);
            this.enemy.y = -100;
            this.enemy.destroyed = false;
            this.enemySpawnTimer = 0;
            this.enemyNextSpawn = Math.floor(Math.random() * 240) + 240;
        }

        // Enemy Update 
        if (this.enemy) {
            this.enemy.update(canvas);
            this.enemy.shootCooldown++;
            if (this.enemy.shootCooldown >= 60) {
                const bulletEnemy = new Bullet(this.enemy.x + this.enemy.size.w / 2 - 2,
                    this.enemy.y + this.enemy.size.h / 2 + 30);
                bulletEnemy.directionY = -1;
                bulletEnemy.speed = 12;
                this.bulletsEnemy.push(bulletEnemy);
                this.enemy.shootCooldown = 0;
            }
            if (this.isCollidingShip(this.enemy, hero) && hero.invulnerableTimer === 0) { //Collision detection Enemy-Hero
                this.enemy.damage();
                if (this.enemy.life <= 0) {
                    this.score += 100;
                    this.enemy = null;
                    this.enemySpawnTimer = 0;
                }
                hero.damage();
            }
        }

        //Bullets Enemy Update
        this.bulletsEnemy.forEach(bulletEnemy => {
            bulletEnemy.update();
            this.meteors.forEach(meteor => {
                if (this.isCollidingBullet(bulletEnemy, meteor)) { //Collision detection BulletEnemy
                    bulletEnemy.y = canvas.height + 100; // bullet hit, deleting bullet
                    meteor.destroyed = true;
                }
            });
            if (this.isCollidingBullet(bulletEnemy, hero) && hero.invulnerableTimer === 0) { //Collision detection BulletEnemy
                bulletEnemy.y = canvas.height + 100; //bullet hit, deleting bullet
                hero.damage();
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
                }
            });
            if (this.enemy && this.isCollidingBullet(bullet, this.enemy)) { //Collision detection Hero Bullet
                bullet.y = -100; //bullet hit, deleting bullet
                this.enemy.damage();
                if (this.enemy.life <= 0) {
                    this.score += 100;
                    this.enemy = null;
                    this.enemySpawnTimer = 0;
                }
            }
        });
        this.bullets = this.bullets.filter(b => b.y + b.height > 0);//clearing an array
        this.meteors = this.meteors.filter(m => m.y < canvas.height && !m.destroyed);
        this.crystals = this.crystals.filter(c => c.y < canvas.height && !c.destroyed);

        if (hero.invulnerableTimer > 0) hero.invulnerableTimer--;
        if (hero.lives <= 0) { this.isGameOver = true; }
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
        hero.reset();
        hero.startCoordinates(canvas);
        this.flowSpeed = 2;
        this.isPaused = false;
        this.score = 0;
        this.isGameOver = false;
        this.meteors = [];
        this.crystals = [];
        this.spawnTimer = 0;
        this.bullets = [];
        this.targetX = hero.x;
        this.targetY = hero.y;
        this.enemy = null;
        this.enemySpawnTimer = 0;
        this.bulletsEnemy = [];
    }
}