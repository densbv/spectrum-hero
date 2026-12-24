/** A depiction of meteorites on canvas */

class MeteorDebris {

    img = '';
    size = {};
    x = 0;
    y = 0;
    life = 0;
    maxLife = 0;

    static templates = [
        { img: 'assets/meteors/meteorGreyDebris.png', width: 100, height: 76 },
    ];

    constructor(meteor) {
        this.x = meteor.x + meteor.size.w / 2;
        this.y = meteor.y + meteor.size.h / 2;

        const template = MeteorDebris.templates[0];

        const img = new Image();
        img.src = template.img;

        this.img = img;
        this.size = { w: template.width, h: template.height };
        this.life = 20;     // время жизни в тиках (~0.33 сек при 60 FPS)
        this.maxLife = 20;
    }

    draw(ctx) {
        if (this.life <= 0) return;

        const progress = 1 - this.life / this.maxLife; // от 0 до 1
        const scale = 1 + progress * 0.35;             // осколки слегка разлетаются
        ctx.save();
        ctx.globalAlpha = 1 - progress;                // плавно исчезают
        ctx.drawImage(
            this.img,
            this.x - (this.size.w * scale) / 2,
            this.y - (this.size.h * scale) / 2,
            this.size.w * scale,
            this.size.h * scale
        );
        ctx.restore();
    }

    update() {
        this.life--;
    }
}