// 坦克基类
class Tank extends Sprite {
    constructor(x, y, isPlayer = false) {
        super(x, y, 32, 32);
        this.isPlayer = isPlayer;
        this.direction = 0; // 0: 上, 1: 右, 2: 下, 3: 左
        this.speed = 0.1;
        this.health = 1;
        this.maxHealth = 1;
        this.lastShootTime = 0;
        this.shootCooldown = 500; // 射击冷却时间(毫秒)
        this.bulletSpeed = 0.3;
        this.bullets = [];
        this.shield = false;
        this.shieldTime = 0;
        this.frozen = false;
        this.powerLevel = 1; // 火力等级

        // 动画相关
        this.animationFrame = 0;
        this.animationTimer = 0;

        // 颜色
        this.color = isPlayer ? '#FFD700' : '#FF4444';
        this.trackColor = isPlayer ? '#FFA500' : '#CC0000';
    }

    update(deltaTime) {
        if (this.frozen) return;

        this.animationTimer += deltaTime;
        if (this.animationTimer > 100) {
            this.animationFrame = (this.animationFrame + 1) % 2;
            this.animationTimer = 0;
        }

        // 更新护盾时间
        if (this.shield) {
            this.shieldTime -= deltaTime;
            if (this.shieldTime <= 0) {
                this.shield = false;
            }
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.direction * Math.PI / 2);

        // 绘制坦克履带
        ctx.fillStyle = this.trackColor;
        ctx.fillRect(-14, -16, 6, 32);
        ctx.fillRect(8, -16, 6, 32);

        // 绘制坦克主体
        ctx.fillStyle = this.color;
        ctx.fillRect(-12, -12, 24, 24);

        // 绘制炮管
        ctx.fillStyle = '#333333';
        ctx.fillRect(-3, -16, 6, 10);

        // 绘制炮塔
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();

        // 绘制星标（表示火力等级）
        if (this.powerLevel > 1) {
            ctx.fillStyle = '#FF0000';
            for (let i = 0; i < this.powerLevel - 1 && i < 3; i++) {
                ctx.fillRect(-8 + i * 6, 8, 4, 4);
            }
        }

        ctx.restore();

        // 绘制护盾
        if (this.shield) {
            ctx.strokeStyle = '#00FFFF';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2,
                    this.width / 2 + 4 + Math.sin(Date.now() / 100) * 2, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 绘制生命值（仅敌方坦克显示）
        if (!this.isPlayer && this.health > 1) {
            ctx.fillStyle = '#FF0000';
            ctx.fillRect(this.x, this.y - 5, this.width, 2);
            ctx.fillStyle = '#00FF00';
            ctx.fillRect(this.x, this.y - 5, this.width * (this.health / this.maxHealth), 2);
        }
    }

    move(dx, dy, obstacles) {
        if (this.frozen) return;

        const newX = this.x + dx;
        const newY = this.y + dy;

        // 检查边界
        if (newX < 0 || newX + this.width > 832 || newY < 0 || newY + this.height > 832) {
            return false;
        }

        // 临时移动以检测碰撞
        const oldX = this.x;
        const oldY = this.y;
        this.x = newX;
        this.y = newY;

        // 检查与障碍物的碰撞
        for (let obstacle of obstacles) {
            if (obstacle !== this && this.collidesWith(obstacle)) {
                this.x = oldX;
                this.y = oldY;
                return false;
            }
        }

        return true;
    }

    shoot(game) {
        const now = Date.now();
        if (now - this.lastShootTime < this.shootCooldown) {
            return null;
        }

        this.lastShootTime = now;

        // 根据方向计算子弹起始位置
        let bulletX = this.x + this.width / 2 - 3;
        let bulletY = this.y + this.height / 2 - 3;

        switch (this.direction) {
            case 0: bulletY = this.y - 6; break;
            case 1: bulletX = this.x + this.width; break;
            case 2: bulletY = this.y + this.height; break;
            case 3: bulletX = this.x - 6; break;
        }

        const bullet = new Bullet(bulletX, bulletY, this.direction,
                                  this.isPlayer, this.bulletSpeed, this.powerLevel);
        this.bullets.push(bullet);
        game.addEntity(bullet);

        return bullet;
    }

    takeDamage(damage = 1) {
        if (this.shield) return false;

        this.health -= damage;
        if (this.health <= 0) {
            this.destroy();
            return true;
        }
        return false;
    }

    addShield(duration = 5000) {
        this.shield = true;
        this.shieldTime = duration;
    }

    upgrade() {
        this.powerLevel = Math.min(this.powerLevel + 1, 4);
        this.shootCooldown = Math.max(300, this.shootCooldown - 50);
    }
}

// 玩家坦克
class PlayerTank extends Tank {
    constructor(x, y) {
        super(x, y, true);
        this.health = 3;
        this.maxHealth = 3;
        this.speed = 0.15;
        this.lives = 3;
        this.score = 0;
        this.shootCooldown = 400;
    }

    handleInput(keys, deltaTime, obstacles, game) {
        if (this.frozen) return;

        let moved = false;
        let newDirection = this.direction;

        // 方向控制
        if (keys['ArrowUp'] || keys['w'] || keys['W']) {
            newDirection = 0;
            moved = this.move(0, -this.speed * deltaTime, obstacles);
        } else if (keys['ArrowDown'] || keys['s'] || keys['S']) {
            newDirection = 2;
            moved = this.move(0, this.speed * deltaTime, obstacles);
        } else if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
            newDirection = 3;
            moved = this.move(-this.speed * deltaTime, 0, obstacles);
        } else if (keys['ArrowRight'] || keys['d'] || keys['D']) {
            newDirection = 1;
            moved = this.move(this.speed * deltaTime, 0, obstacles);
        }

        this.direction = newDirection;

        // 射击
        if (keys[' '] || keys['j'] || keys['J']) {
            this.shoot(game);
        }
    }

    addLife() {
        this.lives++;
    }

    addScore(points) {
        this.score += points;
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.health = this.maxHealth;
        this.direction = 0;
        this.shield = false;
        this.frozen = false;
        this.addShield(3000); // 重生后3秒护盾
    }
}

// 敌方坦克
class EnemyTank extends Tank {
    constructor(x, y, type = 'normal') {
        super(x, y, false);
        this.type = type;
        this.aiTimer = 0;
        this.aiChangeInterval = 2000;
        this.aiAction = 'move';
        this.targetDirection = Utils.randomInt(0, 3);
        this.stuckTimer = 0;
        this.lastPosition = { x: this.x, y: this.y };

        // 根据类型设置属性
        switch (type) {
            case 'fast':
                this.speed = 0.15;
                this.color = '#FF69B4';
                this.trackColor = '#FF1493';
                this.shootCooldown = 800;
                this.points = 200;
                break;
            case 'heavy':
                this.speed = 0.06;
                this.health = 3;
                this.maxHealth = 3;
                this.color = '#4169E1';
                this.trackColor = '#0000CD';
                this.shootCooldown = 600;
                this.points = 300;
                break;
            case 'boss':
                this.speed = 0.08;
                this.health = 5;
                this.maxHealth = 5;
                this.color = '#8B008B';
                this.trackColor = '#4B0082';
                this.shootCooldown = 400;
                this.points = 500;
                this.powerLevel = 2;
                break;
            default: // normal
                this.speed = 0.1;
                this.color = '#FF4444';
                this.trackColor = '#CC0000';
                this.shootCooldown = 1000;
                this.points = 100;
        }
    }

    update(deltaTime) {
        super.update(deltaTime);
        if (this.frozen) return;

        this.aiTimer += deltaTime;

        // 检查是否卡住
        const distMoved = Math.abs(this.x - this.lastPosition.x) + Math.abs(this.y - this.lastPosition.y);
        if (distMoved < 0.1) {
            this.stuckTimer += deltaTime;
            if (this.stuckTimer > 500) {
                this.targetDirection = Utils.randomInt(0, 3);
                this.stuckTimer = 0;
            }
        } else {
            this.stuckTimer = 0;
            this.lastPosition = { x: this.x, y: this.y };
        }

        // AI决策
        if (this.aiTimer > this.aiChangeInterval) {
            this.aiTimer = 0;
            this.makeDecision();
        }
    }

    makeDecision() {
        // 70%概率移动，30%概率射击
        if (Math.random() > 0.3) {
            this.aiAction = 'move';
            this.targetDirection = Utils.randomInt(0, 3);
        } else {
            this.aiAction = 'shoot';
        }
    }

    performAI(deltaTime, obstacles, game, player) {
        if (this.frozen) return;

        // 随机朝玩家方向射击
        if (Math.random() < 0.002 && player && !player.destroyed) {
            const dx = player.x - this.x;
            const dy = player.y - this.y;

            if (Math.abs(dx) > Math.abs(dy)) {
                this.direction = dx > 0 ? 1 : 3;
            } else {
                this.direction = dy > 0 ? 2 : 0;
            }
        }

        // 执行移动
        this.direction = this.targetDirection;
        let dx = 0, dy = 0;

        switch (this.direction) {
            case 0: dy = -this.speed * deltaTime; break;
            case 1: dx = this.speed * deltaTime; break;
            case 2: dy = this.speed * deltaTime; break;
            case 3: dx = -this.speed * deltaTime; break;
        }

        const moved = this.move(dx, dy, obstacles);

        // 如果移动失败，换个方向
        if (!moved) {
            this.targetDirection = Utils.randomInt(0, 3);
        }

        // 随机射击
        if (Math.random() < 0.003) {
            this.shoot(game);
        }
    }
}
