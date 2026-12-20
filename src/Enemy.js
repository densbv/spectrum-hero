/** Game character class */

class Enemy {

    img = '';
    size = {};
    speed = 2;
    enterSpeed = 3;
    speedY = 0.8
    x = 0;
    y = 0;
    life = 100;
    armor = 100;
    destroyed = true;
    direction = 1; //(1 — летит вправо, -1 — летит влево).
    directionY = 1;

    static shipsTemplate = [
        { img: 'assets/enemys/3.png', width: 94, height: 128 },
    ];

    constructor() {
        // 1. Create Enemy image
        const shipTemplate = Enemy.shipsTemplate[0];
        const img = new Image();
        img.src = shipTemplate.img;
        this.img = img;
        this.size = { w: shipTemplate.width, h: shipTemplate.height };
        this.direction = Math.random() < 0.5 ? 1 : -1;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.size.w / 2, this.y + this.size.h / 2);
        ctx.rotate(Math.PI);
        ctx.drawImage(this.img, -this.size.w / 2, -this.size.h / 2, this.size.w, this.size.h);
        ctx.restore();
        ctx.globalAlpha = 1;
    }

    update(canvas) {
        if (this.y < 100) {
            this.y += this.enterSpeed;
        } else {
            this.x += this.speed * this.direction;
            if (this.x + this.size.w > canvas.width) {
                this.x = canvas.width - this.size.w;
                this.direction = -1;
            }
            if (this.x <= 0) {
                this.x = 0;
                this.direction = 1;
            }
            this.y += this.speedY * this.directionY;
            if(this.y > 200) this.directionY = -1;
            if(this.y <= 100) this.directionY = 1; 
        }

    }

}