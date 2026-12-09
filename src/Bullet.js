/** Represents a laser projectile fired by the player. */

class Bullet {

    x = 0;
    y = 0;
    width = 4;
    height = 16;
    speed = 16;

    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    /** Moves the bullet upward. */
    update() {
        this.y -= this.speed;
    }

    /** Draws the glowing laser beam on the canvas. */
    draw(ctx) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00ff88';
        ctx.fillStyle = '#00ff88';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.shadowBlur = 0;
    }

}