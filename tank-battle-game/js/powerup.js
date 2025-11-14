// 道具基类
class PowerUp extends Sprite {
    constructor(x, y, type) {
        super(x, y, 32, 32);
        this.type = type;
        this.duration = 10000; // 道具存在时间
        this.elapsed = 0;
        this.blinkTimer = 0;
        this.visible = true;
        this.zIndex = 8;
    }

    update(deltaTime) {
        this.elapsed += deltaTime;

        // 快消失时闪烁
        if (this.elapsed > this.duration * 0.7) {
            this.blinkTimer += deltaTime;
            if (this.blinkTimer > 200) {
                this.visible = !this.visible;
                this.blinkTimer = 0;
            }
        }

        // 超时销毁
        if (this.elapsed > this.duration) {
            this.destroy();
        }
    }

    render(ctx) {
        if (!this.visible) return;

        // 绘制道具背景
        const gradient = ctx.createRadialGradient(
            this.x + this.width / 2, this.y + this.height / 2, 0,
            this.x + this.width / 2, this.y + this.height / 2, this.width / 2
        );
        gradient.addColorStop(0, this.getColor());
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 绘制边框
        ctx.strokeStyle = this.getColor();
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);

        // 绘制图标
        this.renderIcon(ctx);
    }

    getColor() {
        return '#FFFFFF';
    }

    renderIcon(ctx) {
        // 子类实现
    }

    applyEffect(player) {
        // 子类实现
    }
}

// 生命道具
class LifePowerUp extends PowerUp {
    constructor(x, y) {
        super(x, y, 'life');
    }

    getColor() {
        return '#FF69B4';
    }

    renderIcon(ctx) {
        ctx.fillStyle = '#FF1493';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♥', this.x + this.width / 2, this.y + this.height / 2);
    }

    applyEffect(player) {
        player.addLife();
        return '获得一条生命!';
    }
}

// 护盾道具
class ShieldPowerUp extends PowerUp {
    constructor(x, y) {
        super(x, y, 'shield');
    }

    getColor() {
        return '#00FFFF';
    }

    renderIcon(ctx) {
        ctx.strokeStyle = '#00CED1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 10, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#00CED1';
        ctx.fillRect(this.x + 14, this.y + 10, 4, 12);
    }

    applyEffect(player) {
        player.addShield(8000);
        return '获得护盾 8秒!';
    }
}

// 火力升级道具
class PowerUpgrade extends PowerUp {
    constructor(x, y) {
        super(x, y, 'power');
    }

    getColor() {
        return '#FFD700';
    }

    renderIcon(ctx) {
        ctx.fillStyle = '#FFA500';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', this.x + this.width / 2, this.y + this.height / 2);
    }

    applyEffect(player) {
        player.upgrade();
        return '火力升级!';
    }
}

// 定时炸弹道具（消灭所有敌人）
class BombPowerUp extends PowerUp {
    constructor(x, y) {
        super(x, y, 'bomb');
    }

    getColor() {
        return '#FF4500';
    }

    renderIcon(ctx) {
        ctx.fillStyle = '#FF6347';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2 + 2, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFD700';
        ctx.fillRect(this.x + 14, this.y + 6, 4, 6);
    }

    applyEffect(player, game) {
        return 'bomb'; // 特殊效果，由游戏主逻辑处理
    }
}

// 时间暂停道具
class FreezePowerUp extends PowerUp {
    constructor(x, y) {
        super(x, y, 'freeze');
    }

    getColor() {
        return '#87CEEB';
    }

    renderIcon(ctx) {
        ctx.strokeStyle = '#4682B4';
        ctx.lineWidth = 2;

        // 画雪花
        const cx = this.x + this.width / 2;
        const cy = this.y + this.height / 2;

        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            const x1 = cx + Math.cos(angle) * 10;
            const y1 = cy + Math.sin(angle) * 10;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(x1, y1);
            ctx.stroke();
        }
    }

    applyEffect(player, game) {
        return 'freeze'; // 特殊效果，由游戏主逻辑处理
    }
}

// 加固基地道具
class BaseShieldPowerUp extends PowerUp {
    constructor(x, y) {
        super(x, y, 'baseShield');
    }

    getColor() {
        return '#32CD32';
    }

    renderIcon(ctx) {
        ctx.fillStyle = '#228B22';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🏰', this.x + this.width / 2, this.y + this.height / 2);
    }

    applyEffect(player, game) {
        return 'baseShield'; // 特殊效果，由游戏主逻辑处理
    }
}

// 道具管理器
class PowerUpManager {
    constructor() {
        this.powerUps = [];
        this.spawnTimer = 0;
        this.spawnInterval = 15000; // 15秒生成一个道具
        this.powerUpTypes = [
            LifePowerUp,
            ShieldPowerUp,
            PowerUpgrade,
            BombPowerUp,
            FreezePowerUp,
            BaseShieldPowerUp
        ];
    }

    update(deltaTime) {
        this.spawnTimer += deltaTime;

        // 清理已销毁的道具
        this.powerUps = this.powerUps.filter(p => !p.destroyed);
    }

    spawnPowerUp(game) {
        if (this.powerUps.length >= 2) return; // 最多同时存在2个道具

        // 随机选择道具类型
        const PowerUpClass = this.powerUpTypes[Utils.randomInt(0, this.powerUpTypes.length - 1)];

        // 随机位置（避开边缘）
        const x = Utils.randomInt(2, 24) * 32;
        const y = Utils.randomInt(2, 24) * 32;

        const powerUp = new PowerUpClass(x, y);
        this.powerUps.push(powerUp);
        game.addEntity(powerUp);

        return powerUp;
    }

    checkCollision(player) {
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            if (player.collidesWith(powerUp)) {
                const effect = powerUp.applyEffect(player);
                powerUp.destroy();
                this.powerUps.splice(i, 1);
                return effect;
            }
        }
        return null;
    }

    reset() {
        this.powerUps.forEach(p => p.destroy());
        this.powerUps = [];
        this.spawnTimer = 0;
    }
}
