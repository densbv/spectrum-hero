/** A depiction of meteorites on canvas */

class Meteor {

    img = '';
    size = {};
    speed = 0;
    x = 0;
    y = 0;
    destroyed = false;
    type = '';

    static templates = [
        { type: 'big', img: 'assets/meteors/meteorGrey_big1.png', width: 101, height: 84 },
        { type: 'big', img: 'assets/meteors/meteorGrey_big2.png', width: 120, height: 98 },
        { type: 'big', img: 'assets/meteors/meteorGrey_big3.png', width: 89, height: 82 },
        { type: 'big', img: 'assets/meteors/meteorGrey_big4.png', width: 98, height: 96 },
        { type: 'med', img: 'assets/meteors/meteorGrey_med1.png', width: 43, height: 43 },
        { type: 'med', img: 'assets/meteors/meteorGrey_med2.png', width: 45, height: 40 },
    ];

    constructor(canvas) {
        const randomIndex = Math.floor(Math.random() * Meteor.templates.length);
        const template = Meteor.templates[randomIndex];

        const img = new Image();
        img.src = template.img;

        this.img = img;
        this.type = template.type;
        this.size = { w: template.width, h: template.height };
        this.speed = template.type === "med" ? 2 : 1.5;
        this.x = Math.random() * (canvas.width - template.width);
        this.y = -template.height; // Появляется плавно из-за верхнего края!
    }

    draw(ctx) {
        ctx.drawImage(this.img, this.x, this.y, this.size.w, this.size.h);
    }

    update(flowSpeed) {
        this.y += this.speed * flowSpeed;
    }
}