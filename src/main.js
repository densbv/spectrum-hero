(() => {
    const canvas = document.getElementById('gameCanvas'); //Game field
    const ctx = canvas.getContext('2d'); //our “paintbrush”

    const hero = new Hero(); //Create Hero

    resizeCanvas(); //adjusting the game board
    hero.startCoordinates(canvas); //set the hero's starting coordinates
    setTimeout(resizeCanvas, 200);

    //Сreating a starry sky background
    const starfield = new Starfield(canvas);
    //Creating HUD
    const hud = new Hud();

    //Creating new Game and Setup
    let game = new Game(hero);
    game.isMobile = canvas.width <= 768;
    //Events
    canvas.addEventListener('touchstart', function (event) {
        event.preventDefault();
        game.isTouching = true;
        game.isMobile = true;
        game.targetX = event.touches[0].clientX - hero.size.w / 2;
        game.targetY = event.touches[0].clientY - hero.size.h - 30;
        if (game.isTouching && game.isGameOver) {
            game.reset(hero, canvas);
        }
        if (game.isTouching && game.currentState === 'start') {
            game.currentState = game.states[1];
            game.introTimer = 300;
            game.flowSpeed = 6;
        }
        if(event.touches.length >= 2){
            game.isTouchFire = true;
        }
    }, { passive: false });
    canvas.addEventListener('touchend', function (event) {
        game.isTouching = event.touches.length > 0;
        game.isTouchFire = event.touches.length >= 2;
    });
    canvas.addEventListener('touchmove', function (event) {
        event.preventDefault();
        game.targetX = event.touches[0].clientX - hero.size.w / 2;
        game.targetY = event.touches[0].clientY - hero.size.h - 50;
        if (game.targetX < 0) game.targetX = 0;
        if (game.targetX > canvas.width - hero.size.w) game.targetX = canvas.width - hero.size.w;
        if (game.targetY < 0) game.targetY = 0;
        if (game.targetY > canvas.height - hero.size.h) game.targetY = canvas.height - hero.size.h;
        if(event.touches.length >= 2){
            game.isTouchFire = true;
        }
    }, { passive: false });


    window.addEventListener('keydown', function (event) {
        game.keys[event.key] = true;
        if (event.code === 'KeyP' || event.code === 'Escape') {
            game.isPaused = !game.isPaused;
        }
        if (game.isGameOver && event.code === 'KeyR') {
            game.reset(hero, canvas);
        }
        if (event.code === 'Space' && !game.isPaused && !game.isGameOver) {
            if (hero.laserEnergy >= 5) {
                const bullet = new Bullet(hero.x + hero.size.w / 2 - 2, hero.y);
                game.bullets.push(bullet);
                hero.laserEnergy -= 5;
            }
        }
        if (event.code === 'Digit1') game.flowSpeed = 2; //(cruising speed)
        if (event.code === 'Digit2') game.flowSpeed = 4; //(accelerated)
        if (event.code === 'Digit3') game.flowSpeed = 6; //(full throttle!)
        if (event.code === 'Enter' && game.currentState === 'start') {
            game.currentState = game.states[1];
            game.introTimer = 300;
            game.flowSpeed = 6;
        }
    });

    window.addEventListener('keyup', function (event) {
        game.keys[event.key] = false;
    });

    window.addEventListener('resize', function () {
        resizeCanvas();
    });

    //Adjusting the game board
    function resizeCanvas() {
        canvas.width = document.documentElement.clientWidth;
        canvas.height = document.documentElement.clientHeight;
        ctx.imageSmoothingEnabled = false;
        if (hero.x > canvas.width - hero.size.w) hero.x = canvas.width - hero.size.w;
        if (hero.y > canvas.height - hero.size.h) hero.y = canvas.height - hero.size.h - 60;
    }

    let lastTime = 0;
    const frameInterval = 1000 / 60;

    function gameLoop(timestamp) {
        requestAnimationFrame(gameLoop);
        const deltaTime = timestamp - lastTime;
        if (deltaTime >= frameInterval) {
            lastTime = timestamp - (deltaTime % frameInterval);
            if (!game.isPaused && !game.isGameOver)
                game.update(canvas, hero, starfield); // 1. Calculated the new coordinates
            game.draw(ctx, canvas, starfield, hud, hero);   // 2. Drawing
        }
    }

    requestAnimationFrame(gameLoop); //We ran the motor once at startup!

})();