/** Game character class */

class Enemy {

    img = '';
    size = {};
    speed = 6;
    x = 0;
    y = 0;
    life = 100;
    armor = 100;
    destroyed = true;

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
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.size.w / 2, this.y + this.size.h / 2);
        ctx.rotate(Math.PI);
        ctx.drawImage(this.img, -this.size.w / 2, -this.size.h / 2, this.size.w, this.size.h);
        ctx.restore();
        ctx.globalAlpha = 1;
    }

    update() {

    }

}