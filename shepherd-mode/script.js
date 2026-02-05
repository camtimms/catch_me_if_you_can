// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    // Movement physics
    baseSpeed: 1.5,
    maxSpeed: 8,
    acceleration: 0.4,
    deceleration: 0.92,

    // Cursor detection (sheep flees from cursor)
    detectionRadius: 120,
    panicRadius: 50,

    // Bounce off edges
    edgePadding: 10,

    // Pen detection
    penCaptureThreshold: 30,

    // Hazards
    hazardSpeed: 1,
    hazardDetectionRadius: 60,

    // Multiple sheep
    totalSheep: 2
};

// ============================================
// STATE
// ============================================
const state = {
    gameStarted: false,
    sheepCaptured: 0,
    totalSheep: CONFIG.totalSheep
};

const cursor = {
    x: -1000,
    y: -1000
};

// ============================================
// DOM ELEMENTS
// ============================================
let pen, loginBtn, placeholder, instruction, statsDisplay, soundToggle;
let sheep = [];
let hazards = [];

// ============================================
// UTILITY FUNCTIONS
// ============================================
function distance(x1, y1, x2, y2) {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

function getCenter(element) {
    const rect = element.getBoundingClientRect();
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
    };
}

function getPenRect() {
    const rect = pen.getBoundingClientRect();
    return {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        centerX: rect.left + rect.width / 2,
        centerY: rect.top + rect.height / 2
    };
}

// ============================================
// SHEEP CLASS
// ============================================
class Sheep {
    constructor(id) {
        this.id = id;
        this.element = this.createElement();
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.isCaught = false;
        this.isInPen = false;
        this.bounds = this.calculateBounds();
    }

    createElement() {
        const sheepEl = document.createElement('div');
        sheepEl.className = 'sheep';
        sheepEl.innerHTML = `
            <img src="sheep.jpg" alt="Sheep">
            <span class="sheep-label">Sheep ${this.id}</span>
        `;
        document.body.appendChild(sheepEl);
        return sheepEl;
    }

    calculateBounds() {
        return {
            minX: CONFIG.edgePadding,
            maxX: window.innerWidth - 100 - CONFIG.edgePadding,
            minY: CONFIG.edgePadding,
            maxY: window.innerHeight - 100 - CONFIG.edgePadding
        };
    }

    setPosition(x, y) {
        this.x = x;
        this.y = y;
        this.element.style.left = `${x}px`;
        this.element.style.top = `${y}px`;
    }

    show() {
        this.element.classList.add('active');
    }

    hide() {
        this.element.classList.remove('active');
    }

    update() {
        if (this.isCaught) return;

        const sheepCenter = getCenter(this.element);
        const distToCursor = distance(sheepCenter.x, sheepCenter.y, cursor.x, cursor.y);

        // Check hazard collisions
        this.checkHazardCollisions(sheepCenter);

        if (distToCursor < CONFIG.detectionRadius) {
            this.flee(sheepCenter, distToCursor);
        } else {
            this.relax();
        }

        this.checkPenProximity(sheepCenter);
        this.updatePhysics();
    }

    flee(sheepCenter, dist) {
        this.element.classList.add('fleeing');

        // Intensity based on proximity
        const intensity = 1 - (dist / CONFIG.detectionRadius);
        const panicMultiplier = dist < CONFIG.panicRadius ? 2 : 1;

        // Direction away from cursor
        const dx = sheepCenter.x - cursor.x;
        const dy = sheepCenter.y - cursor.y;
        const magnitude = Math.sqrt(dx * dx + dy * dy) || 1;

        // Apply flee force
        const force = intensity * CONFIG.acceleration * panicMultiplier;
        this.vx += (dx / magnitude) * force;
        this.vy += (dy / magnitude) * force;

        this.capSpeed();
    }

    relax() {
        this.element.classList.remove('fleeing');

        // Apply friction
        this.vx *= CONFIG.deceleration;
        this.vy *= CONFIG.deceleration;

        // Slow to a stop when not being chased
        if (Math.abs(this.vx) < 0.1) this.vx = 0;
        if (Math.abs(this.vy) < 0.1) this.vy = 0;
    }

    capSpeed() {
        const currentSpeed = Math.sqrt(this.vx ** 2 + this.vy ** 2);
        if (currentSpeed > CONFIG.maxSpeed) {
            const scale = CONFIG.maxSpeed / currentSpeed;
            this.vx *= scale;
            this.vy *= scale;
        }
    }

    updatePhysics() {
        // Apply velocity
        this.x += this.vx;
        this.y += this.vy;

        // Handle edge collisions
        const bounds = this.bounds;

        // Bounce off left/right
        if (this.x <= bounds.minX) {
            this.vx = Math.abs(this.vx) * 0.8;
            this.x = bounds.minX;
        } else if (this.x >= bounds.maxX) {
            this.vx = -Math.abs(this.vx) * 0.8;
            this.x = bounds.maxX;
        }

        // Bounce off top/bottom
        if (this.y <= bounds.minY) {
            this.vy = Math.abs(this.vy) * 0.8;
            this.y = bounds.minY;
        } else if (this.y >= bounds.maxY) {
            this.vy = -Math.abs(this.vy) * 0.8;
            this.y = bounds.maxY;
        }

        // Apply position
        this.setPosition(this.x, this.y);
    }

    checkHazardCollisions(sheepCenter) {
        hazards.forEach(hazard => {
            if (!hazard.active) return;

            const hazardCenter = getCenter(hazard.element);
            const dist = distance(sheepCenter.x, sheepCenter.y, hazardCenter.x, hazardCenter.y);

            if (dist < CONFIG.hazardDetectionRadius) {
                this.resetPosition();
                if (window.game && window.game.soundEffects) {
                    window.game.soundEffects.playSheepSound();
                }
            }
        });
    }

    resetPosition() {
        // Reset to center of screen
        this.x = (window.innerWidth - 100) / 2;
        this.y = (window.innerHeight - 100) / 2;
        this.vx = 0;
        this.vy = 0;
        this.setPosition(this.x, this.y);
    }

    checkPenProximity(sheepCenter) {
        const penRect = getPenRect();

        // Check if sheep center is inside pen bounds
        const inPenX = sheepCenter.x >= penRect.left && sheepCenter.x <= penRect.right;
        const inPenY = sheepCenter.y >= penRect.top && sheepCenter.y <= penRect.bottom;

        if (inPenX && inPenY) {
            pen.classList.add('sheep-near');

            // Check if sheep is deep enough in pen (near center)
            const distToCenter = distance(
                sheepCenter.x, sheepCenter.y,
                penRect.centerX, penRect.centerY
            );

            if (distToCenter < CONFIG.penCaptureThreshold && !this.isCaught) {
                this.capture();
            }
        } else {
            // Only remove sheep-near if no sheep are near
            const anySheepNear = sheep.some(s => {
                if (s.isCaught) return false;
                const center = getCenter(s.element);
                const inX = center.x >= penRect.left && center.x <= penRect.right;
                const inY = center.y >= penRect.top && center.y <= penRect.bottom;
                return inX && inY;
            });

            if (!anySheepNear) {
                pen.classList.remove('sheep-near');
            }
        }
    }

    capture() {
        this.isCaught = true;
        this.isInPen = true;
        state.sheepCaptured++;

        this.element.classList.remove('fleeing');
        this.element.classList.add('caught');
        this.element.querySelector('.sheep-label').textContent = 'Captured!';

        if (window.game && window.game.soundEffects) {
            window.game.soundEffects.playCatch();
        }

        if (state.sheepCaptured >= state.totalSheep) {
            setTimeout(() => {
                window.game.onAllSheepCaptured();
            }, 500);
        }
    }
}

// ============================================
// HAZARD CLASS
// ============================================
class Hazard {
    constructor(id, emoji) {
        this.id = id;
        this.emoji = emoji;
        this.element = document.getElementById(`hazard${id}`);
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.active = false;
        this.bounds = this.calculateBounds();

        if (this.element) {
            this.element.textContent = emoji;
        }
    }

    calculateBounds() {
        return {
            minX: CONFIG.edgePadding,
            maxX: window.innerWidth - 40 - CONFIG.edgePadding,
            minY: CONFIG.edgePadding,
            maxY: window.innerHeight - 40 - CONFIG.edgePadding
        };
    }

    start() {
        if (!this.element) return;

        this.active = true;
        this.element.classList.add('active');

        // Random starting position
        this.x = Math.random() * (this.bounds.maxX - this.bounds.minX) + this.bounds.minX;
        this.y = Math.random() * (this.bounds.maxY - this.bounds.minY) + this.bounds.minY;

        // Random velocity
        const angle = Math.random() * Math.PI * 2;
        this.vx = Math.cos(angle) * CONFIG.hazardSpeed;
        this.vy = Math.sin(angle) * CONFIG.hazardSpeed;

        this.setPosition(this.x, this.y);
    }

    setPosition(x, y) {
        if (!this.element) return;
        this.x = x;
        this.y = y;
        this.element.style.left = `${x}px`;
        this.element.style.top = `${y}px`;
    }

    update() {
        if (!this.active || !this.element) return;

        // Move
        this.x += this.vx;
        this.y += this.vy;

        // Bounce off edges
        if (this.x <= this.bounds.minX || this.x >= this.bounds.maxX) {
            this.vx = -this.vx;
            this.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.x));
        }

        if (this.y <= this.bounds.minY || this.y >= this.bounds.maxY) {
            this.vy = -this.vy;
            this.y = Math.max(this.bounds.minY, Math.min(this.bounds.maxY, this.y));
        }

        this.setPosition(this.x, this.y);
    }
}

// ============================================
// MAIN GAME
// ============================================
class ShepherdGame {
    constructor() {
        pen = document.getElementById('pen');
        loginBtn = document.getElementById('loginBtn');
        placeholder = document.getElementById('placeholder');
        instruction = document.getElementById('gameInstruction');
        statsDisplay = document.getElementById('statsDisplay');
        soundToggle = document.getElementById('soundToggle');

        // Initialize scoring and sound
        this.scoreTracker = new ScoreTracker('Shepherd Mode');
        this.soundEffects = new SoundEffects();

        this.running = true;
        this.initializeSheep();
        this.initializeHazards();

        this.bindEvents();
        this.gameLoop();
        this.startStatsUpdate();
    }

    initializeSheep() {
        // Clear any existing sheep
        sheep.forEach(s => {
            if (s.element && s.element.parentNode) {
                s.element.parentNode.removeChild(s.element);
            }
        });
        sheep = [];

        for (let i = 1; i <= CONFIG.totalSheep; i++) {
            const newSheep = new Sheep(i);
            sheep.push(newSheep);
        }
    }

    initializeHazards() {
        hazards = [];
        hazards.push(new Hazard(1, '⚡'));
        hazards.push(new Hazard(2, '🌪️'));
    }

    startGame() {
        if (state.gameStarted) return;

        state.gameStarted = true;
        state.sheepCaptured = 0;
        this.scoreTracker.start();

        // Hide the inline button, show placeholder and stats
        loginBtn.style.display = 'none';
        placeholder.style.display = 'flex';
        statsDisplay.style.display = 'flex';

        // Show game elements
        pen.classList.add('active');
        instruction.classList.add('active');

        // Position and show sheep
        sheep.forEach((s, index) => {
            const startX = (window.innerWidth / (CONFIG.totalSheep + 1)) * (index + 1) - 50;
            const startY = (window.innerHeight / 2) - 50;
            s.setPosition(startX, startY);
            s.show();

            // Give initial random velocity
            const angle = Math.random() * Math.PI * 2;
            s.vx = Math.cos(angle) * CONFIG.baseSpeed;
            s.vy = Math.sin(angle) * CONFIG.baseSpeed;
        });

        // Start hazards after a delay
        setTimeout(() => {
            hazards.forEach(hazard => hazard.start());
        }, 3000);
    }

    bindEvents() {
        // Mouse tracking
        document.addEventListener('mousemove', (e) => {
            cursor.x = e.clientX;
            cursor.y = e.clientY;
        });

        // Touch tracking
        document.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                cursor.x = e.touches[0].clientX;
                cursor.y = e.touches[0].clientY;
            }
        });

        // Window resize
        window.addEventListener('resize', () => {
            sheep.forEach(s => {
                s.bounds = s.calculateBounds();
                if (state.gameStarted && !s.isCaught) {
                    s.x = Math.max(s.bounds.minX, Math.min(s.bounds.maxX, s.x));
                    s.y = Math.max(s.bounds.minY, Math.min(s.bounds.maxY, s.y));
                }
            });

            hazards.forEach(h => {
                h.bounds = h.calculateBounds();
            });
        });

        // Login button click - starts the game
        loginBtn.addEventListener('click', () => {
            this.startGame();
        });

        // Sound toggle
        if (soundToggle) {
            soundToggle.addEventListener('click', () => {
                const enabled = this.soundEffects.toggle();
                soundToggle.textContent = enabled ? '🔊 Sound ON' : '🔇 Sound OFF';
                soundToggle.classList.toggle('muted', !enabled);
            });
        }
    }

    gameLoop() {
        if (!this.running) return;

        if (state.gameStarted) {
            sheep.forEach(s => s.update());
            hazards.forEach(h => h.update());
        }

        requestAnimationFrame(() => this.gameLoop());
    }

    onAllSheepCaptured() {
        pen.classList.remove('sheep-near');
        pen.classList.add('success');

        // Update instruction
        instruction.textContent = 'All sheep captured! Logging in...';
        instruction.classList.add('success');

        // Complete scoring
        const finalScore = this.scoreTracker.complete();
        this.soundEffects.playSuccess();

        setTimeout(() => {
            const message = `Victory! All sheep herded!\n\nStats:\n- Time: ${this.scoreTracker.formatTime(finalScore.time)}\n- Sheep captured: ${state.sheepCaptured}/${state.totalSheep}`;
            alert(message);
        }, 1000);
    }

    startStatsUpdate() {
        setInterval(() => {
            if (state.gameStarted && state.sheepCaptured < state.totalSheep && statsDisplay) {
                const stats = this.scoreTracker.getStats();
                statsDisplay.textContent = `Time: ${this.scoreTracker.formatTime(stats.time)} | Sheep: ${state.sheepCaptured}/${state.totalSheep} captured`;
            }
        }, 1000);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.game = new ShepherdGame();
});