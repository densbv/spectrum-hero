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
    color = '';

    static templates = [
        { img: 'assets/crystals/crystal-green3.png', width: 24, height: 48, color: 'green' },
        { img: 'assets/crystals/crystal-blue3.png', width: 24, height: 48, color: 'blue' }
        //{ img: 'assets/crystals/crystal-red-small.png', width: 32, height: 32, color: 'red' }
    ];

    constructor(x, y, speed) {
        const randomIndex = Math.floor(Math.random() * Crystal.templates.length);
        const template = Crystal.templates[randomIndex];
        const img = new Image();
        img.src = template.img;
        this.img = img;
        this.size = { w: template.width, h: template.height };
        this.color = template.color;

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