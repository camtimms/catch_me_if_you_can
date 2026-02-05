// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    // Movement physics
    baseSpeed: 2,
    maxSpeed: 10,
    acceleration: 0.5,
    deceleration: 0.95,

    // Cursor detection
    detectionRadius: 150,
    panicRadius: 60,

    // Juke behavior (reduced for easier catching)
    jukeChance: 0.005,
    jukeCooldown: 1000,

    // Bounce
    edgePadding: 10,

    // Future: Shepherd mode
    shepherdMode: false,
    penRect: null,
    hazards: []
};

// ============================================
// STATE
// ============================================
const state = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    lastJukeTime: 0,
    isTrapped: false,
    isCaught: false,
    gameStarted: false
};

const cursor = {
    x: -1000,
    y: -1000
};

// ============================================
// COLLISION DETECTOR
// ============================================
const CollisionDetector = {
    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    },

    getCenter(element) {
        const rect = element.getBoundingClientRect();
        return {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };
    }
};

// ============================================
// PHYSICS ENGINE
// ============================================
class PhysicsEngine {
    constructor(button) {
        this.button = button;
        this.bounds = this.calculateBounds();
    }

    calculateBounds() {
        const rect = this.button.getBoundingClientRect();
        return {
            minX: CONFIG.edgePadding,
            maxX: window.innerWidth - rect.width - CONFIG.edgePadding,
            minY: CONFIG.edgePadding,
            maxY: window.innerHeight - rect.height - CONFIG.edgePadding
        };
    }

    update() {
        if (!state.gameStarted) return;

        // Apply velocity
        state.x += state.vx;
        state.y += state.vy;

        // Handle edge collisions
        this.handleEdgeCollision();

        // Apply position
        this.button.style.left = `${state.x}px`;
        this.button.style.top = `${state.y}px`;
    }

    handleEdgeCollision() {
        const bounds = this.bounds;

        // Bounce off left/right
        if (state.x <= bounds.minX) {
            state.vx = Math.abs(state.vx);
            state.x = bounds.minX;
        } else if (state.x >= bounds.maxX) {
            state.vx = -Math.abs(state.vx);
            state.x = bounds.maxX;
        }

        // Bounce off top/bottom
        if (state.y <= bounds.minY) {
            state.vy = Math.abs(state.vy);
            state.y = bounds.minY;
        } else if (state.y >= bounds.maxY) {
            state.vy = -Math.abs(state.vy);
            state.y = bounds.maxY;
        }
    }

    onResize() {
        this.bounds = this.calculateBounds();
        // Keep button in bounds after resize
        if (state.gameStarted) {
            state.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, state.x));
            state.y = Math.max(this.bounds.minY, Math.min(this.bounds.maxY, state.y));
        }
    }
}

// ============================================
// EVASION SYSTEM
// ============================================
class EvasionSystem {
    constructor(button) {
        this.button = button;
    }

    update() {
        if (!state.gameStarted) return;

        const buttonCenter = CollisionDetector.getCenter(this.button);
        const distance = CollisionDetector.distance(
            buttonCenter.x, buttonCenter.y,
            cursor.x, cursor.y
        );

        if (distance < CONFIG.detectionRadius) {
            this.evade(buttonCenter, distance);
        } else {
            this.relax();
        }

        this.maybeJuke();
    }

    evade(buttonCenter, distance) {
        this.button.classList.add('fleeing');

        // Intensity based on proximity
        const intensity = 1 - (distance / CONFIG.detectionRadius);
        const panicMultiplier = distance < CONFIG.panicRadius ? 1.8 : 1;

        // Direction away from cursor
        const dx = buttonCenter.x - cursor.x;
        const dy = buttonCenter.y - cursor.y;
        const magnitude = Math.sqrt(dx * dx + dy * dy) || 1;

        // Apply evasion force
        const evasionForce = intensity * CONFIG.acceleration * panicMultiplier;
        state.vx += (dx / magnitude) * evasionForce;
        state.vy += (dy / magnitude) * evasionForce;

        this.capSpeed();
    }

    relax() {
        this.button.classList.remove('fleeing');

        // Apply friction
        state.vx *= CONFIG.deceleration;
        state.vy *= CONFIG.deceleration;

        // Maintain minimum speed
        this.ensureMinimumSpeed();
    }

    capSpeed() {
        const currentSpeed = Math.sqrt(state.vx ** 2 + state.vy ** 2);

        if (currentSpeed > CONFIG.maxSpeed) {
            const scale = CONFIG.maxSpeed / currentSpeed;
            state.vx *= scale;
            state.vy *= scale;
        }
    }

    ensureMinimumSpeed() {
        const currentSpeed = Math.sqrt(state.vx ** 2 + state.vy ** 2);

        if (currentSpeed < CONFIG.baseSpeed) {
            const scale = CONFIG.baseSpeed / (currentSpeed || 1);
            state.vx *= scale;
            state.vy *= scale;
        }
    }

    maybeJuke() {
        const now = Date.now();
        if (now - state.lastJukeTime < CONFIG.jukeCooldown) return;

        if (Math.random() < CONFIG.jukeChance) {
            this.performJuke();
            state.lastJukeTime = now;
        }
    }

    performJuke() {
        // Smaller angle change (20-45 degrees) for easier prediction
        const angle = (Math.random() * 25 + 20) * (Math.PI / 180);
        const direction = Math.random() < 0.5 ? 1 : -1;

        const cos = Math.cos(angle * direction);
        const sin = Math.sin(angle * direction);

        const newVx = state.vx * cos - state.vy * sin;
        const newVy = state.vx * sin + state.vy * cos;

        state.vx = newVx;
        state.vy = newVy;

        this.capSpeed();
    }
}

// ============================================
// MAIN GAME
// ============================================
class CatchMeGame {
    constructor() {
        this.button = document.getElementById('loginBtn');
        this.placeholder = document.querySelector('.button-placeholder');
        this.statsDisplay = document.getElementById('statsDisplay');
        this.soundToggle = document.getElementById('soundToggle');
        this.physics = new PhysicsEngine(this.button);
        this.evasion = new EvasionSystem(this.button);
        this.running = true;

        // Initialize scoring and sound
        this.scoreTracker = new ScoreTracker('Evasive Button');
        this.soundEffects = new SoundEffects();

        this.bindEvents();
        this.gameLoop();
        this.startStatsUpdate();
    }

    startGame() {
        if (state.gameStarted) return;

        state.gameStarted = true;

        // Start scoring
        this.scoreTracker.start();

        // Get current button position before changing to absolute
        const buttonRect = this.button.getBoundingClientRect();
        state.x = buttonRect.left;
        state.y = buttonRect.top;

        // Switch button to evasive mode (absolute positioning)
        this.button.classList.remove('login-btn-inline');
        this.button.classList.add('evasive');

        // Set initial position
        this.button.style.left = `${state.x}px`;
        this.button.style.top = `${state.y}px`;

        // Show the placeholder message and stats
        this.placeholder.style.display = 'flex';
        this.statsDisplay.style.display = 'flex';

        // Recalculate bounds now that button is absolute
        this.physics.bounds = this.physics.calculateBounds();

        // Give initial velocity in a random direction
        const angle = Math.random() * Math.PI * 2;
        state.vx = Math.cos(angle) * CONFIG.baseSpeed * 2;
        state.vy = Math.sin(angle) * CONFIG.baseSpeed * 2;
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
            this.physics.onResize();
        });

        // Button click handler
        this.button.addEventListener('click', () => {
            if (!state.gameStarted) {
                // First click - start the evasion game
                this.startGame();
            } else if (!state.isCaught) {
                // Game is running and button was caught!
                this.scoreTracker.incrementAttempts();
                this.onButtonCaught();
            }
        });

        // Sound toggle
        this.soundToggle.addEventListener('click', () => {
            const enabled = this.soundEffects.toggle();
            this.soundToggle.textContent = enabled ? '🔊 Sound ON' : '🔇 Sound OFF';
            this.soundToggle.classList.toggle('muted', !enabled);
        });
    }

    gameLoop() {
        if (!this.running) return;

        this.evasion.update();
        this.physics.update();

        requestAnimationFrame(() => this.gameLoop());
    }

    onButtonCaught() {
        state.isCaught = true;
        this.running = false;
        this.button.textContent = 'You caught me!';
        this.button.classList.remove('fleeing');
        this.button.classList.add('caught');

        // Hide the placeholder
        this.placeholder.style.display = 'none';

        // Complete scoring and play success sound
        const finalScore = this.scoreTracker.complete();
        this.soundEffects.playCatch();

        setTimeout(() => {
            const message = `Victory! Button caught!\n\nStats:\n- Time: ${this.scoreTracker.formatTime(finalScore.time)}\n- Attempts: ${finalScore.attempts}`;
            alert(message);
        }, 500);
    }

    startStatsUpdate() {
        setInterval(() => {
            if (state.gameStarted && !state.isCaught) {
                const stats = this.scoreTracker.getStats();
                this.statsDisplay.textContent = `Time: ${this.scoreTracker.formatTime(stats.time)} | Attempts: ${stats.attempts}`;
            }
        }, 100);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.game = new CatchMeGame();
});
