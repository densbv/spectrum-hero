/** Game character class */

class Hero {

    img = '';
    size = {};
    speed = 6;
    x = 0;
    y = 0;
    shootCooldown = 0;
    laserEnergy = 100;
    shieldEnergy = 100;

    static shipsTemplate = [
        { img: 'assets/ships/ship_1.png', width: 48, height: 48 },
        { img: 'assets/ships/ship_2.png', width: 48, height: 48 },
        { img: 'assets/ships/ship_3.png', width: 48, height: 48 },
        { img: 'assets/ships/ship_4.png', width: 48, height: 48 },
        { img: 'assets/ships/ship_5.png', width: 48, height: 48 },
        { img: 'assets/ships/ship_6.png', width: 48, height: 48 }
    ];

    constructor() {
        // 1. Create Hero image
        const shipTemplate = Hero.shipsTemplate[3];
        const img = new Image();
        img.src = shipTemplate.img;
        this.img = img;
        this.size = { w: shipTemplate.width, h: shipTemplate.height };
    }

    draw(ctx, invulnerableTimer) {
        if (invulnerableTimer > 0 && Math.floor(invulnerableTimer / 15) % 2 !== 0) {
            ctx.globalAlpha = 0.3;
        }
        ctx.drawImage(this.img, this.x, this.y, this.size.w, this.size.h);
        ctx.globalAlpha = 1;
    }

    update(keys, isTouching, targetX, targetY, canvas) {
        if (keys['ArrowLeft']) {
            this.x -= this.speed;
            if (this.x < 0) {
                this.x = 0;
            }
        };
        if (keys['ArrowRight']) {
            this.x += this.speed;
            if (this.x > canvas.width - this.size.w) {
                this.x = canvas.width - this.size.w;
            }
        }
        if (keys['ArrowUp']) {
            this.y -= this.speed;
            if (this.y < 0) {
                this.y = 0;
            }
        }
        if (keys['ArrowDown']) {
            this.y += this.speed;
            if (this.y > canvas.height - this.size.h) {
                this.y = canvas.height - this.size.h;
            }
        }
        if (isTouching) {
            this.shootCooldown++;
            if (targetX != this.x) {
                this.x += (targetX - this.x) * 0.08;
            }
            if (targetY != this.y) {
                this.y += (targetY - this.y) * 0.08;
            }
        }
        this.laserEnergy = Math.min(100, this.laserEnergy + 0.15);
        this.shieldEnergy = Math.min(100, this.shieldEnergy + 0.05);

    }

}