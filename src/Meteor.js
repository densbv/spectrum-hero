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

    constructor(canvas, enemy) {
        const randomIndex = Math.floor(Math.random() * Meteor.templates.length);
        const template = Meteor.templates[randomIndex];

        const img = new Image();
        img.src = template.img;

        this.img = img;
        this.type = template.type;
        this.size = { w: template.width, h: template.height };
        this.speed = template.type === "med" ? 2 : 1.5;
        this.y = -template.height; // Появляется плавно из-за верхнего края!
        this.coordinateX(canvas, enemy, template);
    }

    draw(ctx) {
        ctx.drawImage(this.img, this.x, this.y, this.size.w, this.size.h);
    }

    update(flowSpeed) {
        this.y += this.speed * flowSpeed;
    }

    coordinateX(canvas, enemy, template) {
        if (!enemy) {
            // Врага нет — берём любую точку по всей ширине экрана
            this.x = Math.random() * (canvas.width - template.width);
        } else {
            const padding = 20;
            const leftMax = enemy.x - template.width - padding; // правая граница левого коридора
            const rightMin = enemy.x + enemy.size.w + padding; // левая граница правого коридора
            const rightMax = canvas.width - template.width;     // правая граница правого коридора

            const canSpawnLeft = leftMax > 0;
            const canSpawnRight = rightMax > rightMin;

            if (canSpawnLeft && canSpawnRight) {
                // Оба коридора свободны — подбрасываем монетку 50/50
                if (Math.random() < 0.5) {
                    this.x = Math.random() * leftMax;
                } else {
                    this.x = rightMin + Math.random() * (rightMax - rightMin);
                }
            } else if (canSpawnLeft) {
                this.x = Math.random() * leftMax;
            } else if (canSpawnRight) {
                this.x = rightMin + Math.random() * (rightMax - rightMin);
            } else {
                // На случай сверх-узкого экрана, если оба коридора заняты
                this.x = Math.random() * (canvas.width - template.width);
            }
        }

    }
}