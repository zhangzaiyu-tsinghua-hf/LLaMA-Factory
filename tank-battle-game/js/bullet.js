// 子弹类
class Bullet extends Sprite {
    constructor(x, y, direction, isPlayerBullet = false, speed = 0.3, power = 1) {
        super(x, y, 6, 6);
        this.direction = direction;
        this.speed = speed;
        this.isPlayerBullet = isPlayerBullet;
        this.power = power;
        this.zIndex = 5;
    }

    update(deltaTime) {
        // 根据方向移动
        switch (this.direction) {
            case 0: this.y -= this.speed * deltaTime; break;
            case 1: this.x += this.speed * deltaTime; break;
            case 2: this.y += this.speed * deltaTime; break;
            case 3: this.x -= this.speed * deltaTime; break;
        }

        // 检查是否出界
        if (this.x < 0 || this.x > 832 || this.y < 0 || this.y > 832) {
            this.destroy();
        }
    }

    render(ctx) {
        // 根据火力等级绘制不同大小的子弹
        const size = 4 + this.power * 1;
        ctx.fillStyle = this.isPlayerBullet ? '#FFD700' : '#FF0000';
        ctx.fillRect(this.x - size / 2 + 3, this.y - size / 2 + 3, size, size);

        // 高级子弹有光晕效果
        if (this.power > 1) {
            ctx.strokeStyle = this.isPlayerBullet ? 'rgba(255, 215, 0, 0.5)' : 'rgba(255, 0, 0, 0.5)';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - size / 2 + 2, this.y - size / 2 + 2, size + 2, size + 2);
        }
    }
}

// 爆炸效果类
class Explosion extends Sprite {
    constructor(x, y, size = 'normal') {
        const sizeMap = {
            'small': 20,
            'normal': 40,
            'large': 60
        };
        const radius = sizeMap[size] || 40;
        super(x - radius, y - radius, radius * 2, radius * 2);

        this.centerX = x;
        this.centerY = y;
        this.radius = radius;
        this.maxRadius = radius;
        this.currentRadius = 0;
        this.particles = [];
        this.duration = 500; // 爆炸持续时间
        this.elapsed = 0;
        this.zIndex = 10;

        // 创建粒子
        const particleCount = size === 'large' ? 20 : size === 'small' ? 8 : 12;
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 / particleCount) * i;
            this.particles.push({
                x: 0,
                y: 0,
                vx: Math.cos(angle) * 0.2,
                vy: Math.sin(angle) * 0.2,
                life: 1.0,
                color: Utils.randomInt(0, 2)
            });
        }
    }

    update(deltaTime) {
        this.elapsed += deltaTime;

        if (this.elapsed >= this.duration) {
            this.destroy();
            return;
        }

        // 更新爆炸圆圈
        const progress = this.elapsed / this.duration;
        this.currentRadius = this.maxRadius * Math.sin(progress * Math.PI);

        // 更新粒子
        for (let particle of this.particles) {
            particle.x += particle.vx * deltaTime;
            particle.y += particle.vy * deltaTime;
            particle.life = 1.0 - progress;
        }
    }

    render(ctx) {
        const progress = this.elapsed / this.duration;
        const alpha = 1.0 - progress;

        // 绘制爆炸圆圈
        ctx.save();
        ctx.globalAlpha = alpha * 0.6;

        // 外圈
        ctx.strokeStyle = '#FF4500';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, this.currentRadius, 0, Math.PI * 2);
        ctx.stroke();

        // 内圈
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, this.currentRadius * 0.7, 0, Math.PI * 2);
        ctx.stroke();

        // 中心闪光
        const gradient = ctx.createRadialGradient(
            this.centerX, this.centerY, 0,
            this.centerX, this.centerY, this.currentRadius * 0.5
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, ' + alpha + ')');
        gradient.addColorStop(0.5, 'rgba(255, 165, 0, ' + alpha * 0.5 + ')');
        gradient.addColorStop(1, 'rgba(255, 69, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, this.currentRadius * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // 绘制粒子
        for (let particle of this.particles) {
            const colors = ['#FF4500', '#FFD700', '#FF6347'];
            ctx.globalAlpha = particle.life;
            ctx.fillStyle = colors[particle.color];
            ctx.fillRect(
                this.centerX + particle.x - 2,
                this.centerY + particle.y - 2,
                4, 4
            );
        }

        ctx.restore();
    }
}

// 特效粒子系统
class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    createParticles(x, y, count, color, speed = 0.1) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.0,
                maxLife: 500 + Math.random() * 500,
                elapsed: 0,
                color: color,
                size: 2 + Math.random() * 3
            });
        }
    }

    update(deltaTime) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            p.elapsed += deltaTime;
            p.life = 1.0 - (p.elapsed / p.maxLife);

            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    render(ctx) {
        for (let p of this.particles) {
            ctx.save();
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
            ctx.restore();
        }
    }
}
