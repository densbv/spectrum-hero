/** 
 * A depiction of crystals on canvas 
 */

class Crystal {
    img = '';
    size = {};
    speed = 0;
    x = 0;
    y = 0;
    destroyed = false;

    static templates = [
        { img: 'assets/crystals/crystal-green3.png', width: 24, height: 48 }
    ];

    constructor(x, y, speed) {
        const template = Crystal.templates[0];
        const img = new Image();
        img.src = template.img;
        this.img = img;
        this.size = { w: template.width, h: template.height };

        this.speed = speed;
        this.x = x;
        this.y = y;
    }

    draw(ctx) {
        ctx.drawImage(this.img, this.x, this.y, this.size.w, this.size.h);
    }

    update(flowSpeed) {
        this.y += this.speed * flowSpeed;
    }
}