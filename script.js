class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = 1000;
        this.canvas.height = 500;

        this.score = 0;
        this.level = 1;
        this.isActive = true;
        this.gameFrame = 0;
        this.obstacles = [];

        // CSS Background Scrolling
        this.bgPosX = 0;
        this.bgSpeed = 4;

        this.player = new Player(this.canvas.height);
        this.init();
    }

    init() {
        $(window).on('keydown', (e) => {
            if (e.code === 'Space') this.player.jump();
        });
        this.loop();
    }

    updateBackground() {
        // Move the background position
        this.bgPosX -= (this.bgSpeed + (this.level * 0.5));
        // Apply it directly to the canvas CSS
        this.canvas.style.backgroundPositionX = this.bgPosX + "px";
    }

    loop() {
        // If game is over, we stop the entire loop
        if (!this.isActive) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.updateBackground();
        
        this.player.update();
        this.player.draw(this.ctx, this.gameFrame);

        // Spawn logic
        if (this.gameFrame % Math.max(120 - (this.level * 10), 60) === 0) {
            this.obstacles.push(new Obstacle(this.canvas.width, this.canvas.height, this.level));
        }

        this.obstacles.forEach((obs, index) => {
            obs.update();
            obs.draw(this.ctx);

            if (this.checkCollision(this.player, obs)) {
                this.gameOver();
            }

            if (obs.x + obs.width < 0) {
                this.obstacles.splice(index, 1);
                this.score++;
                $('#score').text(this.score);
                if (this.score % 10 === 0) this.level++;
                $('#level').text(this.level);
            }
        });

        this.gameFrame++;
        requestAnimationFrame(() => this.loop());
    }

    checkCollision(p, o) {
        const pPadding = 25; 
        const oPadding = 10;
        return (
            p.x + pPadding < o.x + o.width - oPadding &&
            p.x + p.width - pPadding > o.x + oPadding &&
            p.y + pPadding < o.y + o.height - oPadding &&
            p.y + p.height - pPadding > o.y + oPadding
        );
    }

    gameOver() {
        this.isActive = false; // This stops the loop immediately
        $('#msg-overlay').removeClass('hidden');
        $('#status-text').text("GAME OVER! Score: " + this.score);
    }
}

class Player {
    constructor(canvasHeight) {
        this.width = 120;
        this.height = 120;
        this.x = 100;
        this.groundY = canvasHeight - 145; 
        this.y = this.groundY;
        this.vy = 0;
        this.gravity = 1.2;
        this.state = 'run';
        
        this.animations = {
            run: { frames: 20, imgs: [] },
            jump: { frames: 30, imgs: [] }
        };
        this.loadImgs();
    }

    loadImgs() {
        for (let state in this.animations) {
            for (let i = 1; i <= this.animations[state].frames; i++) {
                const img = new Image();
                const prefix = state.charAt(0).toUpperCase() + state.slice(1);
                img.src = `assets/player/${prefix} (${i}).png`;
                this.animations[state].imgs.push(img);
            }
        }
    }

    jump() {
        if (this.y >= this.groundY - 5) {
            this.vy = -22;
            this.state = 'jump';
        }
    }

    update() {
        this.y += this.vy;
        if (this.y < this.groundY) {
            this.vy += this.gravity;
        } else {
            this.y = this.groundY;
            this.vy = 0;
            this.state = 'run';
        }
    }

    draw(ctx, gameFrame) {
        const anim = this.animations[this.state];
        const stagger = 3;
        const frameIndex = Math.floor(gameFrame / stagger) % anim.frames;
        const currentImg = anim.imgs[frameIndex];

        if (currentImg && currentImg.complete) {
            ctx.drawImage(currentImg, this.x, this.y, this.width, this.height);
        }
    }
}

class Obstacle {
    constructor(canvasWidth, canvasHeight, level) {
        this.width = 50;
        this.height = 50;
        this.x = canvasWidth;
        this.y = canvasHeight - 145 + (120 - this.height); 
        this.speed = 6 + (level * 1);
    }

    update() {
        this.x -= this.speed;
    }

    draw(ctx) {
        // Mossy Rock shape
        ctx.fillStyle = "#da0101";
        ctx.beginPath();
        ctx.arc(this.x + 25, this.y + 25, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fffb00";
        ctx.beginPath();
        ctx.arc(this.x + 25, this.y + 30, 18, 0, Math.PI * 2);
        ctx.fill();
    }
}

$(document).ready(() => { new Game(); });