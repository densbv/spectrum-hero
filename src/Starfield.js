/**
 * Starry sky background
 */

class Starfield {

    stars = [];
    count = 0;

    constructor(canvas, count = 50) {
        this.count = count;
        for (let i = 0; i < this.count; i++) {
            const star = {};
            star.x = Math.random() * canvas.width;
            star.y = Math.random() * canvas.height;
            star.size = Math.random() * 1 + 1.5;
            star.speed = Math.random() * 2 + 0.5;
            this.stars.push(star);
        }
    }

    draw(ctx, canvas) {
        //Fill the entire space screen with the color black.
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        //Drawing stars
        ctx.fillStyle = '#667788';
        ctx.shadowBlur = 0;
        ctx.shadowColor = '#ffffff';
        this.stars.forEach(star => {
            ctx.fillRect(star.x, star.y, star.size, star.size);
        });
        ctx.shadowBlur = 0;
    }

    update(flowSpeed, canvas) {
        this.stars.forEach(star => {
            star.y += star.speed * flowSpeed;
            if (star.y > canvas.height) {
                star.y = 0;
                star.x = Math.random() * canvas.width;
            }
        });
    }
}