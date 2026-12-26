/** 
 * Game character class 
 */

class Enemy {

    img = '';
    size = {};
    speed = 2;
    enterSpeed = 6;
    speedY = 0.8
    x = 0;
    y = 0;
    life = 100;
    armor = 100;
    destroyed = true;
    direction = 1; //(1 — летит вправо, -1 — летит влево).
    directionY = 1;
    shootCooldown = 0;
    hitTimer = 0;
    color = '';
    mode = 0; //0 - Patrol Mode (Dance), 1 - Hunting Mode
    modeTimer = 0;
    shieldActive = 0;
    burstLeft = 0;
    shootDelay = 0;

    static shipsTemplate = [
        { img: 'assets/enemys/1.png', width: 91, height: 99, color: '#f50909' },
        { img: 'assets/enemys/2B.png', width: 91, height: 135, color: '#edf509' },
        { img: 'assets/enemys/3B.png', width: 91, height: 124, color: '#f5d209' },
        { img: 'assets/enemys/4B.png', width: 91, height: 130, color: '#00eaff' },
        { img: 'assets/enemys/6.png', width: 120, height: 72, color: '#f50909' },
        { img: 'assets/enemys/8B.png', width: 91, height: 116, color: '#dd00ff' },
    ];

    constructor(stage) {
        // 1. Create Enemy image
        let shipTemplate;
        if (stage <= 6) {
            shipTemplate = Enemy.shipsTemplate[stage - 1];
        } else {
            const randomIndex = Math.floor(Math.random() * Enemy.shipsTemplate.length);
            shipTemplate = Enemy.shipsTemplate[randomIndex];
        }
        
        const img = new Image();
        img.src = shipTemplate.img;
        this.img = img;
        this.color = shipTemplate.color;
        this.size = { w: shipTemplate.width, h: shipTemplate.height };
        this.direction = Math.random() < 0.5 ? 1 : -1;
    }

    draw(ctx) {
        if (this.hitTimer > 0) {
            ctx.globalAlpha = 0.4;
        }
        ctx.save();
        ctx.translate(this.x + this.size.w / 2, this.y + this.size.h / 2);
        ctx.rotate(Math.PI);
        ctx.drawImage(this.img, -this.size.w / 2, -this.size.h / 2, this.size.w, this.size.h);
        ctx.restore();
        ctx.globalAlpha = 1;

        const barX = this.x + this.size.w / 2 - 50;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)'; //HP
        ctx.fillRect(barX, this.y - 20, 100, 10);
        ctx.fillStyle = this.color;
        ctx.fillRect(barX, this.y - 20, this.life, 10);

        const targetX = this.x + this.size.w / 2;
        const targetY = this.y + this.size.h / 2;

        if (this.shieldActive) {
            ctx.beginPath();
            ctx.arc(targetX, targetY, Math.max(this.size.w, this.size.h) / 2 + 40, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.fill();
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;
            ctx.stroke();
        }

    }

    update(canvas, hero, isMobile) {
        if (this.modeTimer > 0) this.modeTimer--;
        if (this.hitTimer > 0) this.hitTimer--;
        if (this.y < 100) {
            this.y += this.enterSpeed;
        } else {
            if (this.mode === 0) { // Patrol Mode (Dance)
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
                if (this.y > 200) this.directionY = -1;
                if (this.y <= 100) this.directionY = 1;
                if (this.modeTimer === 0) {
                    this.mode = 1;// Hunting Mode
                    this.modeTimer = Math.floor(Math.random() * (150 - 80 + 1)) + 80; 
                    this.shieldActive = 1;//ShieldActive
                    this.burstLeft = 0;
                }
            } else if (this.mode === 1) { // Hunting Mode
                const targetX = hero.x + hero.size.w / 2 - this.size.w / 2;
                if (targetX > this.x && this.x < canvas.width - this.size.w) {
                    this.x += (targetX - this.x) * 0.015;
                }
                if (targetX < this.x && this.x > 0) {
                    this.x -= (this.x - targetX) * 0.015;
                }
                if (this.modeTimer === 0) {
                    this.mode = 0;// Patrol Mode (Dance)
                    this.modeTimer = Math.floor(Math.random() * (420 - 220 + 1)) + 220; 
                     this.shieldActive = 0;//ShieldActive
                }
            }
        }
        if (isMobile) {
            this.life = Math.min(100, this.life + 0.02);
        } else {
            this.life = Math.min(100, this.life + 0.025);
        }
    }

    damage(isMobile) {
        if (isMobile) {
            this.life -= 5;
        } else {
            this.life -= 4.5;
        }
        this.hitTimer = 6;
    }
}