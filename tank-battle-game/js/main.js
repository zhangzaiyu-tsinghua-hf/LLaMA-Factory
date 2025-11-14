// 坦克大战游戏主控制器
class TankBattleGame {
    constructor() {
        this.engine = new GameEngine('gameCanvas');
        this.state = 'menu'; // menu, playing, paused, gameOver, victory, levelComplete
        this.currentLevel = 1;
        this.player = null;
        this.enemies = [];
        this.enemyQueue = [];
        this.mapManager = new MapManager();
        this.powerUpManager = new PowerUpManager();
        this.particleSystem = new ParticleSystem();
        this.spawnTimer = 0;
        this.spawnInterval = 3000;
        this.message = '';
        this.messageTimer = 0;
        this.freezeTimer = 0;
        this.baseShieldWalls = [];
        this.baseShieldTimer = 0;

        this.setupEventListeners();
    }

    setupEventListeners() {
        // 开始游戏
        document.getElementById('startBtn')?.addEventListener('click', () => {
            this.startGame();
        });

        // 重新开始
        document.getElementById('restartBtn')?.addEventListener('click', () => {
            this.currentLevel = 1;
            this.startGame();
        });

        // 暂停/继续
        document.getElementById('pauseBtn')?.addEventListener('click', () => {
            this.togglePause();
        });

        // 下一关
        document.getElementById('nextLevelBtn')?.addEventListener('click', () => {
            this.nextLevel();
        });

        // 键盘事件
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.state === 'playing') {
                this.togglePause();
            } else if (e.key === 'Enter' && this.state === 'menu') {
                this.startGame();
            }
        });
    }

    startGame() {
        this.state = 'playing';
        this.loadLevel(this.currentLevel);
        this.updateUI();

        // 隐藏菜单，显示游戏界面
        document.getElementById('menu').style.display = 'none';
        document.getElementById('gameOverScreen').style.display = 'none';
        document.getElementById('victoryScreen').style.display = 'none';
        document.getElementById('levelCompleteScreen').style.display = 'none';

        // 启动引擎
        this.engine.start();
        this.gameLoop();
    }

    loadLevel(levelNumber) {
        // 清空所有实体
        this.engine.entities = [];
        this.enemies = [];
        this.baseShieldWalls = [];

        const levelData = getLevel(levelNumber);
        if (!levelData) {
            this.victory();
            return;
        }

        // 加载地图
        this.mapManager.loadMap(levelData.map);
        const tiles = this.mapManager.getTiles();
        tiles.forEach(tile => this.engine.addEntity(tile));

        // 创建玩家
        this.player = new PlayerTank(192, 768);
        this.engine.addEntity(this.player);

        // 创建敌人队列
        this.enemyQueue = [];
        levelData.enemies.forEach(enemySpec => {
            for (let i = 0; i < enemySpec.count; i++) {
                this.enemyQueue.push(enemySpec.type);
            }
        });

        // 打乱敌人顺序
        this.enemyQueue.sort(() => Math.random() - 0.5);

        this.maxEnemiesOnScreen = levelData.maxEnemiesOnScreen || 4;

        // 添加粒子系统
        this.engine.addEntity(this.particleSystem);

        // 重置道具管理器
        this.powerUpManager.reset();

        this.spawnTimer = 0;
        this.message = levelData.name;
        this.messageTimer = 3000;

        this.updateUI();
    }

    spawnEnemy() {
        if (this.enemies.length >= this.maxEnemiesOnScreen) return;
        if (this.enemyQueue.length === 0) return;

        const type = this.enemyQueue.shift();
        const spawnPositions = [
            { x: 0, y: 0 },
            { x: 384, y: 0 },
            { x: 768, y: 0 }
        ];

        const pos = spawnPositions[Utils.randomInt(0, spawnPositions.length - 1)];
        const enemy = new EnemyTank(pos.x, pos.y, type);
        enemy.addShield(2000); // 生成时2秒护盾

        this.enemies.push(enemy);
        this.engine.addEntity(enemy);

        this.updateUI();
    }

    gameLoop() {
        if (this.state !== 'playing') {
            setTimeout(() => this.gameLoop(), 16);
            return;
        }

        const deltaTime = 16; // 约60fps

        // 更新冰冻计时器
        if (this.freezeTimer > 0) {
            this.freezeTimer -= deltaTime;
            if (this.freezeTimer <= 0) {
                this.enemies.forEach(e => e.frozen = false);
            }
        }

        // 更新基地护盾
        if (this.baseShieldTimer > 0) {
            this.baseShieldTimer -= deltaTime;
            if (this.baseShieldTimer <= 0) {
                this.removeBaseShield();
            }
        }

        // 玩家输入
        if (this.player && !this.player.destroyed) {
            const obstacles = this.getObstacles();
            this.player.handleInput(this.engine.keys, deltaTime, obstacles, this.engine);
        }

        // 敌人AI
        this.enemies.forEach(enemy => {
            if (!enemy.destroyed && !enemy.frozen) {
                const obstacles = this.getObstacles();
                enemy.performAI(deltaTime, obstacles, this.engine, this.player);
            }
        });

        // 生成敌人
        this.spawnTimer += deltaTime;
        if (this.spawnTimer > this.spawnInterval) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }

        // 碰撞检测
        this.checkCollisions();

        // 道具管理
        this.powerUpManager.update(deltaTime);
        if (Math.random() < 0.0003) { // 随机生成道具
            this.powerUpManager.spawnPowerUp(this.engine);
        }

        // 检查道具拾取
        if (this.player && !this.player.destroyed) {
            const effect = this.powerUpManager.checkCollision(this.player);
            if (effect) {
                this.handlePowerUpEffect(effect);
            }
        }

        // 清理被摧毁的敌人
        this.enemies = this.enemies.filter(e => !e.destroyed);

        // 更新消息计时器
        if (this.messageTimer > 0) {
            this.messageTimer -= deltaTime;
        }

        // 检查游戏状态
        this.checkGameState();

        // 更新UI
        this.updateUI();

        setTimeout(() => this.gameLoop(), 16);
    }

    getObstacles() {
        const obstacles = this.mapManager.getObstacles();
        obstacles.push(this.player);
        obstacles.push(...this.enemies);
        obstacles.push(...this.baseShieldWalls);
        return obstacles.filter(o => o && !o.destroyed);
    }

    checkCollisions() {
        const bullets = this.engine.entities.filter(e => e instanceof Bullet && !e.destroyed);
        const tiles = this.mapManager.getTiles();

        bullets.forEach(bullet => {
            if (bullet.destroyed) return;

            // 子弹与坦克碰撞
            if (bullet.isPlayerBullet) {
                // 玩家子弹打敌人
                this.enemies.forEach(enemy => {
                    if (!enemy.destroyed && bullet.collidesWith(enemy)) {
                        bullet.destroy();
                        if (enemy.takeDamage(bullet.power)) {
                            this.player.addScore(enemy.points);
                            this.createExplosion(enemy.x + 16, enemy.y + 16, 'large');
                        }
                    }
                });
            } else {
                // 敌人子弹打玩家
                if (this.player && !this.player.destroyed && bullet.collidesWith(this.player)) {
                    bullet.destroy();
                    if (this.player.takeDamage(bullet.power)) {
                        this.createExplosion(this.player.x + 16, this.player.y + 16, 'large');
                        this.playerDied();
                    } else {
                        this.createExplosion(this.player.x + 16, this.player.y + 16, 'small');
                    }
                }
            }

            // 子弹与地图块碰撞
            tiles.forEach(tile => {
                if (tile.destroyed || !tile.blocksBullets) return;

                if (bullet.collidesWith(tile)) {
                    bullet.destroy();
                    if (tile.destructible && tile.takeDamage) {
                        tile.takeDamage();
                        this.createExplosion(tile.x + 16, tile.y + 16, 'small');
                    }

                    // 检查基地是否被摧毁
                    if (tile instanceof Base && !tile.alive) {
                        this.gameOver('基地被摧毁!');
                    }
                }
            });

            // 子弹与基地护盾碰撞
            this.baseShieldWalls.forEach(wall => {
                if (!wall.destroyed && bullet.collidesWith(wall)) {
                    bullet.destroy();
                    this.createExplosion(wall.x + 16, wall.y + 16, 'small');
                }
            });

            // 子弹互相碰撞
            bullets.forEach(other => {
                if (bullet !== other && !other.destroyed &&
                    bullet.isPlayerBullet !== other.isPlayerBullet &&
                    bullet.collidesWith(other)) {
                    bullet.destroy();
                    other.destroy();
                    this.createExplosion(
                        (bullet.x + other.x) / 2,
                        (bullet.y + other.y) / 2,
                        'small'
                    );
                }
            });
        });
    }

    createExplosion(x, y, size) {
        const explosion = new Explosion(x, y, size);
        this.engine.addEntity(explosion);
        this.particleSystem.createParticles(x, y, 10, '#FF6347', 0.15);
    }

    handlePowerUpEffect(effect) {
        if (typeof effect === 'string') {
            switch (effect) {
                case 'bomb':
                    // 消灭所有敌人
                    this.enemies.forEach(enemy => {
                        this.createExplosion(enemy.x + 16, enemy.y + 16, 'large');
                        enemy.destroy();
                        this.player.addScore(enemy.points);
                    });
                    this.showMessage('全部消灭!', 2000);
                    break;

                case 'freeze':
                    // 冻结所有敌人
                    this.enemies.forEach(e => e.frozen = true);
                    this.freezeTimer = 5000;
                    this.showMessage('敌人被冻结 5秒!', 2000);
                    break;

                case 'baseShield':
                    // 加固基地
                    this.addBaseShield();
                    this.showMessage('基地防护 10秒!', 2000);
                    break;

                default:
                    this.showMessage(effect, 2000);
            }
        } else {
            this.showMessage(effect, 2000);
        }
        this.updateUI();
    }

    addBaseShield() {
        this.removeBaseShield();

        const base = this.mapManager.base;
        if (!base) return;

        // 在基地周围建立钢墙
        const positions = [
            { x: base.x - 32, y: base.y - 32 },
            { x: base.x, y: base.y - 32 },
            { x: base.x + 32, y: base.y - 32 },
            { x: base.x - 32, y: base.y },
            { x: base.x + 32, y: base.y },
            { x: base.x - 32, y: base.y + 32 },
            { x: base.x, y: base.y + 32 },
            { x: base.x + 32, y: base.y + 32 }
        ];

        positions.forEach(pos => {
            const wall = new SteelWall(pos.x, pos.y);
            this.baseShieldWalls.push(wall);
            this.engine.addEntity(wall);
        });

        this.baseShieldTimer = 10000;
    }

    removeBaseShield() {
        this.baseShieldWalls.forEach(wall => wall.destroy());
        this.baseShieldWalls = [];
    }

    playerDied() {
        this.player.lives--;

        if (this.player.lives > 0) {
            // 重生
            setTimeout(() => {
                this.player.reset(192, 768);
                this.showMessage('重生!', 1500);
            }, 1000);
        } else {
            // 游戏结束
            setTimeout(() => {
                this.gameOver('Game Over!');
            }, 1000);
        }

        this.updateUI();
    }

    checkGameState() {
        // 检查是否所有敌人都被消灭
        if (this.enemies.length === 0 && this.enemyQueue.length === 0) {
            this.levelComplete();
        }

        // 检查基地
        if (this.mapManager.base && !this.mapManager.base.alive) {
            this.gameOver('基地被摧毁!');
        }
    }

    levelComplete() {
        this.state = 'levelComplete';
        this.engine.stop();

        document.getElementById('levelCompleteScreen').style.display = 'flex';
        document.getElementById('completedLevel').textContent = this.currentLevel;
        document.getElementById('levelScore').textContent = this.player.score;
    }

    nextLevel() {
        this.currentLevel++;
        if (this.currentLevel > getTotalLevels()) {
            this.victory();
        } else {
            this.state = 'playing';
            document.getElementById('levelCompleteScreen').style.display = 'none';
            this.loadLevel(this.currentLevel);
            this.engine.start();
        }
    }

    gameOver(reason) {
        if (this.state === 'gameOver') return;

        this.state = 'gameOver';
        this.engine.stop();

        document.getElementById('gameOverScreen').style.display = 'flex';
        document.getElementById('gameOverReason').textContent = reason;
        document.getElementById('finalScore').textContent = this.player?.score || 0;
    }

    victory() {
        this.state = 'victory';
        this.engine.stop();

        document.getElementById('victoryScreen').style.display = 'flex';
        document.getElementById('victoryScore').textContent = this.player?.score || 0;
    }

    togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            this.engine.stop();
            this.showMessage('游戏暂停', 0);
        } else if (this.state === 'paused') {
            this.state = 'playing';
            this.engine.start();
            this.message = '';
        }
    }

    showMessage(msg, duration) {
        this.message = msg;
        this.messageTimer = duration;
    }

    updateUI() {
        // 更新游戏信息显示
        document.getElementById('currentLevel').textContent = this.currentLevel;
        document.getElementById('playerLives').textContent = this.player?.lives || 0;
        document.getElementById('playerScore').textContent = this.player?.score || 0;
        document.getElementById('enemiesLeft').textContent = this.enemies.length + this.enemyQueue.length;

        // 更新消息显示
        const messageEl = document.getElementById('gameMessage');
        if (this.messageTimer > 0) {
            messageEl.textContent = this.message;
            messageEl.style.display = 'block';
        } else {
            messageEl.style.display = 'none';
        }
    }
}

// 初始化游戏
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new TankBattleGame();
});
