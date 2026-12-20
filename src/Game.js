class Game {

    //Setup
    flowSpeed = 2;
    isPaused = false;
    score = 0;
    isGameOver = false;
    meteors = [];
    crystals = [];
    spawnTimer = 0;
    nextSpawn = 90;
    bullets = [];
    keys = {};
    isTouching = false;
    targetX = 0;
    targetY = 0;

    enemy = null;
    enemySpawnTimer = 0;
    enemyNextSpawn = 120;
    bulletsEnemy = [];

    constructor(hero) {
        this.targetX = hero.x; 
        this.targetY = hero.y;
    }

    reset(hero, canvas) {
        hero.reset();
        hero.startCoordinates(canvas);
        this.flowSpeed = 2;
        this.isPaused = false;
        this.score = 0;
        this.isGameOver = false;
        this.meteors = [];
        this.crystals = [];
        this.spawnTimer = 0;
        this.bullets = [];
        this.targetX = hero.x;
        this.targetY = hero.y;
        this.enemy = null;
        this.enemySpawnTimer = 0;
        this.bulletsEnemy = [];
    }
}