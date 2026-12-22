/**
 * HUD Class
 */

class Hud {

    laserImg = '';
    armorImg = '';
    fireButtonImg = '';

    constructor() {
        this.laserImg = new Image();
        this.laserImg.src = 'assets/icons/laserGreen14.png';
        this.armorImg = new Image();
        this.armorImg.src = 'assets/icons/armor_icon.png';
        this.fireButtonImg = new Image();
        this.fireButtonImg.src = 'assets/icons/laserGreen15.png';
    }

    draw(ctx, canvas, score, hero, isPaused, isGameOver, isTouchFire) {
        //PAUSED
        if (isPaused) {
            ctx.fillStyle = 'white';
            ctx.font = '32px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
        }
        //FIRE BUTTON
        const btnX = canvas.width - 65;
        const btnY = canvas.height - 65;

        ctx.beginPath();
        ctx.arc(btnX, btnY, 36, 0, Math.PI * 2);
        ctx.fillStyle = isTouchFire ? 'rgba(0, 255, 136, 0.35)' : 'rgba(0, 255, 136, 0.12)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.drawImage(this.fireButtonImg, btnX - 36 / 2, btnY - 34 / 2, 36, 34);
        //SCORE
        const formattedScore = String(score).padStart(6, '0');
        ctx.fillStyle = '#fff';
        ctx.font = '24px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(formattedScore, canvas.width - 30, 45);
        //LIVES
        ctx.fillStyle = '#ff4466';
        ctx.font = '24px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('♥ '.repeat(hero.lives), 30, 45);
        //Hero Laser Energy
        ctx.fillStyle = '#00ff88';
        ctx.font = '14px monospace';
        ctx.textAlign = 'left';
        ctx.drawImage(this.laserImg, 30, 55, 14, 14);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.fillRect(50, 56, 100, 10);
        ctx.fillStyle = '#00ff88';
        ctx.fillRect(50, 56, hero.laserEnergy, 10);
        //Hero Armor Energy
        ctx.fillStyle = '#00d4ff';
        ctx.font = '14px monospace';
        ctx.textAlign = 'left';
        ctx.drawImage(this.armorImg, 30, 75, 14, 14);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.fillRect(50, 76, 100, 10);
        ctx.fillStyle = '#00d4ff';
        ctx.fillRect(50, 76, hero.armorEnergy, 10);
        //GAME OVER, Restart
        if (isGameOver === true) {
            ctx.fillStyle = '#ff4466';
            ctx.font = '32px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);

            ctx.fillStyle = '#ffffff';
            ctx.font = '18px monospace';
            ctx.fillText('Press R or touch to restart', canvas.width / 2, canvas.height / 2 + 30);
        }
    }
}