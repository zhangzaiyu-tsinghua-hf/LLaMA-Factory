// 游戏引擎核心类
class GameEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        this.running = false;
        this.lastTime = 0;
        this.entities = [];
        this.keys = {};

        // 绑定键盘事件
        this.bindKeyboard();
    }

    bindKeyboard() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            // 防止方向键滚动页面
            if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
    }

    addEntity(entity) {
        this.entities.push(entity);
    }

    removeEntity(entity) {
        const index = this.entities.indexOf(entity);
        if (index > -1) {
            this.entities.splice(index, 1);
        }
    }

    update(deltaTime) {
        // 更新所有实体
        for (let i = this.entities.length - 1; i >= 0; i--) {
            const entity = this.entities[i];
            if (entity.destroyed) {
                this.entities.splice(i, 1);
                continue;
            }
            if (entity.update) {
                entity.update(deltaTime);
            }
        }
    }

    render() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.width, this.height);

        // 渲染所有实体（按层级排序）
        const sorted = [...this.entities].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
        sorted.forEach(entity => {
            if (entity.render) {
                entity.render(this.ctx);
            }
        });
    }

    gameLoop(currentTime) {
        if (!this.running) return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame((time) => this.gameLoop(time));
    }

    start() {
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    stop() {
        this.running = false;
    }
}

// 基础精灵类
class Sprite {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.destroyed = false;
        this.zIndex = 0;
    }

    getBounds() {
        return {
            left: this.x,
            right: this.x + this.width,
            top: this.y,
            bottom: this.y + this.height
        };
    }

    collidesWith(other) {
        const a = this.getBounds();
        const b = other.getBounds();

        return !(a.right < b.left ||
                 a.left > b.right ||
                 a.bottom < b.top ||
                 a.top > b.bottom);
    }

    destroy() {
        this.destroyed = true;
    }
}

// 工具函数
const Utils = {
    // 检测矩形碰撞
    rectCollision(rect1, rect2) {
        return !(rect1.right < rect2.left ||
                 rect1.left > rect2.right ||
                 rect1.bottom < rect2.top ||
                 rect1.top > rect2.bottom);
    },

    // 获取随机整数
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // 获取随机颜色
    randomColor() {
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
};
