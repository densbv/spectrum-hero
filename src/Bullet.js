/** 
 * Represents a laser projectile fired by the player. 
 */

class Bullet {

    x = 0;
    y = 0;
    width = 4;
    height = 16;
    speed = 16;
    directionY = 1;
    color = '#ff0000';

    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    /** Moves the bullet upward. */
    update() {
        this.y -= this.speed * this.directionY;
    }

    /** Draws the glowing laser beam on the canvas. */
    draw(ctx) {
        ctx.shadowBlur = 10;
        if (this.directionY === 1) { //Hero Bullet
            ctx.shadowColor = '#00ff88';
            ctx.fillStyle = '#00ff88';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        } else { 
            ctx.shadowColor = this.color; // Enemy Bullet
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x, this.y, this.width + 2, this.height + 4);
        }
        ctx.shadowBlur = 0;
    }

}