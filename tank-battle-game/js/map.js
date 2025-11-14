// 地图块基类
class MapTile extends Sprite {
    constructor(x, y, type) {
        super(x, y, 32, 32);
        this.type = type;
        this.destructible = false;
        this.passable = false;
        this.blocksBullets = true;
        this.zIndex = 1;
    }
}

// 砖墙
class BrickWall extends MapTile {
    constructor(x, y) {
        super(x, y, 'brick');
        this.destructible = true;
        this.health = 1;
    }

    render(ctx) {
        // 绘制砖墙纹理
        ctx.fillStyle = '#CD853F';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 绘制砖块图案
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 1;

        // 横线
        for (let i = 0; i <= 4; i++) {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y + i * 8);
            ctx.lineTo(this.x + this.width, this.y + i * 8);
            ctx.stroke();
        }

        // 竖线（交错）
        for (let row = 0; row < 4; row++) {
            const offset = (row % 2) * 16;
            for (let col = 0; col < 2; col++) {
                const x = this.x + offset + col * 16;
                ctx.beginPath();
                ctx.moveTo(x, this.y + row * 8);
                ctx.lineTo(x, this.y + (row + 1) * 8);
                ctx.stroke();
            }
        }
    }

    takeDamage() {
        this.health--;
        if (this.health <= 0) {
            this.destroy();
            return true;
        }
        return false;
    }
}

// 钢墙
class SteelWall extends MapTile {
    constructor(x, y) {
        super(x, y, 'steel');
        this.destructible = false;
    }

    render(ctx) {
        // 绘制钢墙
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 绘制金属纹理
        ctx.fillStyle = '#A9A9A9';
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if ((i + j) % 2 === 0) {
                    ctx.fillRect(this.x + i * 8, this.y + j * 8, 8, 8);
                }
            }
        }

        // 高光效果
        ctx.strokeStyle = '#E8E8E8';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x + 1, this.y + 1, this.width - 2, this.height - 2);
    }
}

// 水域
class Water extends MapTile {
    constructor(x, y) {
        super(x, y, 'water');
        this.passable = false;
        this.blocksBullets = false;
        this.animationFrame = 0;
        this.animationTimer = 0;
    }

    update(deltaTime) {
        this.animationTimer += deltaTime;
        if (this.animationTimer > 300) {
            this.animationFrame = (this.animationFrame + 1) % 4;
            this.animationTimer = 0;
        }
    }

    render(ctx) {
        // 绘制水面
        ctx.fillStyle = '#1E90FF';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 绘制波纹
        const offset = this.animationFrame * 2;
        ctx.strokeStyle = '#4169E1';
        ctx.lineWidth = 1;

        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y + i * 8 + offset);
            ctx.lineTo(this.x + this.width, this.y + i * 8 + offset);
            ctx.stroke();
        }

        // 水面反光
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(this.x, this.y, this.width, 4);
    }
}

// 草地（坦克和子弹可以穿过，但草地遮挡视野）
class Grass extends MapTile {
    constructor(x, y) {
        super(x, y, 'grass');
        this.passable = true;
        this.blocksBullets = false;
        this.zIndex = 15; // 高层级，遮挡坦克
    }

    render(ctx) {
        // 绘制草地背景
        ctx.fillStyle = '#228B22';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 绘制草丛
        ctx.fillStyle = '#32CD32';
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                if (Math.random() > 0.5) {
                    const px = this.x + i * 4 + Math.random() * 2;
                    const py = this.y + j * 4 + Math.random() * 2;
                    ctx.fillRect(px, py, 2, 2);
                }
            }
        }
    }
}

// 冰面（坦克在上面会滑动）
class Ice extends MapTile {
    constructor(x, y) {
        super(x, y, 'ice');
        this.passable = true;
        this.blocksBullets = false;
    }

    render(ctx) {
        // 绘制冰面
        ctx.fillStyle = '#E0FFFF';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 绘制冰纹
        ctx.strokeStyle = '#B0E0E6';
        ctx.lineWidth = 1;

        // 对角线
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(this.x + this.width, this.y);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.stroke();
    }
}

// 基地
class Base extends MapTile {
    constructor(x, y) {
        super(x, y, 'base');
        this.destructible = true;
        this.alive = true;
        this.width = 32;
        this.height = 32;
    }

    render(ctx) {
        if (!this.alive) {
            // 被摧毁的基地
            ctx.fillStyle = '#8B0000';
            ctx.fillRect(this.x, this.y, this.width, this.height);

            // 绘制裂纹
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x + this.width, this.y + this.height);
            ctx.moveTo(this.x + this.width, this.y);
            ctx.lineTo(this.x, this.y + this.height);
            ctx.stroke();
        } else {
            // 正常基地
            // 外墙
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(this.x, this.y, this.width, this.height);

            // 内部
            ctx.fillStyle = '#FFA500';
            ctx.fillRect(this.x + 4, this.y + 4, this.width - 8, this.height - 8);

            // 旗帜
            ctx.fillStyle = '#FF0000';
            ctx.fillRect(this.x + 12, this.y + 8, 8, 12);

            // 旗杆
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x + 14, this.y + 8, 2, 16);

            // 星星
            ctx.fillStyle = '#FFFF00';
            ctx.beginPath();
            ctx.arc(this.x + 16, this.y + 14, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    takeDamage() {
        this.alive = false;
        return true;
    }
}

// 地图管理器
class MapManager {
    constructor() {
        this.tiles = [];
        this.base = null;
        this.gridSize = 32;
        this.mapWidth = 26; // 26格宽
        this.mapHeight = 26; // 26格高
    }

    loadMap(mapData) {
        this.tiles = [];

        for (let row = 0; row < mapData.length; row++) {
            for (let col = 0; col < mapData[row].length; col++) {
                const x = col * this.gridSize;
                const y = row * this.gridSize;
                const tile = mapData[row][col];

                let mapTile = null;

                switch (tile) {
                    case 'B': // 砖墙
                        mapTile = new BrickWall(x, y);
                        break;
                    case 'S': // 钢墙
                        mapTile = new SteelWall(x, y);
                        break;
                    case 'W': // 水
                        mapTile = new Water(x, y);
                        break;
                    case 'G': // 草
                        mapTile = new Grass(x, y);
                        break;
                    case 'I': // 冰
                        mapTile = new Ice(x, y);
                        break;
                    case 'H': // 基地
                        mapTile = new Base(x, y);
                        this.base = mapTile;
                        break;
                }

                if (mapTile) {
                    this.tiles.push(mapTile);
                }
            }
        }
    }

    getTiles() {
        return this.tiles;
    }

    getObstacles() {
        return this.tiles.filter(tile => !tile.passable);
    }

    update(deltaTime) {
        this.tiles.forEach(tile => {
            if (tile.update) {
                tile.update(deltaTime);
            }
        });
    }

    render(ctx) {
        this.tiles.forEach(tile => {
            if (tile.render) {
                tile.render(ctx);
            }
        });
    }
}
