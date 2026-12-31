// Gridoria Core Game Engine v6 — Optimized, Robust & Crash-Proof Edition
// 🧪 TEST SWITCH: Set to false before App Store / Play Store production submission!
const GRIDORIA_TEST_UNLOCK_ALL_COSMETICS = false;
class GridoriaGame {
    constructor() {
        this.COLS = 5;
        this.ROWS = 6;
        this.grid = Array(this.ROWS).fill(null).map(() => Array(this.COLS).fill(0));
        this.iceGrid = Array(this.ROWS).fill(null).map(() => Array(this.COLS).fill(0));

        this.score = 0;
        this.highScore = 0;
        this.gems = 0;
        this.bestTile = 1024;
        this.comboMeter = 0;
        this.comboMultiplier = 1;
        this.mergedThisTurn = false;
        this.mergesThisTurn = 0;
        this.comboFireUntil = 0;
        this._feverInterval = null;
        this._feverSecsLeft = 0;

        this.missionProgress = { merges: 0, maxTile: 0, score: 0, claimed: [], notified: [] };
        this.unlockedThemes = ['forest', 'walnut', 'wood'];
        this.unlockedBgs = ['forest', 'walnut', 'wood'];
        this.currentTheme = 'forest';
        this.currentBgTheme = 'forest';
        this.currentColorPalette = 'default';

        this.currentShooterVal = 2;
        this.nextShooterVal = 4;
        this.selectedCol = 2; // middle column default

        this.tilesSpawnedSinceLastFrozen = 0;
        this.nextFrozenSpawnInterval = 12 + Math.floor(Math.random() * 4);
        this.recentSpawnedVals = [];

        this.currentTargetGoal = parseInt(this.safeGet('gridoria_target_goal') || '256', 10);

        this.previousState = null;
        this.isAnimating = false;
        this.isGameOver = false;
        this.animSafetyTimer = null;
        this.hasSavedActiveGame = false;

        if (window.i18n && typeof window.i18n.init === 'function') {
            window.i18n.init();
        }

        this.initDOM();
        if (typeof powerups !== 'undefined' && powerups.createBoardShield) {
            powerups.createBoardShield();
        }
        this.loadSavedData();
        this.initInitialBoard();
        this.bindEvents();
        this.updateSettingsQuickTogglesUI();
        this.updateUI();
        this.showMainMenu();
        this.setupLifecycleListeners();
        setTimeout(() => this.submitScoreToFirebase(), 2500);
        if (window.NativeBridge && typeof window.NativeBridge.scheduleDailyNotification === 'function') {
            try {
                window.NativeBridge.scheduleDailyNotification();
            } catch (e) {}
        }
    }

    // ── Safe LocalStorage Helpers ─────────────────────────────────────
    safeGet(key, fallback = null) {
        try {
            const val = localStorage.getItem(key);
            return val !== null ? val : fallback;
        } catch (e) {
            console.warn('LocalStorage get error:', e);
            return fallback;
        }
    }

    safeSet(key, value) {
        try {
            localStorage.setItem(key, String(value));
        } catch (e) {
            console.warn('LocalStorage set error:', e);
        }
    }

    safeRemove(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.warn('LocalStorage remove error:', e);
        }
    }

    initDOM() {
        this.gridBoardEl = document.getElementById('grid-board');
        this.columnIndicators = document.querySelectorAll('.col-indicator');
        this.currentShooterEl = document.getElementById('shooter-current');
        this.nextShooterValEl = document.getElementById('next-tile-val');

        this.scoreEl = document.getElementById('current-score');
        this.highScoreEl = document.getElementById('high-score');
        this.gemsEl = document.getElementById('diamond-count');
        this.statusEl = document.getElementById('play-status-text');
        this.nextTileEl = document.getElementById('next-tile');

        // Create 35 cells inside grid board (7 rows x 5 cols)
        if (this.gridBoardEl) {
            this.gridBoardEl.innerHTML = '';
            for (let r = 0; r < this.ROWS; r++) {
                for (let c = 0; c < this.COLS; c++) {
                    const cell = document.createElement('div');
                    cell.className = 'grid-cell';
                    cell.dataset.row = r;
                    cell.dataset.col = c;
                    this.gridBoardEl.appendChild(cell);
                }
            }
        }
    }

    loadSavedData() {
        // 🧹 Yeni kurulum ve temiz başlangıç için eski takılı kalmış rekor puanı (107.244) sıfırla
        const hasResetStuckHighScore = this.safeGet('gridoria_has_reset_highscore_v4');
        if (!hasResetStuckHighScore) {
            this.safeRemove('gridoria_highscore');
            this.safeRemove('gridoria_active_game');
            this.safeSet('gridoria_has_reset_highscore_v4', 'true');
        }

        const savedHigh = this.safeGet('gridoria_highscore');
        this.highScore = savedHigh ? (parseInt(savedHigh, 10) || 0) : 0;

        const hasReceivedWelcome = this.safeGet('gridoria_has_received_welcome_bonus');
        if (!hasReceivedWelcome) {
            this.gems = 30;
            this.safeSet('gridoria_gems', '30');
            if (typeof powerups !== 'undefined') {
                powerups.addFreeCount('hammer', 1);
                powerups.addFreeCount('bomb', 1);
                powerups.addFreeCount('swap', 1);
                powerups.addFreeCount('undo', 1);
            }
            this.safeSet('gridoria_has_received_welcome_bonus', 'true');
        } else {
            const savedGems = this.safeGet('gridoria_gems');
            this.gems = savedGems !== null ? Math.max(0, parseInt(savedGems, 10)) : 30;
            this.safeSet('gridoria_gems', String(this.gems));
        }

        const savedBest = this.safeGet('gridoria_best_tile');
        this.bestTile = savedBest ? (parseInt(savedBest, 10) || 1024) : 1024;

        const today = new Date().toISOString().slice(0, 10);
        const savedMissions = this.safeGet('gridoria_missions');
        if (savedMissions) {
            try {
                this.missionProgress = JSON.parse(savedMissions);
            } catch (e) {
                this.missionProgress = { merges: 0, maxTile: 0, score: 0, claimed: [], notified: [] };
            }
        }
        if (this.missionProgress.day !== today) {
            this.missionProgress = { day: today, merges: 0, maxTile: 0, score: 0, claimed: [], notified: [] };
        }
        if (!Array.isArray(this.missionProgress.notified)) this.missionProgress.notified = [];
        if (!Array.isArray(this.missionProgress.claimed)) this.missionProgress.claimed = [];

        const savedUsername = this.safeGet('gridoria_username');
        if (!savedUsername) {
            const randomCode = Math.floor(1000 + Math.random() * 9000);
            this.username = `Misafir_${randomCode}`;
            this.safeSet('gridoria_username', this.username);
        } else {
            this.username = savedUsername;
        }

        const savedAvatar = this.safeGet('gridoria_avatar');
        this.userAvatar = savedAvatar || '🧙‍♂️';

        const savedHasSetup = this.safeGet('gridoria_has_setup_profile');
        this.hasSetupProfile = savedHasSetup === 'true';
        this.selectedAvatarTemp = this.userAvatar;

        const savedGameOverCount = this.safeGet('gridoria_gameover_count');
        this.gameOverCount = parseInt(savedGameOverCount || '0', 10);

        // 🌲 Orman Teması (Forest) & Varsayılan Renk Paleti (Default) Kesin Başlangıç:
        const hasEnforcedForest = this.safeGet('gridoria_has_enforced_forest_v3');
        if (!hasEnforcedForest) {
            this.safeSet('gridoria_bg_theme', 'forest');
            this.safeSet('gridoria_theme', 'forest');
            this.safeSet('gridoria_color_palette', 'default');
            this.safeSet('gridoria_has_enforced_forest_v3', 'true');
        }

        this.currentBgTheme = this.safeGet('gridoria_bg_theme') || 'forest';
        this.currentTheme = this.currentBgTheme;
        this.currentColorPalette = this.safeGet('gridoria_color_palette') || 'default';

        document.body.dataset.bgTheme = this.currentBgTheme;
        document.body.dataset.theme = this.currentBgTheme;
        document.body.dataset.colorPalette = this.currentColorPalette;

        this.isVip = this.safeGet('gridoria_is_vip') === 'true';
        this.nextTilePeekUntil = parseInt(this.safeGet('gridoria_next_peek_until') || '0', 10);
        this.updateBannerVisibility();
        this.initSplashScreen();
        this.initMenuDemoAnimation();
        this.initPeekTimerLoop();

        // 🎨 Sadece Orman (forest) ve Ahşap (walnut/wood) varsayılan olarak açıktır. Diğerleri 250 elmastır.
        const hasEnforcedOnlyWoodAndForest = this.safeGet('gridoria_theme_lock_v5_enforced');
        if (!hasEnforcedOnlyWoodAndForest) {
            this.unlockedBgs = ['forest', 'walnut', 'wood'];
            this.safeSet('gridoria_unlocked_bgs', JSON.stringify(this.unlockedBgs));
            this.safeSet('gridoria_theme_lock_v5_enforced', 'true');
        } else {
            const savedUnlocked = this.safeGet('gridoria_unlocked_bgs');
            if (savedUnlocked) {
                try {
                    const parsed = JSON.parse(savedUnlocked);
                    this.unlockedBgs = Array.isArray(parsed) 
                        ? Array.from(new Set(['forest', 'walnut', 'wood', ...parsed]))
                        : ['forest', 'walnut', 'wood'];
                } catch (e) {
                    this.unlockedBgs = ['forest', 'walnut', 'wood'];
                }
            } else {
                this.unlockedBgs = ['forest', 'walnut', 'wood'];
            }
        }
        this.unlockedThemes = this.unlockedBgs;

        if (this.currentBgTheme === 'custom') {
            this.applyCustomBgPhoto();
        }
        this.updateCustomBgCardPreview();
        this.updateThemeCardsUI();

        // 🎨 Renk Paletleri: İlk 3 tanesi ücretsizdir (default, fluffy, ebonygold). Diğerleri 250 elmastır.
        const defaultPalettes = ['default', 'fluffy', 'ebonygold'];
        const savedUnlockedPalettes = this.safeGet('gridoria_unlocked_palettes_v3');
        if (!savedUnlockedPalettes) {
            this.unlockedPalettes = [...defaultPalettes];
            this.safeSet('gridoria_unlocked_palettes_v3', JSON.stringify(this.unlockedPalettes));
        } else {
            try {
                const parsed = JSON.parse(savedUnlockedPalettes);
                this.unlockedPalettes = Array.isArray(parsed) 
                    ? Array.from(new Set([...defaultPalettes, ...parsed]))
                    : [...defaultPalettes];
            } catch (e) {
                this.unlockedPalettes = [...defaultPalettes];
            }
        }
        defaultPalettes.forEach(p => {
            if (!this.unlockedPalettes.includes(p)) this.unlockedPalettes.push(p);
        });

        this.updatePaletteCardsUI();

        // 🧹 Eski takılı kalmış aktif oyunu ve skoru kesin olarak sıfırla (0 puandan ve boş tahtadan başla)
        const hasClearedStuckGame = this.safeGet('gridoria_has_cleared_stuck_v2');
        if (!hasClearedStuckGame) {
            this.safeRemove('gridoria_active_game');
            this.safeSet('gridoria_has_cleared_stuck_v2', 'true');
        }

        this.hasSavedActiveGame = false;
        this.score = 0;
        this.grid = Array(this.ROWS).fill(null).map(() => Array(this.COLS).fill(0));
        this.iceGrid = Array(this.ROWS).fill(null).map(() => Array(this.COLS).fill(0));
        this.currentShooterVal = 2;
        this.nextShooterVal = 4;
        this.comboMeter = 0;
        this.comboMultiplier = 1;
    }

    updateBannerVisibility() {
        const bannerContainer = document.getElementById('banner-ad-container');
        if (bannerContainer) {
            bannerContainer.style.display = 'none';
        }

        if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.setBannerVisible === 'function') {
            NativeBridge.setBannerVisible(false);
        } else if (window.AndroidBridge && typeof window.AndroidBridge.setBannerVisible === 'function') {
            try {
                window.AndroidBridge.setBannerVisible(false);
            } catch (e) {}
        }
    }

    initSplashScreen() {
        const splash = document.getElementById('splash-screen');
        if (!splash) return;

        // Auto fade out splash screen after loading animation (2.0s)
        const hideTimeout = setTimeout(() => {
            splash.classList.add('fade-out');
            setTimeout(() => {
                if (splash && splash.parentNode) splash.remove();
            }, 650);
        }, 2000);

        // Allow instant skip on user tap
        splash.addEventListener('click', () => {
            clearTimeout(hideTimeout);
            splash.classList.add('fade-out');
            setTimeout(() => {
                if (splash && splash.parentNode) splash.remove();
            }, 650);
        });
    }

    saveActiveGameState() {
        if (this.isGameOver) {
            this.clearActiveGameState();
            return;
        }
        this.compactAllColumns();
        const hasTiles = this.grid.some(row => row.some(val => val > 0));
        if (hasTiles || this.score > 0) {
            const maxOnBoard = this.getMaxTileOnBoard();
            const activeState = {
                grid: this.grid,
                iceGrid: this.iceGrid,
                score: this.score,
                currentShooterVal: this.currentShooterVal,
                nextShooterVal: this.nextShooterVal,
                comboMeter: this.comboMeter,
                comboMultiplier: this.comboMultiplier,
                maxTile: maxOnBoard
            };
            this.safeSet('gridoria_active_game', JSON.stringify(activeState));
        }
    }

    clearActiveGameState() {
        this.hasSavedActiveGame = false;
        this.safeRemove('gridoria_active_game');
    }

    getActiveGameState() {
        const saved = this.safeGet('gridoria_active_game');
        if (!saved) return null;
        try {
            return JSON.parse(saved);
        } catch (e) {
            return null;
        }
    }

    saveData() {
        this.safeSet('gridoria_highscore', this.highScore.toString());
        this.safeSet('gridoria_gems', this.gems.toString());
        this.safeSet('gridoria_best_tile', this.bestTile.toString());
        this.safeSet('gridoria_missions', JSON.stringify(this.missionProgress));
        this.safeSet('gridoria_themes', JSON.stringify(this.unlockedThemes));
        this.safeSet('gridoria_theme', this.currentTheme);
        this.saveActiveGameState();
    }

    setupLifecycleListeners() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.saveActiveGameState();
            }
        });
        window.addEventListener('pagehide', () => {
            this.saveActiveGameState();
        });
    }

    initInitialBoard() {
        this.grid = Array(this.ROWS).fill(null).map(() => Array(this.COLS).fill(0));
        this.iceGrid = Array(this.ROWS).fill(null).map(() => Array(this.COLS).fill(0));
        this.currentShooterVal = 2;
        this.nextShooterVal = 4;

        this.compactAllColumns();
        this.renderGrid();
        this.updateShooterTiles();
        this.highlightColumn(this.selectedCol);
    }

    getCellElement(row, col) {
        if (!this.gridBoardEl) return null;
        return this.gridBoardEl.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    }

    renderGrid() {
        this.compactAllColumns();
        const maxBoardTile = this.getMaxTileOnBoard();

        for (let r = 0; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                const cell = this.getCellElement(r, c);
                if (!cell) continue;

                const rawVal = this.grid[r][c];
                let tile = cell.querySelector('.tile');

                if (rawVal === 0) {
                    if (tile) {
                        tile.remove();
                    }
                } else {
                    const isFrozen = rawVal < 0;
                    const val = Math.abs(rawVal);
                    const isMaxCrownTile = val === maxBoardTile && val >= 16;
                    const hp = isFrozen ? (this.iceGrid[r][c] || 3) : 0;
                    const kClass = val >= 1000 ? ` val-${this.formatTileVal(val).toLowerCase()}` : '';
                    const baseClassName = `tile val-${val}${kClass}${isFrozen ? ` is-frozen ice-hp-${hp}` : ''}${isMaxCrownTile ? ' is-king-crown' : ''}`;
                    const displayVal = this.formatTileVal(val);

                    let targetInner = '';
                    if (isFrozen) {
                        const dots = '❄️'.repeat(hp);
                        targetInner = `${isMaxCrownTile ? '<span class="king-crown-badge">👑</span>' : ''}<span class="tile-number">${displayVal}</span><span class="ice-hp-dots">${dots}</span>`;
                    } else {
                        targetInner = `${isMaxCrownTile ? '<span class="king-crown-badge">👑</span>' : ''}<span class="tile-number">${displayVal}</span>`;
                    }

                    if (!tile) {
                        tile = document.createElement('div');
                        tile.className = baseClassName;
                        tile.innerHTML = targetInner;
                        cell.appendChild(tile);
                    } else {
                        // Sürükleme veya birleşme kalıntısı olan inline transformları sıfırla
                        if (!tile.classList.contains('sliding-merge')) {
                            tile.style.transform = '';
                            tile.style.opacity = '';
                            tile.style.visibility = '';
                            tile.style.display = '';
                            tile.style.borderRadius = '';
                        }
                        const isJelly = tile.classList.contains('tile-water-drop');
                        tile.className = isJelly ? `${baseClassName} tile-water-drop` : baseClassName;
                        if (tile.innerHTML !== targetInner) {
                            tile.innerHTML = targetInner;
                        }
                    }
                }
            }
        }
    }

    highlightColumn(col) {
        if (this.selectedCol === col) return;
        this.selectedCol = col;

        // Bottom line indicators
        if (this.columnIndicators) {
            for (let i = 0; i < this.columnIndicators.length; i++) {
                this.columnIndicators[i].classList.toggle('active', i === col);
            }
        }

        // Full Vertical Column Track Shaded Highlight
        if (this.gridBoardEl) {
            const allCells = this.gridBoardEl.querySelectorAll('.grid-cell');
            const landingRow = this.getLandingRow(col);
            for (let i = 0; i < allCells.length; i++) {
                const cell = allCells[i];
                const cellCol = parseInt(cell.dataset.col, 10);
                const isCurrentCol = cellCol === col;
                cell.classList.toggle('col-highlight', isCurrentCol);
                if (isCurrentCol && landingRow !== -1 && parseInt(cell.dataset.row, 10) === landingRow && this.grid[landingRow][col] === 0) {
                    cell.classList.add('landing-preview');
                } else {
                    cell.classList.remove('landing-preview');
                }
            }
        }
    }

    compactAllColumns() {
        for (let c = 0; c < this.COLS; c++) {
            const nonZeroTiles = [];
            const nonZeroIce = [];
            for (let r = 0; r < this.ROWS; r++) {
                if (this.grid[r][c] !== 0) {
                    nonZeroTiles.push(this.grid[r][c]);
                    nonZeroIce.push((this.iceGrid && this.iceGrid[r] && this.iceGrid[r][c]) ? this.iceGrid[r][c] : 0);
                }
            }
            for (let r = 0; r < this.ROWS; r++) {
                if (r < nonZeroTiles.length) {
                    this.grid[r][c] = nonZeroTiles[r];
                    if (this.iceGrid && this.iceGrid[r]) this.iceGrid[r][c] = nonZeroIce[r];
                } else {
                    this.grid[r][c] = 0;
                    if (this.iceGrid && this.iceGrid[r]) this.iceGrid[r][c] = 0;
                }
            }
        }
    }

    getLandingRow(col) {
        this.compactAllColumns();
        for (let r = 0; r < this.ROWS; r++) {
            if (this.grid[r][col] === 0) return r;
        }
        return -1;
    }

    bindEvents() {
        let activeTouch = false;
        let suppressClickUntil = 0;
        let cachedBoardRect = null;
        let cachedShooterRect = null;
        let rafDragId = null;
        let pendingDrag = null;

        const refreshBoardMetrics = () => {
            if (this.gridBoardEl) {
                cachedBoardRect = this.gridBoardEl.getBoundingClientRect();
            }
            if (this.currentShooterEl) {
                cachedShooterRect = this.currentShooterEl.getBoundingClientRect();
            }
        };

        const getColumnFromX = (clientX) => {
            if (!cachedBoardRect && this.gridBoardEl) {
                cachedBoardRect = this.gridBoardEl.getBoundingClientRect();
            }
            const left = cachedBoardRect ? cachedBoardRect.left : 0;
            const width = cachedBoardRect ? cachedBoardRect.width : 300;
            const touchX = clientX - left;
            const colWidth = width / this.COLS;
            return Math.max(0, Math.min(this.COLS - 1, Math.floor(touchX / colWidth)));
        };

        const getCellFromPoint = (clientX, clientY) => {
            if (!cachedBoardRect && this.gridBoardEl) {
                cachedBoardRect = this.gridBoardEl.getBoundingClientRect();
            }
            if (!cachedBoardRect) return null;
            const col = getColumnFromX(clientX);
            const rowHeight = cachedBoardRect.height / this.ROWS;
            const row = Math.floor((clientY - cachedBoardRect.top) / rowHeight);
            if (clientY < cachedBoardRect.top || clientY > cachedBoardRect.bottom || row < 0 || row >= this.ROWS) return null;
            return { row, col };
        };

        const consumePowerupBoardEvent = (clientX, clientY, event) => {
            if (typeof powerups === 'undefined' || !powerups.activeMode) return false;
            const cell = getCellFromPoint(clientX, clientY);
            if (cell) powerups.handleTileClick(cell.row, cell.col);
            event.preventDefault();
            event.stopImmediatePropagation();
            return true;
        };

        const applyDragTransform = () => {
            if (!pendingDrag || !this.currentShooterEl) {
                rafDragId = null;
                return;
            }
            const { clientX, clientY } = pendingDrag;
            const col = getColumnFromX(clientX);
            this.highlightColumn(col);

            if (!this.initialShooterCenterX) {
                if (!cachedShooterRect && this.currentShooterEl) {
                    cachedShooterRect = this.currentShooterEl.getBoundingClientRect();
                }
                if (cachedShooterRect) {
                    this.initialShooterCenterX = cachedShooterRect.left + cachedShooterRect.width / 2;
                    this.initialShooterCenterY = cachedShooterRect.top + cachedShooterRect.height / 2;
                } else {
                    this.initialShooterCenterX = clientX;
                    this.initialShooterCenterY = clientY;
                }
            }

            const moveX = clientX - this.initialShooterCenterX;
            const moveY = Math.max(-420, Math.min(20, (clientY - 75) - this.initialShooterCenterY));

            this.currentShooterEl.classList.add('dragging');
            this.currentShooterEl.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) scale(1.08)`;
            rafDragId = null;
        };

        const updateShooterDrag = (clientX, clientY) => {
            pendingDrag = { clientX, clientY };
            if (!rafDragId) {
                rafDragId = requestAnimationFrame(applyDragTransform);
            }
        };

        const resetShooter = () => {
            if (rafDragId) {
                cancelAnimationFrame(rafDragId);
                rafDragId = null;
            }
            pendingDrag = null;
            this.initialShooterCenterX = null;
            this.initialShooterCenterY = null;
            cachedShooterRect = null;
            if (this.currentShooterEl) {
                this.currentShooterEl.classList.remove('dragging');
                this.currentShooterEl.style.transform = 'none';
            }
        };

        const handleFire = (clientX, clientY) => {
            resetShooter();
            if (this.isAnimating) return;

            const col = getColumnFromX(clientX);
            const cell = getCellFromPoint(clientX, clientY);
            if (typeof powerups !== 'undefined' && powerups.activeMode) {
                if (cell) powerups.handleTileClick(cell.row, cell.col);
                return;
            }
            this.highlightColumn(col);
            if (typeof sounds !== 'undefined' && sounds.init) sounds.init();
            this.shootCurrentTile(col);
        };

        const boardWrapper = document.querySelector('.grid-board-wrapper') || this.gridBoardEl;
        const activeShooterBox = document.querySelector('.active-shooter-box') || this.currentShooterEl;

        const isInteractiveControl = (target) => {
            if (!target) return false;
            return target.closest('#shooter-next, .shooter-next-box, .modal-overlay, .powerups-footer, .bottom-nav-bar, .icon-btn, button, input');
        };

        if (this.gridBoardEl) {
            this.gridBoardEl.addEventListener('touchend', (e) => {
                const touch = e.changedTouches[0];
                if (touch && consumePowerupBoardEvent(touch.clientX, touch.clientY, e)) {
                    activeTouch = false;
                    suppressClickUntil = Date.now() + 500;
                    resetShooter();
                }
            }, { capture: true, passive: false });
            this.gridBoardEl.addEventListener('click', (e) => {
                consumePowerupBoardEvent(e.clientX, e.clientY, e);
            }, true);
        }

        const onTouchStart = (e) => {
            if (this.isAnimating) return;
            if (isInteractiveControl(e.target)) return;
            if (typeof powerups !== 'undefined' && powerups.activeMode) {
                activeTouch = false;
                resetShooter();
                return;
            }
            if (e.cancelable) e.preventDefault();
            refreshBoardMetrics();
            activeTouch = true;
            const touch = e.touches[0];
            if (typeof sounds !== 'undefined' && sounds.init) sounds.init();
            updateShooterDrag(touch.clientX, touch.clientY);
        };

        const onTouchMove = (e) => {
            if (typeof powerups !== 'undefined' && powerups.activeMode) return;
            if (!activeTouch) return;
            if (e.cancelable) e.preventDefault();
            const touch = e.touches[0];
            updateShooterDrag(touch.clientX, touch.clientY);
        };

        const onTouchEnd = (e) => {
            if (!activeTouch) return;
            if (e.cancelable) e.preventDefault();
            activeTouch = false;
            suppressClickUntil = Date.now() + 500;
            const touch = e.changedTouches[0];
            handleFire(touch.clientX, touch.clientY);
        };

        if (boardWrapper) {
            boardWrapper.addEventListener('touchstart', onTouchStart, { passive: false });
            boardWrapper.addEventListener('touchmove', onTouchMove, { passive: false });
            boardWrapper.addEventListener('touchend', onTouchEnd, { passive: false });
            boardWrapper.addEventListener('click', (e) => {
                if (activeTouch || Date.now() < suppressClickUntil || isInteractiveControl(e.target)) return;
                refreshBoardMetrics();
                handleFire(e.clientX, e.clientY);
            });
        }

        if (activeShooterBox) {
            activeShooterBox.addEventListener('touchstart', onTouchStart, { passive: false });
            activeShooterBox.addEventListener('touchmove', onTouchMove, { passive: false });
            activeShooterBox.addEventListener('touchend', onTouchEnd, { passive: false });
            activeShooterBox.addEventListener('click', (e) => {
                if (activeTouch || Date.now() < suppressClickUntil || isInteractiveControl(e.target)) return;
                refreshBoardMetrics();
                handleFire(e.clientX, e.clientY);
            });
        }

        // Global gesture protection: Prevent WKWebView rubber-band scrolling while allowing all modal lists to scroll smoothly
        document.addEventListener('touchmove', (e) => {
            const scrollable = e.target.closest(
                '.settings-main-scroll-list, #settings-scroll-list, .color-palettes-list, .palette-card, ' +
                '.settings-panel-view, #panel-settings-colors, #panel-settings-themes, ' +
                '.full-screen-settings, .settings-full-container, .settings-content-scroll, ' +
                '.shop-full-container, .shop-content-scroll, .profile-full-container, .profile-content-scroll, ' +
                '.leaderboard-full-container, .lb-list-scroll, #leaderboard-list, ' +
                '.theme-tab-content, .bg-themes-grid, .palette-themes-grid, ' +
                '.modal-card, .modal-body, .missions-panel, .daily-grid-container, ' +
                '.scrollable-area, .crop-modal-card, [data-scrollable="true"]'
            );
            if (scrollable) {
                return; // Allow native touch scrolling in modals!
            }
            if (e.cancelable) {
                e.preventDefault();
            }
        }, { passive: false });

        document.addEventListener('gesturestart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
        document.addEventListener('gesturechange', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
        document.addEventListener('gestureend', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });

        const listen = (id, event, fn) => {
            const el = document.getElementById(id);
            if (el) el.addEventListener(event, fn);
        };

        // Audio Button
        listen('btn-audio', 'click', () => {
            if (typeof sounds !== 'undefined') {
                sounds.init();
                const isEnabled = sounds.toggleSound();
                const btn = document.getElementById('btn-audio');
                if (btn) btn.style.opacity = isEnabled ? '1' : '0.4';
                this.updateSettingsQuickTogglesUI();
            }
        });

        // 🛒 Full Screen Shop View & Interactive Handlers (Integrated with Bottom Nav Bar)
        const openShopModal = () => {
            closeAllModals();
            setActiveNavTab('shop');
            const navBar = document.getElementById('bottom-nav-bar');
            if (navBar) navBar.classList.remove('hidden');
            const modal = document.getElementById('modal-shop');
            const shopGemsVal = document.getElementById('shop-gems-val');
            if (shopGemsVal) shopGemsVal.innerText = this.formatNum(this.gems);
            this.applyProductPrices(window.cachedStorePrices);
            if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.requestProductPrices === 'function') NativeBridge.requestProductPrices();
            if (modal) modal.classList.remove('hidden');
        };

        const closeShopModal = () => {
            closeAllModals();
            setActiveNavTab('home');
            this.showMainMenu();
        };

        listen('btn-open-shop', 'click', openShopModal);
        listen('btn-open-shop-top', 'click', openShopModal);
        listen('btn-close-shop', 'click', closeShopModal);

        // Gem Card Purchase Handlers (Using StoreKit on iOS, Google Play Billing on Android)
        document.querySelectorAll('.gem-card').forEach(card => {
            const gemsAmount = parseInt(card.dataset.gems, 10) || 0;
            const productId = card.dataset.productId || `com.mawelly.gridoria.gems${gemsAmount}`;
            const buyBtn = card.querySelector('.gem-buy-btn');
            if (buyBtn && gemsAmount > 0) {
                buyBtn.addEventListener('click', () => {
                    if (typeof NativeBridge !== 'undefined' && (NativeBridge.isIOS() || NativeBridge.isAndroid())) {
                        NativeBridge.triggerHaptic('medium');
                        const storeName = NativeBridge.isIOS() ? 'Apple' : 'Google Play';
                        this.showToast(this.t('toast_starting_purchase', { store: storeName }), '⏳', this.t('toast_wait_title'));
                        NativeBridge.buyProduct(productId);
                        return;
                    }
                    // Web / Dev Fallback
                    this.onPurchaseSuccess(productId);
                });
            }
        });

        // Booster Card Purchase Handlers (Using Gems)
        document.querySelectorAll('.booster-card').forEach(card => {
            const boosterType = card.dataset.booster;
            const count = parseInt(card.dataset.count, 10) || 5;
            const cost = parseInt(card.dataset.cost, 10) || 0;
            const buyBtn = card.querySelector('.booster-buy-btn');

            if (buyBtn && cost > 0) {
                buyBtn.addEventListener('click', () => {
                    if (this.gems < cost) {
                        this.showToast(this.t('toast_not_enough_gems_pack', { cost }), '⚠️', this.t('toast_not_enough_gems_title'));
                        return;
                    }
                    if (this.deductGems(cost)) {
                        const shopGemsVal = document.getElementById('shop-gems-val');
                        if (shopGemsVal) shopGemsVal.innerText = this.formatNum(this.gems);

                        if (typeof powerups !== 'undefined' && typeof powerups.addFreeCount === 'function') {
                            if (boosterType === 'mega') {
                                powerups.addFreeCount('hammer', 3);
                                powerups.addFreeCount('bomb', 3);
                                powerups.addFreeCount('swap', 3);
                                this.showToast(this.t('toast_booster_pack_mega'), '⚡', this.t('toast_pack_won_title'));
                            } else {
                                powerups.addFreeCount(boosterType, count);
                                const nameMap = { hammer: this.t('ufo_label'), bomb: this.t('drone_label'), swap: this.t('booster_swap'), shrink: 'Shrink' };
                                const iconMap = { hammer: '🛸', bomb: '🎯', swap: '🔄', shrink: '🧪' };
                                this.showToast(this.t('toast_booster_added', { count, name: nameMap[boosterType] || boosterType }), iconMap[boosterType] || '🎁', this.t('toast_booster_added_title'));
                            }
                        }
                    }
                });
            }
        });

        // Starter Pack Handler
        listen('btn-buy-starter-pack', 'click', () => {
            const productId = 'com.mawelly.gridoria.starterpack';
            if (typeof NativeBridge !== 'undefined' && (NativeBridge.isIOS() || NativeBridge.isAndroid())) {
                NativeBridge.triggerHaptic('medium');
                const storeName = NativeBridge.isIOS() ? 'Apple' : 'Google Play';
                this.showToast(this.t('toast_starting_purchase', { store: storeName }), '⏳', this.t('toast_wait_title'));
                NativeBridge.buyProduct(productId);
                return;
            }
            // Web / Dev Fallback
            this.onPurchaseSuccess(productId);
        });

        // ⚡ Starter Offer Popup Event Listeners
        listen('btn-close-starter-offer', 'click', () => {
            const modal = document.getElementById('modal-starter-offer');
            if (modal) modal.classList.add('hidden');
        });
        listen('btn-dismiss-starter-offer', 'click', () => {
            const modal = document.getElementById('modal-starter-offer');
            if (modal) modal.classList.add('hidden');
        });
        listen('btn-buy-starter-offer', 'click', () => {
            const productId = 'com.mawelly.gridoria.starterpack';
            const modal = document.getElementById('modal-starter-offer');
            if (modal) modal.classList.add('hidden');
            if (typeof NativeBridge !== 'undefined' && (NativeBridge.isIOS() || NativeBridge.isAndroid())) {
                NativeBridge.triggerHaptic('medium');
                const storeName = NativeBridge.isIOS() ? 'Apple' : 'Google Play';
                this.showToast(this.t('toast_starting_purchase', { store: storeName }), '⏳', this.t('toast_wait_title'));
                NativeBridge.buyProduct(productId);
                return;
            }
            this.onPurchaseSuccess(productId);
        });

        // VIP Pack Handler
        listen('btn-buy-vip', 'click', () => {
            const productId = 'com.mawelly.gridoria.vip';
            if (typeof NativeBridge !== 'undefined' && (NativeBridge.isIOS() || NativeBridge.isAndroid())) {
                NativeBridge.triggerHaptic('medium');
                const storeName = NativeBridge.isIOS() ? 'Apple' : 'Google Play';
                this.showToast(this.t('toast_starting_purchase', { store: storeName }), '⏳', this.t('toast_wait_title'));
                NativeBridge.buyProduct(productId);
                return;
            }
            // Web / Dev Fallback
            this.onPurchaseSuccess(productId);
        });

        // Restore Purchases Handler (Apple App Store & Google Play)
        listen('btn-restore-purchases', 'click', () => {
            if (typeof NativeBridge !== 'undefined' && (NativeBridge.isIOS() || NativeBridge.isAndroid())) {
                NativeBridge.triggerHaptic('medium');
                const storeName = NativeBridge.isIOS() ? 'Apple' : 'Google Play';
                this.showToast(this.t('toast_restoring', { store: storeName }), '⏳', this.t('toast_restore_title'));
                NativeBridge.restorePurchases();
                return;
            }
            this.showToast(this.t('toast_restored_dev'), '✅', this.t('toast_restored_done_title'));
        });

        // 🎮 Google Play Games & Store Review Handlers
        listen('btn-play-games-leaderboard', 'click', () => {
            if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.showLeaderboard === 'function') {
                NativeBridge.triggerHaptic('medium');
                NativeBridge.showLeaderboard();
            }
        });

        listen('btn-rate-game', 'click', () => {
            if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.requestInAppReview === 'function') {
                NativeBridge.triggerHaptic('medium');
                NativeBridge.requestInAppReview();
            } else {
                this.showToast(this.t('toast_rate_thanks'), '⭐');
            }
        });

        listen('btn-open-play-achievements', 'click', () => {
            if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.showAchievements === 'function') {
                NativeBridge.triggerHaptic('medium');
                NativeBridge.showAchievements();
            }
        });

        listen('btn-check-updates', 'click', () => {
            if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.checkForUpdates === 'function') {
                NativeBridge.triggerHaptic('light');
                this.showToast(this.t('toast_update_checking'), '🔄', this.t('toast_update_check_title'));
                NativeBridge.checkForUpdates();
            } else {
                this.showToast(this.t('toast_update_latest'), '✅');
            }
        });

        // Restart Game
        listen('btn-restart', 'click', () => {
            const modal = document.getElementById('modal-gameover');
            if (modal) modal.classList.add('hidden');
            this.requestInterstitialAd();
            this.resetGame();
            this.startGameView();
        });

        // Game Over - Return to Home
        listen('btn-gameover-home', 'click', () => {
            const modal = document.getElementById('modal-gameover');
            if (modal) modal.classList.add('hidden');
            this.resetGame();
            this.showMainMenu();
        });

        // 🎁 AdMob Rewarded Actions
        listen('btn-rewarded-revive', 'click', () => this.requestRewardedAd('revive'));
        listen('btn-rewarded-double-gems', 'click', () => this.requestRewardedAd('double_gems'));
        listen('btn-rewarded-free-gems', 'click', () => this.requestRewardedAd('free_gems'));

        document.querySelectorAll('[data-mission]').forEach(button => {
            button.addEventListener('click', () => this.claimMission(button.dataset.mission));
        });
        listen('btn-claim-daily', 'click', () => this.claimDailyReward());
        listen('btn-themes', 'click', () => {
            const modal = document.getElementById('modal-themes');
            if (modal) modal.classList.remove('hidden');
            this.updateThemeCardsUI();
            this.updatePaletteCardsUI();
        });
        listen('btn-close-themes', 'click', () => {
            const modal = document.getElementById('modal-themes');
            if (modal) modal.classList.add('hidden');
        });

        // Segmented Capsule Tab Switchers (Arka Planlar vs Renkler)
        listen('tab-btn-bg', 'click', () => {
            const btnBg = document.getElementById('tab-btn-bg');
            const btnColor = document.getElementById('tab-btn-color');
            const contentBg = document.getElementById('tab-content-bg');
            const contentColor = document.getElementById('tab-content-color');

            if (btnBg) btnBg.classList.add('active');
            if (btnColor) btnColor.classList.remove('active');
            if (contentBg) contentBg.classList.remove('hidden');
            if (contentColor) contentColor.classList.add('hidden');
            this.updateThemeCardsUI();
        });

        listen('tab-btn-color', 'click', () => {
            const btnBg = document.getElementById('tab-btn-bg');
            const btnColor = document.getElementById('tab-btn-color');
            const contentBg = document.getElementById('tab-content-bg');
            const contentColor = document.getElementById('tab-content-color');

            if (btnColor) btnColor.classList.add('active');
            if (btnBg) btnBg.classList.remove('active');
            if (contentColor) contentColor.classList.remove('hidden');
            if (contentBg) contentBg.classList.add('hidden');
            this.updatePaletteCardsUI();
        });

        // Background card selection in Themes Modal
        document.querySelectorAll('#modal-themes .bg-card').forEach(card => {
            card.addEventListener('click', () => {
                const bgKey = card.dataset.bg;
                const cost = Number(card.dataset.cost || 0);
                this.selectBgTheme(bgKey, cost);
            });
        });

        // Color Palette card selection across all modals (Themes modal and Settings)
        document.querySelectorAll('.palette-card, .color-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e) e.stopPropagation();
                const colorKey = card.dataset.color;
                if (colorKey) {
                    this.selectColorPalette(colorKey);
                }
            });
        });

        // 🧭 Bottom Navigation Bar & New Modals Event Handlers
        const setActiveNavTab = (tabName) => {
            document.querySelectorAll('.nav-tab-item').forEach(tab => {
                tab.classList.toggle('active', tab.dataset.tab === tabName);
            });
        };

        const closeAllModals = () => {
            const modals = ['modal-shop', 'modal-themes', 'modal-missions', 'modal-daily', 'modal-main-menu', 'modal-profile', 'modal-leaderboard', 'modal-settings'];
            modals.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.add('hidden');
            });
        };

        // Tab 1: Mağaza (Shop)
        listen('nav-tab-shop', 'click', () => {
            closeAllModals();
            setActiveNavTab('shop');
            openShopModal();
        });

        // Tab 2: Liderlik Tablosu
        const openLeaderboardModal = () => {
            closeAllModals();
            setActiveNavTab('leaderboard');
            const navBar = document.getElementById('bottom-nav-bar');
            if (navBar) navBar.classList.remove('hidden');
            this.updateLeaderboardDisplay();
            const modal = document.getElementById('modal-leaderboard');
            if (modal) modal.classList.remove('hidden');
        };

        const closeLeaderboardModal = () => {
            closeAllModals();
            setActiveNavTab('home');
            this.showMainMenu();
        };

        listen('nav-tab-leaderboard', 'click', openLeaderboardModal);
        listen('btn-close-leaderboard', 'click', closeLeaderboardModal);

        document.querySelectorAll('.lb-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.lb-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const mode = tab.dataset.lb || 'all';
                this.currentLeaderboardMode = mode;
                this.updateLeaderboardDisplay(mode);
                this.updateWeeklyCountdown();
            });
        });

        // 🎯 JS Mouse + Touch Drag Engine for Leaderboard List
        const lbList = document.getElementById('leaderboard-list');
        if (lbList) {
            let startY = 0;
            let startScrollTop = 0;
            let isDragging = false;

            const onStart = (clientY) => {
                startY = clientY;
                startScrollTop = lbList.scrollTop;
                isDragging = true;
            };

            const onMove = (clientY) => {
                if (!isDragging) return;
                const deltaY = startY - clientY;
                lbList.scrollTop = startScrollTop + deltaY;
            };

            const onEnd = () => {
                isDragging = false;
            };

            // Touch events
            lbList.addEventListener('touchstart', (e) => {
                if (e.touches && e.touches.length > 0) onStart(e.touches[0].pageY);
            }, { passive: true });

            lbList.addEventListener('touchmove', (e) => {
                if (e.touches && e.touches.length > 0) onMove(e.touches[0].pageY);
            }, { passive: true });

            lbList.addEventListener('touchend', onEnd, { passive: true });

            // Mouse drag events for PC / Emulator testing
            lbList.addEventListener('mousedown', (e) => onStart(e.pageY));
            window.addEventListener('mousemove', (e) => onMove(e.pageY));
            window.addEventListener('mouseup', onEnd);
        }

        // Tab 3: Ana Sayfa (Home)
        listen('nav-tab-home', 'click', () => {
            closeAllModals();
            setActiveNavTab('home');
            this.showMainMenu();
        });

        // Tab 4: Profil
        listen('nav-tab-profile', 'click', () => {
            closeAllModals();
            setActiveNavTab('profile');
            this.updateProfileModalStats();
            const modal = document.getElementById('modal-profile');
            if (modal) modal.classList.remove('hidden');
        });

        // Tab 5: Ayarlar
        listen('nav-tab-settings', 'click', () => {
            closeAllModals();
            setActiveNavTab('settings');
            const modal = document.getElementById('modal-settings');
            if (modal) modal.classList.remove('hidden');
            this.updateThemeCardsUI();
            this.updatePaletteCardsUI();
            this.updateSettingsQuickTogglesUI();
        });

        // Top Bar Header Event Listeners
        listen('btn-open-profile-top', 'click', () => {
            closeAllModals();
            setActiveNavTab('profile');
            this.updateProfileModalStats();
            const modal = document.getElementById('modal-profile');
            if (modal) modal.classList.remove('hidden');
        });

        listen('menu-btn-daily-widget', 'click', () => {
            this.openDailyRewardModal();
        });

        listen('btn-close-daily', 'click', () => {
            const modal = document.getElementById('modal-daily');
            if (modal) modal.classList.add('hidden');
        });

        const dailyModalOverlay = document.getElementById('modal-daily');
        if (dailyModalOverlay) {
            dailyModalOverlay.addEventListener('click', (e) => {
                if (e.target === dailyModalOverlay) {
                    dailyModalOverlay.classList.add('hidden');
                }
            });
        }

        // Modal Close Buttons
        listen('btn-close-profile', 'click', () => {
            closeAllModals();
            setActiveNavTab('home');
            this.showMainMenu();
        });

        listen('btn-profile-themes', 'click', () => {
            closeAllModals();
            const modal = document.getElementById('modal-themes');
            if (modal) modal.classList.remove('hidden');
        });

        listen('btn-profile-shop', 'click', () => {
            closeAllModals();
            setActiveNavTab('shop');
            openShopModal();
        });

        // ✏️ Edit Profile & Custom Photo Avatar Event Listeners
        document.querySelectorAll('#avatar-select-grid .avatar-option').forEach(opt => {
            opt.addEventListener('click', () => {
                if (opt.id === 'btn-upload-avatar') {
                    const inputCustomAvatar = document.getElementById('input-custom-avatar');
                    if (inputCustomAvatar) inputCustomAvatar.click();
                    return;
                }
                document.querySelectorAll('#avatar-select-grid .avatar-option').forEach(o => o.classList.remove('active'));
                opt.classList.add('active');
                this.selectedAvatarTemp = opt.dataset.avatar;
            });
        });

        const inputCustomAvatar = document.getElementById('input-custom-avatar');
        if (inputCustomAvatar) {
            inputCustomAvatar.addEventListener('change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                        this.openCropModal(evt.target.result, 'avatar');
                    };
                    reader.readAsDataURL(file);
                }
                inputCustomAvatar.value = '';
            });
        }
        // ✂️ Crop Modal Event Listeners (Zoom, Rotate, Reset, Apply)
        listen('btn-close-crop', 'click', () => {
            const modal = document.getElementById('modal-crop-photo');
            if (modal) modal.classList.add('hidden');
        });

        listen('btn-cancel-crop', 'click', () => {
            const modal = document.getElementById('modal-crop-photo');
            if (modal) modal.classList.add('hidden');
        });

        listen('crop-zoom-slider', 'input', (e) => {
            this.cropScale = parseFloat(e.target.value);
            this.updateCropTransform();
        });

        listen('btn-crop-rotate', 'click', () => {
            this.cropRotation = ((this.cropRotation || 0) + 90) % 360;
            this.updateCropTransform();
        });

        listen('btn-crop-reset', 'click', () => {
            this.cropScale = 1.0;
            this.cropRotation = 0;
            this.cropPosX = 0;
            this.cropPosY = 0;
            const slider = document.getElementById('crop-zoom-slider');
            if (slider) slider.value = 1.0;
            this.updateCropTransform();
        });

        listen('btn-apply-crop', 'click', () => {
            this.applyCroppedImage();
        });

        const cropViewport = document.getElementById('crop-viewport');
        if (cropViewport) {
            let isDragging = false;
            let startX = 0;
            let startY = 0;

            const onStart = (clientX, clientY) => {
                isDragging = true;
                startX = clientX - (this.cropPosX || 0);
                startY = clientY - (this.cropPosY || 0);
            };

            const onMove = (clientX, clientY) => {
                if (!isDragging) return;
                this.cropPosX = clientX - startX;
                this.cropPosY = clientY - startY;
                this.updateCropTransform();
            };

            const onEnd = () => {
                isDragging = false;
            };

            cropViewport.addEventListener('mousedown', (e) => onStart(e.clientX, e.clientY));
            window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
            window.addEventListener('mouseup', onEnd);

            cropViewport.addEventListener('touchstart', (e) => {
                if (e.touches.length === 1) onStart(e.touches[0].clientX, e.touches[0].clientY);
            }, { passive: true });
            window.addEventListener('touchmove', (e) => {
                if (isDragging && e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
            }, { passive: true });
            window.addEventListener('touchend', onEnd);
        }

        listen('btn-change-avatar', 'click', () => {
            this.openEditProfileModal(false);
        });

        listen('btn-profile-avatar-circle', 'click', () => {
            this.openEditProfileModal(false);
        });

        listen('btn-edit-username-pen', 'click', (e) => {
            if (e) e.stopPropagation();
            this.openEditProfileModal(false);
        });

        listen('btn-save-profile', 'click', () => {
            this.saveProfileData();
        });

        listen('btn-close-edit-profile', 'click', () => {
            const modal = document.getElementById('modal-edit-profile');
            if (modal) modal.classList.add('hidden');
        });

        listen('btn-sticky-edit-name', 'click', (e) => {
            if (e) e.stopPropagation();
            this.openEditProfileModal(false);
        });

        listen('lb-sticky-user-bar', 'click', (e) => {
            if (e) e.stopPropagation();
            this.openEditProfileModal(false);
        });

        listen('btn-close-leaderboard', 'click', () => {
            const modal = document.getElementById('modal-leaderboard');
            if (modal) modal.classList.add('hidden');
            setActiveNavTab('home');
        });

        listen('btn-close-settings', 'click', () => {
            closeAllModals();
            setActiveNavTab('home');
            this.showMainMenu();
        });

        listen('btn-settings-edit-profile', 'click', () => {
            this.openEditProfileModal(false);
        });

        // 🔊 Top 2 Quick Toggle Icon Cards (Audio & Haptics)
        listen('btn-toggle-sound-card', 'click', () => {
            if (typeof sounds !== 'undefined' && typeof sounds.toggleSound === 'function') {
                sounds.toggleSound();
                this.updateSettingsQuickTogglesUI();
            }
        });

        listen('btn-toggle-vibe-card', 'click', () => {
            if (typeof effects !== 'undefined' && typeof effects.toggleVibration === 'function') {
                effects.toggleVibration();
                this.updateSettingsQuickTogglesUI();
            }
        });

        // 🪵 Segmented Tabs (Ahşap Temaları / Renk Paletleri)
        const tabThemesBtn = document.getElementById('tab-settings-themes');
        const tabColorsBtn = document.getElementById('tab-settings-colors');
        const panelThemes = document.getElementById('panel-settings-themes');
        const panelColors = document.getElementById('panel-settings-colors');

        if (tabThemesBtn && tabColorsBtn && panelThemes && panelColors) {
            tabThemesBtn.addEventListener('click', () => {
                tabThemesBtn.classList.add('active');
                tabColorsBtn.classList.remove('active');
                panelThemes.classList.add('active');
                panelThemes.classList.remove('hidden');
                panelColors.classList.remove('active');
                panelColors.classList.add('hidden');
                const scrollList = document.getElementById('settings-scroll-list');
                if (scrollList) scrollList.scrollTop = 0;
                this.updateThemeCardsUI();
            });

            tabColorsBtn.addEventListener('click', () => {
                tabColorsBtn.classList.add('active');
                tabThemesBtn.classList.remove('active');
                panelColors.classList.add('active');
                panelColors.classList.remove('hidden');
                panelThemes.classList.remove('active');
                panelThemes.classList.add('hidden');
                const scrollList = document.getElementById('settings-scroll-list');
                if (scrollList) scrollList.scrollTop = 0;
                this.updatePaletteCardsUI();
            });
        }

        listen('btn-close-settings', 'click', () => {
            const modal = document.getElementById('modal-settings');
            if (modal) modal.classList.add('hidden');
            setActiveNavTab('home');
        });

        // 🪵 Wood & Background Theme Selection inside Settings
        document.querySelectorAll('#panel-settings-themes .bg-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e) e.stopPropagation();
                const bgKey = card.dataset.bg;
                const cost = parseInt(card.dataset.cost || '0', 10);
                if (bgKey === 'custom' && this.currentBgTheme === 'custom') {
                    const fileInput = document.getElementById('input-custom-bg');
                    if (fileInput) fileInput.click();
                    return;
                }
                if (bgKey) {
                    this.selectBgTheme(bgKey, cost);
                }
            });
        });

        // 👁️ Sıradaki Taş Görünürlüğü (Peek Unlock) Listeners
        listen('shooter-next', 'click', (e) => {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            suppressClickUntil = Date.now() + 1000;
            if (this.isNextTilePeekActive()) {
                const remSecs = this.getPeekTimeRemainingSecs();
                const timerStr = this.formatPeekTimer(remSecs);
                this.showToast(this.t('toast_peek_active', { time: timerStr }), '👁️', this.t('toast_active_feature_title'));
            } else {
                const modal = document.getElementById('modal-peek-unlock');
                if (modal) modal.classList.remove('hidden');
            }
        });

        listen('btn-close-peek-modal', 'click', (e) => {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            suppressClickUntil = Date.now() + 1000;
            const modal = document.getElementById('modal-peek-unlock');
            if (modal) modal.classList.add('hidden');
        });

        listen('btn-cancel-peek-unlock', 'click', (e) => {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            suppressClickUntil = Date.now() + 1000;
            const modal = document.getElementById('modal-peek-unlock');
            if (modal) modal.classList.add('hidden');
        });

        listen('btn-confirm-peek-unlock', 'click', (e) => {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            suppressClickUntil = Date.now() + 1000;
            this.unlockNextTilePeek();
        });

        listen('btn-ad-peek-unlock', 'click', (e) => {
            if (e) {
                e.stopPropagation();
                e.preventDefault();
            }
            suppressClickUntil = Date.now() + 1000;
            this.requestRewardedAd('peek_unlock');
        });

        // 💎 Custom BG Purchase Confirm Modal Listeners
        listen('btn-cancel-custom-bg', 'click', () => {
            const modal = document.getElementById('modal-custom-bg-confirm');
            if (modal) modal.classList.add('hidden');
        });

        listen('btn-buy-custom-bg', 'click', () => {
            const modal = document.getElementById('modal-custom-bg-confirm');
            const isVip = this.isVip || (this.safeGet('gridoria_is_vip') === 'true');

            if (isVip) {
                if (modal) modal.classList.add('hidden');
                const fileInput = document.getElementById('input-custom-bg');
                if (fileInput) fileInput.click();
                return;
            }

            if (this.gems < 500) {
                this.showToast(this.t('toast_not_enough_gems_feature', { cost: 500 }), '⚠️', this.t('toast_not_enough_gems_title'));
                return;
            }
            if (this.deductGems(500)) {
                if (!Array.isArray(this.unlockedBgs)) this.unlockedBgs = ['walnut', 'wood'];
                if (!this.unlockedBgs.includes('custom')) {
                    this.unlockedBgs.push('custom');
                    this.safeSet('gridoria_unlocked_bgs', JSON.stringify(this.unlockedBgs));
                }
                if (modal) modal.classList.add('hidden');
                const fileInput = document.getElementById('input-custom-bg');
                if (fileInput) fileInput.click();
            }
        });

        // 📷 Custom Background Photo File Input Change Listener (Opens Crop Modal)
        const fileInputCustomBg = document.getElementById('input-custom-bg');
        if (fileInputCustomBg) {
            fileInputCustomBg.addEventListener('change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                        this.openCropModal(evt.target.result, 'bg');
                    };
                    reader.readAsDataURL(file);
                }
                fileInputCustomBg.value = '';
            });
        }

        // ✂️ Crop Modal Tool Listeners
        listen('btn-close-crop', 'click', () => {
            const modal = document.getElementById('modal-crop-photo');
            if (modal) modal.classList.add('hidden');
        });

        listen('btn-cancel-crop', 'click', () => {
            const modal = document.getElementById('modal-crop-photo');
            if (modal) modal.classList.add('hidden');
        });

        const zoomSlider = document.getElementById('crop-zoom-slider');
        if (zoomSlider) {
            zoomSlider.addEventListener('input', (e) => {
                this.cropZoom = parseFloat(e.target.value || '1');
                this.updateCropTransform();
            });
        }

        listen('btn-crop-rotate', 'click', () => {
            this.cropRotation = (this.cropRotation + 90) % 360;
            this.updateCropTransform();
        });

        listen('btn-crop-reset', 'click', () => {
            this.cropZoom = 1;
            this.cropRotation = 0;
            if (zoomSlider) zoomSlider.value = 1;
            this.updateCropTransform();
        });

        listen('btn-apply-crop', 'click', () => {
            this.applyCroppedImage();
        });

        listen('btn-reset-data', 'click', () => {
            this.showConfirmDialog({
                icon: '🔄',
                title: this.t('reset_confirm_title'),
                desc: this.t('reset_confirm_desc'),
                okText: this.t('yes_reset'),
                cancelText: this.t('cancel'),
                okBtnBg: 'linear-gradient(135deg, #ef4444, #dc2626)',
                onConfirm: () => {
                    this.safeRemove('gridoria_highscore');
                    this.safeRemove('gridoria_best_tile');
                    this.clearActiveGameState();
                    this.highScore = 0;
                    this.bestTile = 1024;
                    this.resetGame();
                    this.updateUI();
                    this.updateMainMenuStats();
                    this.showToast(this.t('toast_reset_done'), '🔄', this.t('toast_reset_title'));
                    const modal = document.getElementById('modal-settings');
                    if (modal) modal.classList.add('hidden');
                    setActiveNavTab('home');
                }
            });
        });

        // Main Menu Navigation Bindings
        listen('btn-start-game', 'click', () => this.startGameView());
        listen('menu-demo-section', 'click', () => this.startGameView());
        listen('menu-avatar-chip', 'click', () => {
            const profTab = document.getElementById('nav-tab-profile');
            if (profTab) profTab.click();
        });
        listen('btn-home-menu', 'click', () => this.showMainMenu());
        listen('btn-missions', 'click', () => this.showMainMenu());

        const openThemes = () => {
            const modal = document.getElementById('modal-themes');
            if (modal) modal.classList.remove('hidden');
        };
        listen('btn-main-themes', 'click', openThemes);
        listen('btn-menu-themes', 'click', openThemes);
        listen('btn-themes', 'click', openThemes);

        const openMissions = () => {
            const modal = document.getElementById('modal-missions');
            if (modal) modal.classList.remove('hidden');
        };
        listen('btn-main-missions', 'click', openMissions);
        listen('btn-menu-missions', 'click', openMissions);

        const openShop = () => {
            const shopBtn = document.getElementById('btn-open-shop');
            if (shopBtn) shopBtn.click();
        };
        listen('btn-main-shop', 'click', openShop);
        listen('btn-menu-shop', 'click', openShop);

        listen('btn-close-missions', 'click', () => {
            const modal = document.getElementById('modal-missions');
            if (modal) modal.classList.add('hidden');
        });

        // Escape Key Binding for Back Action
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.handleBackAction();
            }
        });

        // Music & Notifications toggles
        listen('btn-toggle-music-card', 'click', () => {
            if (typeof sounds !== 'undefined' && typeof sounds.toggleMusic === 'function') {
                sounds.toggleMusic();
            }
            this.updateExtraSettingsUI();
        });

        listen('btn-toggle-notif-card', 'click', () => {
            const cur = this.safeGet('gridoria_notifications_enabled') !== 'false';
            const next = !cur;
            this.safeSet('gridoria_notifications_enabled', next ? 'true' : 'false');
            if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.setNotificationsEnabled === 'function') {
                NativeBridge.setNotificationsEnabled(next);
            }
            this.updateExtraSettingsUI();
        });

        // Manual 8-language switcher pills
        document.querySelectorAll('.lang-pill-btn[data-lang-code]').forEach(btn => {
            btn.addEventListener('click', () => {
                const code = btn.getAttribute('data-lang-code');
                if (code && window.i18n && typeof window.i18n.setLanguage === 'function') {
                    window.i18n.setLanguage(code);
                }
            });
        });

        // Privacy policy modal
        listen('btn-privacy-policy', 'click', () => {
            const pm = document.getElementById('modal-privacy-policy');
            if (pm) pm.classList.remove('hidden');
        });
        listen('btn-close-privacy', 'click', () => {
            const pm = document.getElementById('modal-privacy-policy');
            if (pm) pm.classList.add('hidden');
        });

        // Share score button on Game Over
        listen('btn-share-score', 'click', () => {
            const text = this.t('share_text', {
                score: this.formatNum(this.score),
                tile: this.formatTileVal(this.getMaxTileOnBoard() || this.bestTile)
            });
            if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.shareScore === 'function') {
                const shared = NativeBridge.shareScore('Gridoria', text);
                if (!shared) this.showToast(this.t('copied_score'), '📋');
            } else {
                this.showToast(this.t('copied_score'), '📋');
            }
        });

        // App update banner confirm button
        listen('btn-apply-app-update', 'click', () => {
            if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.completeAppUpdate === 'function') {
                NativeBridge.completeAppUpdate();
            }
        });

        this.updateExtraSettingsUI();
        this.updateWeeklyCountdown();
        setTimeout(() => this.showDailyRewardIfAvailable(), 350);
    }

    // ── Android Back Button & Escape Handler ──────────────────────────
    handleBackAction() {
        // 1. Cancel active powerup mode if open
        if (typeof powerups !== 'undefined' && powerups.activeMode) {
            powerups.clearActiveMode();
            return true;
        }

        // 2. Close any open modal overlay
        const modalIds = ['modal-starter-offer', 'modal-confirm-dialog', 'modal-custom-bg-confirm', 'modal-shop', 'modal-themes', 'modal-missions', 'modal-daily', 'modal-main-menu', 'modal-profile', 'modal-leaderboard', 'modal-settings', 'modal-peek-unlock'];
        for (const id of modalIds) {
            const modal = document.getElementById(id);
            if (modal && !modal.classList.contains('hidden')) {
                modal.classList.add('hidden');
                return true;
            }
        }

        const gameOverModal = document.getElementById('modal-gameover');
        if (gameOverModal && !gameOverModal.classList.contains('hidden')) {
            gameOverModal.classList.add('hidden');
            this.resetGame();
            this.showMainMenu();
            return true;
        }

        // 3. If in gameplay view, return to main menu
        const gameView = document.getElementById('game-view');
        if (gameView && !gameView.classList.contains('hidden')) {
            this.showMainMenu();
            return true;
        }

        // 4. Already in main menu with no modals -> return false (allows OS exit)
        return false;
    }

    formatTileVal(val) {
        if (!val) return '0';
        const absVal = Math.abs(val);
        if (absVal >= 1000000) return Math.floor(absVal / 1000000) + 'M';
        if (absVal >= 1000) return Math.floor(absVal / 1000) + 'K';
        return absVal.toString();
    }

    showMainMenu() {
        this.saveActiveGameState();
        this.updateMainMenuStats();
        this.updateRandomBrainQuote();
        const menuView = document.getElementById('main-menu-view');
        const gameView = document.getElementById('game-view');
        const navBar = document.getElementById('bottom-nav-bar');
        if (menuView) menuView.classList.remove('hidden');
        if (gameView) gameView.classList.add('hidden');
        if (navBar) navBar.classList.remove('hidden');
        this.updateBannerVisibility();
        this.initMenuDemoAnimation();
        this.checkAndShowStarterOffer();
        if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.setGameCenterBadgeVisible === 'function') {
            NativeBridge.setGameCenterBadgeVisible(true);
        }
    }

    checkAndShowStarterOffer() {
        // 1. Zaten satın alındıysa gösterme
        if (this.safeGet('gridoria_starter_pack_purchased') === 'true') return;

        // 2. En az 2 oyun oynanmış olmalı
        const gamesPlayed = parseInt(this.safeGet('gridoria_gameover_count') || '0', 10);
        if (gamesPlayed < 2) return;

        // 3. Sıklık kontrolü: En az 3 oyun aralıkla göster
        const lastShownGame = parseInt(this.safeGet('gridoria_starter_last_shown_game') || '0', 10);
        if (lastShownGame > 0 && (gamesPlayed - lastShownGame) < 3) return;

        // 4. Zaman kontrolü: En az 4 saat geçmiş olmalı (oyuncuyu boğmamak için)
        const now = Date.now();
        const lastShownTime = parseInt(this.safeGet('gridoria_starter_last_shown_time') || '0', 10);
        if (lastShownTime > 0 && (now - lastShownTime) < 4 * 60 * 60 * 1000) return;

        // 5. Halihazırda açık bir modal varsa gösterme
        const openModal = document.querySelector('.modal-overlay:not(.hidden)');
        if (openModal) return;

        // 6. Menüye geçiş animasyonu tamamlandıktan sonra sakin ve şık bir şekilde aç (500ms)
        setTimeout(() => {
            const menuView = document.getElementById('main-menu-view');
            const anyModal = document.querySelector('.modal-overlay:not(.hidden)');
            if (!menuView || menuView.classList.contains('hidden') || anyModal) return;

            const modal = document.getElementById('modal-starter-offer');
            if (modal) {
                this.safeSet('gridoria_starter_last_shown_game', String(gamesPlayed));
                this.safeSet('gridoria_starter_last_shown_time', String(Date.now()));
                modal.classList.remove('hidden');
                if (typeof sounds !== 'undefined' && typeof sounds.playPopup === 'function') {
                    sounds.playPopup();
                }
            }
        }, 500);
    }

    startGameView() {
        try {
            const activeState = this.getActiveGameState();
            let hasActive = false;
            if (!this.isGameOver && activeState && Array.isArray(activeState.grid) && activeState.grid.length === this.ROWS) {
                for (let r = 0; r < this.ROWS; r++) {
                    if (Array.isArray(activeState.grid[r])) {
                        for (let c = 0; c < this.COLS; c++) {
                            if (activeState.grid[r][c] > 0) hasActive = true;
                        }
                    }
                }
                if (activeState.score && activeState.score > 0) hasActive = true;
            }

            if (hasActive) {
                // Restore exact saved game state
                this.grid = activeState.grid.map(row => [...row]);
                this.score = Number(activeState.score || 0);
                this.currentShooterVal = Number(activeState.currentShooterVal || 2);
                this.nextShooterVal = Number(activeState.nextShooterVal || 4);
                this.comboMeter = Number(activeState.comboMeter || 0);
                this.comboMultiplier = Number(activeState.comboMultiplier || 1);
                this.isGameOver = false;

                this.renderGrid();
                this.updateShooterTiles();
                this.updateScoreDisplay();
                this.setStatus(window.i18n ? window.i18n.t('status_resumed') : 'Kaldığınız yerden devam ediliyor!', 'normal');
            } else {
                this.grid = Array(this.ROWS).fill(null).map(() => Array(this.COLS).fill(0));
                this.iceGrid = Array(this.ROWS).fill(null).map(() => Array(this.COLS).fill(0));
                this.score = 0;
                this.comboMeter = 0;
                this.comboMultiplier = 1;
                this.currentShooterVal = 2;
                this.nextShooterVal = 4;
                this.isGameOver = false;
                this.initInitialBoard();
                this.updateScoreDisplay();
                this.setStatus(window.i18n ? window.i18n.t('status_ready') : 'Hedef sütunu seç ve fırlat!', 'ready');
            }
        } catch (err) {
            console.error('Game start error:', err);
            this.resetGame();
        }

        const menuView = document.getElementById('main-menu-view');
        const gameView = document.getElementById('game-view');
        const navBar = document.getElementById('bottom-nav-bar');
        if (menuView) menuView.classList.add('hidden');
        if (gameView) gameView.classList.remove('hidden');
        if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.setGameCenterBadgeVisible === 'function') {
            NativeBridge.setGameCenterBadgeVisible(false);
        }
        const obTip = document.getElementById('gameplay-onboarding-tip');
        if (obTip) {
            const doneShots = parseInt(this.safeGet('gridoria_onboarding_shots') || '0', 10);
            obTip.classList.toggle('hidden', doneShots >= 2);
        }
        if (typeof powerups !== 'undefined' && typeof powerups.updateFreeBadges === 'function') {
            powerups.updateFreeBadges();
        }
        if (navBar) navBar.classList.add('hidden');
        this.updateBannerVisibility();
    }

    updateMainMenuStats() {
        try {
            const menuHigh = document.getElementById('menu-high-score');
            const menuGems = document.getElementById('menu-gems-count');
            const menuTopGems = document.getElementById('menu-top-gems-val');
            const menuBestTile = document.getElementById('menu-best-tile-val');
            const heroTileBox = document.getElementById('menu-hero-tile-box');
            const heroLabel = document.querySelector('.hero-block-label');
            const playBtnText = document.querySelector('.play-btn-text');

            if (menuHigh) menuHigh.innerText = this.formatNum(this.highScore);
            if (menuGems) menuGems.innerText = this.formatNum(this.gems);
            if (menuTopGems) menuTopGems.innerText = this.formatNum(this.gems);
            const menuAvatarIcon = document.getElementById('menu-avatar-icon');
            if (menuAvatarIcon) this.renderAvatarElement(menuAvatarIcon, this.userAvatar);
            const menuLevelBadge = document.getElementById('menu-level-badge');
            if (menuLevelBadge) menuLevelBadge.innerText = String(Math.max(1, Math.floor((this.highScore || 0) / 500) + 1));
            const shopGemsVal = document.getElementById('shop-gems-val');
            if (shopGemsVal) shopGemsVal.innerText = this.formatNum(this.gems);

            const activeState = this.getActiveGameState();
            let hasActive = false;
            let activeMax = 2;
            let activeScore = 0;

            if (activeState && Array.isArray(activeState.grid)) {
                for (let r = 0; r < activeState.grid.length; r++) {
                    if (Array.isArray(activeState.grid[r])) {
                        for (let c = 0; c < activeState.grid[r].length; c++) {
                            const tileVal = activeState.grid[r][c];
                            if (tileVal > 0) {
                                hasActive = true;
                                if (tileVal > activeMax) activeMax = tileVal;
                            }
                        }
                    }
                }
                if (activeState.score && activeState.score > 0) {
                    hasActive = true;
                    activeScore = activeState.score;
                }
                if (activeState.maxTile && activeState.maxTile > activeMax) activeMax = activeState.maxTile;
            } else if (this.grid.some(row => row.some(val => val > 0)) || this.score > 0) {
                hasActive = true;
                activeMax = this.getMaxTileOnBoard();
                activeScore = this.score;
            }

            if (hasActive) {
                if (menuBestTile) menuBestTile.innerText = this.formatTileVal(activeMax);
                if (heroTileBox) {
                    heroTileBox.className = `hero-block-box val-${activeMax}`;
                }
                const resumedLabel = window.i18n ? window.i18n.t('resumed_tile') : 'KALDIĞINIZ TAŞ';
                const scoreLabel = window.i18n ? window.i18n.t('score') : 'SKOR';
                const locale = window.i18n ? window.i18n.getLocale() : 'tr-TR';
                if (heroLabel) heroLabel.innerText = `${resumedLabel}: ${this.formatTileVal(activeMax)} (${scoreLabel}: ${activeScore.toLocaleString(locale)})`;
                if (playBtnText) playBtnText.innerText = window.i18n ? window.i18n.t('continue') : 'DEVAM ET';
            } else {
                if (menuBestTile) menuBestTile.innerText = this.formatTileVal(this.bestTile);
                if (heroTileBox) {
                    heroTileBox.className = `hero-block-box val-${this.bestTile}`;
                }
                if (heroLabel) heroLabel.innerText = window.i18n ? window.i18n.t('highest_block') : 'EN YÜKSEK BLOK';
                if (playBtnText) playBtnText.innerText = window.i18n ? window.i18n.t('play') : 'OYNA';
            }
        } catch (e) {
            console.error('Menu stats error:', e);
        }
    }

    updateRandomBrainQuote() {
        const quotes = [
            { icon: '🧠', text: 'Günde 20 dakika oyna, hafızanı ve zihnini geliştir!' },
            { icon: '⚡', text: 'Hızlı düşün, stratejini kur, zihnini zinde tut!' },
            { icon: '🎯', text: 'Her hamlede odaklanmanı ve problem çözmeni güçlendir!' },
            { icon: '🧘‍♂️', text: 'Günün stresini atarken beynine harika bir egzersiz yaptır!' },
            { icon: '🔥', text: 'Rakamlarla dans et, zeka ve mantık sınırlarını zorla!' },
            { icon: '🧩', text: 'Her gün birkaç dakika oyna, analitik düşünceyi keskinleştir!' },
            { icon: '✨', text: 'Zihinsel çeviklik kazan, her adımda daha uzağı planla!' },
            { icon: '💡', text: 'Doğru stratejiyle zirveye ulaş, odaklanma gücünü kanıtla!' },
            { icon: '🌟', text: 'Zihnini genç ve dinamik tutmak için harika bir mola!' },
            { icon: '🏆', text: 'Sabır, dikkat ve mantık: Kendi rekorunu kırmaya hazır mısın?' },
            { icon: '👑', text: 'Büyük sayıları birleştir, zihnindeki potansiyeli ortaya çıkar!' },
            { icon: '🚀', text: 'Beyin jimnastiği yap, dikkatini ve reflekslerini tazele!' }
        ];

        let selectedText = quotes[Math.floor(Math.random() * quotes.length)].text;
        if (window.i18n && typeof window.i18n.getQuotes === 'function') {
            const list = window.i18n.getQuotes();
            if (Array.isArray(list) && list.length > 0) {
                selectedText = list[Math.floor(Math.random() * list.length)];
            }
        }

        const icons = ['🧠', '⚡', '🎯', '🧘‍♂️', '🔥', '🧩', '✨', '💡', '🌟', '🏆', '👑', '🚀'];
        const selectedIcon = icons[Math.floor(Math.random() * icons.length)];

        const iconEl = document.getElementById('menu-brain-quote-icon');
        const textEl = document.getElementById('menu-brain-quote-text');
        const badgeEl = document.getElementById('menu-brain-quote-badge');

        if (iconEl && textEl) {
            iconEl.innerText = selectedIcon;
            textEl.innerText = selectedText;
            if (badgeEl) {
                badgeEl.style.animation = 'none';
                void badgeEl.offsetWidth;
                badgeEl.style.animation = 'brainBadgeFadeIn 0.35s ease-out';
            }
        }
    }

    initMenuDemoAnimation() {
        if (this.demoInterval) clearInterval(this.demoInterval);
        if (document.querySelector('.royal-diorama-img')) return; // Royal Hub uses zero-CPU 3D island diorama
        
        const targetTile = document.getElementById('demo-target-tile');
        const targetVal = document.getElementById('demo-target-val');
        const placeholder = document.getElementById('demo-placeholder-icon');
        const launcherTile = document.getElementById('demo-launcher-tile');
        const launcherVal = document.getElementById('demo-launcher-val');
        const flyingTile = document.getElementById('demo-flying-tile');
        const flyingVal = document.getElementById('demo-flying-val');

        if (!targetTile || !launcherTile || !flyingTile) return;

        let currentTargetVal = 0;
        let isAnimating = false;

        const updateTileStyle = (el, val) => {
            if (el.id === 'demo-launcher-tile') el.className = `demo-launcher-tile tile val-${val}`;
            else if (el.id === 'demo-flying-tile') el.className = `demo-flying-tile tile val-${val}`;
            else el.className = `demo-target-tile tile val-${val}`;
        };

        const resetDemo = () => {
            currentTargetVal = 0;
            isAnimating = false;
            if (placeholder) placeholder.style.display = 'block';
            if (targetTile) targetTile.classList.add('hidden');
            if (flyingTile) {
                flyingTile.classList.add('hidden');
                flyingTile.classList.remove('anim-shoot');
            }
            if (launcherTile && launcherVal) {
                launcherVal.innerText = '2';
                updateTileStyle(launcherTile, 2);
            }
        };

        resetDemo();

        const runStep = () => {
            const menuView = document.getElementById('main-menu-view');
            if (!menuView || menuView.classList.contains('hidden')) return;
            if (document.hidden || document.querySelector('.modal-overlay:not(.hidden)')) return;
            if (isAnimating) return;

            isAnimating = true;

            if (currentTargetVal === 0) {
                // 1. İLK FIRLATMA: Hedef boş, fırlatılan 2 taşı yukarı yerleşiyor
                const shootVal = 2;
                if (flyingVal) flyingVal.innerText = shootVal.toString();
                updateTileStyle(flyingTile, shootVal);
                flyingTile.classList.remove('hidden', 'anim-shoot');
                void flyingTile.offsetWidth;
                flyingTile.classList.add('anim-shoot');

                setTimeout(() => {
                    flyingTile.classList.add('hidden');
                    flyingTile.classList.remove('anim-shoot');
                    if (placeholder) placeholder.style.display = 'none';
                    
                    currentTargetVal = shootVal;
                    if (targetVal) targetVal.innerText = currentTargetVal.toString();
                    updateTileStyle(targetTile, currentTargetVal);
                    targetTile.classList.remove('hidden');

                    if (launcherVal) launcherVal.innerText = currentTargetVal.toString();
                    updateTileStyle(launcherTile, currentTargetVal);
                    isAnimating = false;
                }, 520);

            } else if (currentTargetVal >= 2048) {
                // 2K hedefine ulaşıldı! Kutlama ve döngüyü sıfırlama
                targetTile.classList.add('merge-pop');
                setTimeout(() => {
                    resetDemo();
                }, 1000);

            } else {
                // SÜREKLİ KATLANMA (2->4->8->16->32->64->128->256->512->1024->2K)
                const shootVal = currentTargetVal;
                if (flyingVal) flyingVal.innerText = shootVal.toString();
                updateTileStyle(flyingTile, shootVal);
                flyingTile.classList.remove('hidden', 'anim-shoot');
                void flyingTile.offsetWidth;
                flyingTile.classList.add('anim-shoot');

                setTimeout(() => {
                    flyingTile.classList.add('hidden');
                    flyingTile.classList.remove('anim-shoot');
                    
                    // Katlanma birleşmesi (Örn: 8 + 8 = 16, 16 + 16 = 32...)
                    currentTargetVal = currentTargetVal * 2;
                    if (targetVal) targetVal.innerText = currentTargetVal.toString();
                    updateTileStyle(targetTile, currentTargetVal);
                    
                    // Birleşme efekti (sessiz/titreşimsiz: ana menü demosu telefonu titretmemeli)
                    targetTile.classList.remove('merge-pop');
                    void targetTile.offsetWidth;
                    targetTile.classList.add('merge-pop');

                    // Bir sonraki fırlatıcı taşını güncelle
                    if (launcherVal) launcherVal.innerText = currentTargetVal.toString();
                    updateTileStyle(launcherTile, currentTargetVal);
                    isAnimating = false;
                }, 520);
            }
        };

        this.demoInterval = setInterval(runStep, 1700);
        setTimeout(runStep, 500);
    }

    renderAvatarElement(el, avatarVal) {
        if (!el) return;
        const savedCustomAvatar = this.safeGet('gridoria_custom_avatar');
        const isCustom = (avatarVal === 'custom' || (typeof avatarVal === 'string' && avatarVal.startsWith('data:')));
        const imgSrc = (typeof avatarVal === 'string' && avatarVal.startsWith('data:')) ? avatarVal : savedCustomAvatar;

        const circleContainer = el.classList.contains('profile-avatar-circle') ? el : el.closest('.profile-avatar-circle');

        if (isCustom && imgSrc) {
            if (circleContainer) {
                circleContainer.style.backgroundImage = `url("${imgSrc}")`;
                circleContainer.style.backgroundSize = 'cover';
                circleContainer.style.backgroundPosition = 'center';
                const emojiSpan = circleContainer.querySelector('.avatar-emoji');
                if (emojiSpan) emojiSpan.style.display = 'none';
            } else {
                el.innerText = '';
                el.style.backgroundImage = `url("${imgSrc}")`;
                el.style.backgroundSize = 'cover';
                el.style.backgroundPosition = 'center';
                el.style.borderRadius = '50%';
                el.style.display = 'inline-block';
            }
        } else {
            if (circleContainer) {
                circleContainer.style.backgroundImage = 'none';
                const emojiSpan = circleContainer.querySelector('.avatar-emoji');
                if (emojiSpan) {
                    emojiSpan.style.display = 'inline';
                    emojiSpan.innerText = avatarVal || '🧙‍♂️';
                }
            } else {
                el.style.backgroundImage = 'none';
                el.innerText = avatarVal || '🧙‍♂️';
            }
        }
    }

    updateProfileModalStats() {
        try {
            const hsEl = document.getElementById('profile-stat-highscore');
            const btEl = document.getElementById('profile-stat-besttile');
            const mgEl = document.getElementById('profile-stat-merges');
            const gmEl = document.getElementById('profile-stat-gems');
            const topGemsEl = document.getElementById('profile-top-gems-val');
            const nameEl = document.getElementById('profile-display-name');
            const avatarCircle = document.querySelector('.profile-avatar-circle');

            if (hsEl) hsEl.innerText = this.formatNum(this.highScore);
            if (btEl) btEl.innerText = this.formatTileVal(this.bestTile);
            if (mgEl) mgEl.innerText = this.formatNum(this.missionProgress ? (this.missionProgress.merges || 0) : 0);
            if (gmEl) gmEl.innerText = `${this.formatNum(this.gems)} 💎`;
            if (topGemsEl) topGemsEl.innerText = this.formatNum(this.gems);
            if (nameEl) {
                nameEl.textContent = '';
                const nameText = document.createTextNode((this.username || `${this.t('guest_prefix')}4982`) + ' ');
                const penBtn = document.createElement('span');
                penBtn.id = 'btn-edit-username-pen';
                penBtn.style.cssText = 'font-size: 14px; cursor: pointer; opacity: 0.8;';
                penBtn.textContent = '✏️';
                penBtn.onclick = (e) => {
                    if (e) e.stopPropagation();
                    this.openEditProfileModal(false);
                };
                nameEl.appendChild(nameText);
                nameEl.appendChild(penBtn);
            }
            if (avatarCircle) this.renderAvatarElement(avatarCircle, this.userAvatar);
        } catch (e) {
            console.error('Profile stats error:', e);
        }
    }

    openEditProfileModal(isFirstTime = false) {
        const modal = document.getElementById('modal-edit-profile');
        if (!modal) return;

        const inputUser = document.getElementById('input-username');
        if (inputUser) inputUser.value = this.username || 'wlzby';

        this.selectedAvatarTemp = this.userAvatar || '🧙‍♂️';
        const savedCustomAvatar = this.safeGet('gridoria_custom_avatar');
        const previewBox = document.getElementById('preview-custom-avatar');
        const iconEl = document.getElementById('icon-custom-avatar');
        if (savedCustomAvatar && previewBox) {
            previewBox.style.backgroundImage = `url(${savedCustomAvatar})`;
            previewBox.style.backgroundSize = 'cover';
            previewBox.style.backgroundPosition = 'center';
            if (iconEl) iconEl.style.display = 'none';
        }

        document.querySelectorAll('#avatar-select-grid .avatar-option').forEach(opt => {
            opt.classList.toggle('active', opt.dataset.avatar === this.selectedAvatarTemp);
        });

        const banner = document.querySelector('.profile-reward-banner');
        if (banner) {
            banner.style.display = this.hasSetupProfile ? 'none' : 'flex';
        }

        modal.classList.remove('hidden');
    }

    openCropModal(imageSrc, targetType = 'bg') {
        this.cropTargetType = targetType;
        const modal = document.getElementById('modal-crop-photo');
        const imgTarget = document.getElementById('crop-image-target');
        const titleEl = document.getElementById('crop-modal-title');
        const frameEl = document.getElementById('crop-overlay-frame');
        const applyBtn = document.getElementById('btn-apply-crop');

        if (titleEl) {
            titleEl.innerText = this.t(targetType === 'avatar' ? 'crop_title_avatar' : 'crop_title_bg');
        }
        if (applyBtn) {
            applyBtn.innerText = this.t(targetType === 'avatar' ? 'crop_apply_avatar' : 'crop_apply_bg');
        }
        if (frameEl) {
            frameEl.classList.toggle('avatar-mode', targetType === 'avatar');
        }

        if (imgTarget) {
            imgTarget.onload = () => {
                this.cropScale = 1.0;
                this.cropRotation = 0;
                this.cropPosX = 0;
                this.cropPosY = 0;
                const slider = document.getElementById('crop-zoom-slider');
                if (slider) slider.value = 1.0;
                this.updateCropTransform();
            };
            imgTarget.src = imageSrc;
        }

        if (modal) modal.classList.remove('hidden');
    }

    updateCropTransform() {
        const imgTarget = document.getElementById('crop-image-target');
        if (imgTarget) {
            const scale = this.cropScale || 1.0;
            const rot = this.cropRotation || 0;
            const posX = this.cropPosX || 0;
            const posY = this.cropPosY || 0;
            imgTarget.style.transform = `translate(${posX}px, ${posY}px) scale(${scale}) rotate(${rot}deg)`;
        }
    }

    applyCroppedImage() {
        const imgTarget = document.getElementById('crop-image-target');
        if (!imgTarget || !imgTarget.src) return;

        const isAvatar = this.cropTargetType === 'avatar';
        const canvas = document.createElement('canvas');
        const targetWidth = isAvatar ? 512 : 1080;
        const targetHeight = isAvatar ? 512 : 1920;
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');

        const scale = this.cropScale || 1.0;
        const rot = (this.cropRotation || 0) * (Math.PI / 180);
        const posX = this.cropPosX || 0;
        const posY = this.cropPosY || 0;

        ctx.save();
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, targetWidth, targetHeight);

        ctx.translate(targetWidth / 2, targetHeight / 2);
        ctx.rotate(rot);

        const imgNaturalW = imgTarget.naturalWidth || imgTarget.width || targetWidth;
        const imgNaturalH = imgTarget.naturalHeight || imgTarget.height || targetHeight;

        const scaleW = targetWidth / imgNaturalW;
        const scaleH = targetHeight / imgNaturalH;
        const coverScale = Math.max(scaleW, scaleH) * scale;

        const drawW = imgNaturalW * coverScale;
        const drawH = imgNaturalH * coverScale;

        ctx.drawImage(imgTarget, -drawW / 2 + posX, -drawH / 2 + posY, drawW, drawH);
        ctx.restore();

        const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.90);

        if (isAvatar) {
            this.safeSet('gridoria_custom_avatar', croppedDataUrl);
            this.selectedAvatarTemp = 'custom';
            this.userAvatar = 'custom';
            this.safeSet('gridoria_avatar', 'custom');

            const previewBox = document.getElementById('preview-custom-avatar');
            const iconEl = document.getElementById('icon-custom-avatar');
            if (previewBox) {
                previewBox.style.backgroundImage = `url("${croppedDataUrl}")`;
                previewBox.style.backgroundSize = 'cover';
                previewBox.style.backgroundPosition = 'center';
            }
            if (iconEl) iconEl.style.display = 'none';

            document.querySelectorAll('#avatar-select-grid .avatar-option').forEach(o => {
                o.classList.toggle('active', o.dataset.avatar === 'custom');
            });

            this.saveProfileData();

            const modalCrop = document.getElementById('modal-crop-photo');
            if (modalCrop) modalCrop.classList.add('hidden');

            if (typeof sounds !== 'undefined') sounds.playPop();
            if (typeof effects !== 'undefined') {
                effects.triggerHaptic('heavy');
                effects.showConfetti();
            }
            this.setStatus(this.t('status_avatar_saved'), 'merge');
        } else {
            this.safeSet('gridoria_custom_bg', croppedDataUrl);
            this.currentBgTheme = 'custom';
            this.safeSet('gridoria_bg_theme', 'custom');
            document.body.dataset.bgTheme = 'custom';
            document.body.dataset.theme = 'custom';
            this.applyCustomBgPhoto();
            this.updateCustomBgCardPreview();

            const modalCrop = document.getElementById('modal-crop-photo');
            if (modalCrop) modalCrop.classList.add('hidden');
            const modalConfirm = document.getElementById('modal-custom-bg-confirm');
            if (modalConfirm) modalConfirm.classList.add('hidden');

            if (typeof sounds !== 'undefined') sounds.playLevelUp();
            this.setStatus(this.t('status_custom_bg_applied'), 'merge');
        }
    }

    applyCustomBgPhoto() {
        const customBgData = this.safeGet('gridoria_custom_bg');
        if (customBgData && this.currentBgTheme === 'custom') {
            document.body.style.backgroundImage = `url("${customBgData}")`;
            document.body.style.backgroundSize = 'cover';
            document.body.style.backgroundPosition = 'center';
            document.body.style.backgroundRepeat = 'no-repeat';
            document.body.dataset.bgTheme = 'custom';
            document.body.dataset.theme = 'custom';
        } else {
            document.body.style.backgroundImage = 'none';
        }
    }

    updateCustomBgCardPreview() {
        const customBgData = this.safeGet('gridoria_custom_bg');
        const thumb = document.querySelector('#card-custom-bg .custom-bg-thumb');
        const icon = document.getElementById('icon-custom-bg-preview');
        const badge = document.getElementById('badge-custom-bg-price');

        if (customBgData && thumb) {
            thumb.style.backgroundImage = `url("${customBgData}")`;
            thumb.style.backgroundSize = 'cover';
            thumb.style.backgroundPosition = 'center';
            if (icon) icon.style.display = 'none';
            if (badge) {
                if (this.isVip) {
                    badge.innerText = `${this.t('change_label')} 👑`;
                } else {
                    badge.innerText = `${this.t('change_label')} (💎500)`;
                }
            }
        }
    }

    saveProfileData() {
        const inputUser = document.getElementById('input-username');
        let newName = inputUser ? inputUser.value.trim() : '';
        if (!newName) newName = `${this.t('player_prefix')}${Math.floor(1000 + Math.random() * 9000)}`;

        this.username = newName;
        this.userAvatar = this.selectedAvatarTemp || '🧙‍♂️';

        this.safeSet('gridoria_username', this.username);
        this.safeSet('gridoria_avatar', this.userAvatar);

        const isFirstTimeReward = !this.hasSetupProfile;
        this.hasSetupProfile = true;
        this.safeSet('gridoria_has_setup_profile', 'true');

        const modal = document.getElementById('modal-edit-profile');
        if (modal) modal.classList.add('hidden');

        if (isFirstTimeReward) {
            this.addGems(25);
            if (typeof sounds !== 'undefined') sounds.playLevelUp();
            if (typeof effects !== 'undefined') {
                effects.triggerHaptic('heavy');
                effects.showConfetti();
            }
            this.setStatus(this.t('status_profile_bonus_gem'), 'merge');
        } else {
            if (typeof sounds !== 'undefined') sounds.playPop();
            this.setStatus(this.t('status_profile_updated'), 'normal');
        }

        this.updateProfileModalStats();
        this.updateMainMenuStats();
        this.updateLeaderboardDisplay();
        this.submitScoreToFirebase();
    }

    generateMockLeaderboardData(mode = 'all') {
        const isTr = window.i18n && window.i18n.getLang() === 'tr';
        const names = isTr ? [
            'EfsaneEjder', 'Bozkurt', 'AslanKral', 'Şimşek', 'KaraKartal', 
            'Kaplan99', 'ZirveTekniği', 'BulmacaUstadı', 'Gökbörü', 'NeonKnight', 
            'Rüzgar', 'TacticMaster', 'Fırtına', 'BıçakGibi', 'Karakalem', 
            'SiberKral', 'AltınPati', 'AlevKapanı', 'BombaÇocuğu', 'Matrix42', 
            'Akıncı', 'Göktürk', 'KuleAvcısı', 'Pusula', 'GizemliMimar', 
            'SonNinja', 'BüyükKaptan', 'KırmızıŞahin', 'GeceAvcısı', 'MistikKral', 
            'TacticPro', 'AlfaKurt', 'KayaGibi', 'ZaferYolu', 'LazerKral', 
            'YıldızTozu', 'MaviEjder', 'SonSamuray', 'FırtınaKuşu', 'TitanV', 
            'PusluDere', 'DerinKuyu', 'Sihirbaz', 'Vortex', 'GölgeKral', 
            'AtomKarınca', 'BüyükUsta', 'AteşFırtınası', 'ZirveŞampiyonu'
        ] : [
            'Alex_99', 'LunaStar', 'Kaito_JP', 'Marco_IT', 'Elena_V',
            'PixelKing', 'NovaBlast', 'NeonKnight', 'TacticMaster', 'ApexHunter',
            'CyberRex', 'SkyWalker', 'blazeX', 'StormBringer', 'Matrix42',
            'ShadowFox', 'TurboMax', 'QuantumBit', 'ZenMaster', 'ironClad',
            'Hyperion', 'VortexPro', 'FrostBite', 'SolarFlare', 'CrystalEye',
            'Phoenix99', 'AlphaWolf', 'OmegaZero', 'SonicDash', 'LaserBeam',
            'StarDust', 'BlueDragon', 'LastSamurai', 'ThunderBird', 'TitanV',
            'MistyCreek', 'DeepCore', 'WizardPro', 'NebulaX', 'ShadowKing',
            'AtomAnt', 'GrandMaster', 'FireStorm', 'PeakChamp', 'Orbit88',
            'Valkyrie', 'BoltStrike', 'EchoPrime', 'InfinityOne'
        ];

        const avatars = [
            '🐉', '🐺', '🦁', '⚡', '🦅', '🐯', '👑', '🎮', '🦊', '🚀', 
            '⚔️', '🔥', '🎯', '💎', '🌟', '🛡️', '🐱', '🐶', '🐻', '🦄', 
            '🤖', '👻', '👾', '🛸', '🏆', '🔮', '🎨', '💣', '🔨', '🐻‍❄️',
            '🐲', '⚔️', '🔱', '💎', '🏅', '🎖️', '🥇', '🔮', '🚀', '🔥',
            '🦁', '🐺', '🐉', '⚡', '👑', '🎯', '🌟', '🛡️', '🏆'
        ];

        let baseScore = mode === 'weekly' ? 120000 : 165000;
        const list = [];

        for (let i = 0; i < 49; i++) {
            baseScore -= Math.floor(i * 280 + Math.random() * 2000 + 1200);
            baseScore = Math.max(3200, baseScore);
            const tile = baseScore > 90000 ? 4096 : baseScore > 35000 ? 2048 : baseScore > 12000 ? 1024 : 512;
            list.push({
                name: names[i % names.length],
                avatar: avatars[i % avatars.length],
                score: baseScore,
                tile: tile,
                isUser: false
            });
        }

        // Add User Player
        const userScore = this.highScore || 0;
        const userTile = this.bestTile || 1024;
        list.push({
            name: this.username || `${this.t('guest_prefix')}4982`,
            avatar: this.userAvatar || '🧙‍♂️',
            score: userScore,
            tile: userTile,
            isUser: true
        });

        // Sort Descending
        list.sort((a, b) => b.score - a.score);

        list.forEach((item, index) => {
            item.rank = index + 1;
        });

        return list;
    }

    // ── 🌐 Firebase Realtime Database Live Leaderboard ───────────────────
    getOrCreatePlayerId() {
        let id = this.safeGet('gridoria_firebase_player_id');
        if (!id) {
            id = 'p_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);
            this.safeSet('gridoria_firebase_player_id', id);
        }
        return id;
    }

    async submitScoreToFirebase() {
        try {
            const score = this.highScore || this.score || 0;
            if (score <= 0) return;

            const playerId = this.getOrCreatePlayerId();
            const url = `https://gridoria-47e5a-default-rtdb.europe-west1.firebasedatabase.app/leaderboard/${playerId}.json`;
            const payload = {
                playerId: playerId,
                name: this.username || 'Oyuncu',
                avatar: this.userAvatar || '🧙‍♂️',
                score: score,
                tile: this.bestTile || 1024,
                updatedAt: Date.now()
            };

            await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            console.log('✅ Firebase: High score synced to live leaderboard:', score);
        } catch (err) {
            console.warn('ℹ️ Firebase: Offline or score sync delayed:', err);
        }
    }

    async fetchLiveLeaderboardData(mode = 'all') {
        const mockList = this.generateMockLeaderboardData(mode);
        try {
            const url = `https://gridoria-47e5a-default-rtdb.europe-west1.firebasedatabase.app/leaderboard.json?orderBy="score"&limitToLast=50`;
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 4000);

            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (!response.ok) throw new Error('Firebase HTTP ' + response.status);
            const rawData = await response.json();

            if (!rawData || typeof rawData !== 'object') {
                return mockList;
            }

            const currentPid = this.getOrCreatePlayerId();
            const realPlayers = Object.values(rawData).map(item => ({
                name: item.name || 'Oyuncu',
                avatar: item.avatar || '🧙‍♂️',
                score: parseInt(item.score, 10) || 0,
                tile: parseInt(item.tile, 10) || 1024,
                isUser: item.playerId === currentPid
            }));

            realPlayers.sort((a, b) => b.score - a.score);

            const hasUser = realPlayers.some(p => p.isUser);
            if (!hasUser) {
                realPlayers.push({
                    name: this.username || `${this.t('guest_prefix')}4982`,
                    avatar: this.userAvatar || '🧙‍♂️',
                    score: this.highScore || 0,
                    tile: this.bestTile || 1024,
                    isUser: true
                });
                realPlayers.sort((a, b) => b.score - a.score);
            }

            if (realPlayers.length < 50) {
                const needed = 50 - realPlayers.length;
                const bots = mockList.filter(m => !m.isUser).slice(0, needed);
                const combined = [...realPlayers, ...bots];
                combined.sort((a, b) => b.score - a.score);
                combined.forEach((item, idx) => { item.rank = idx + 1; });
                return combined.slice(0, 50);
            }

            realPlayers.forEach((item, idx) => { item.rank = idx + 1; });
            return realPlayers.slice(0, 50);
        } catch (err) {
            console.warn('ℹ️ Firebase: Using local leaderboard fallback:', err);
            return mockList;
        }
    }

    renderLeaderboardUI(data) {
        try {
            const lbHeaderScore = document.getElementById('lb-header-high-score');
            const listEl = document.getElementById('leaderboard-list');
            const podiumContainer = document.querySelector('.podium-container');

            const userEntry = data.find(d => d.isUser) || { score: this.highScore, rank: 2 };
            const displayScore = this.formatNum(userEntry.score);
            if (lbHeaderScore) lbHeaderScore.innerText = displayScore;

            // Render Podium (Ranks 1, 2, 3)
            const top1 = data.find(d => d.rank === 1) || data[0];
            const top2 = data.find(d => d.rank === 2) || data[1];
            const top3 = data.find(d => d.rank === 3) || data[2];

            if (podiumContainer) {
                podiumContainer.innerHTML = `
                    <div class="podium-card rank-2-card">
                        <div class="podium-crown">🥈</div>
                        <div class="podium-avatar" id="podium-avatar-2"></div>
                        <div class="podium-name">${top2.name} ${top2.isUser ? this.t('lb_you') : ''}</div>
                        <div class="podium-score">${this.formatNum(top2.score)}</div>
                        <div class="podium-tile">${this.formatTileVal(top2.tile)}</div>
                        <div class="podium-base base-2">2</div>
                    </div>
                    <div class="podium-card rank-1-card">
                        <div class="podium-crown">👑</div>
                        <div class="podium-avatar" id="podium-avatar-1"></div>
                        <div class="podium-name">${top1.name} ${top1.isUser ? this.t('lb_you') : ''}</div>
                        <div class="podium-score">${this.formatNum(top1.score)}</div>
                        <div class="podium-tile">${this.formatTileVal(top1.tile)}</div>
                        <div class="podium-base base-1">1</div>
                    </div>
                    <div class="podium-card rank-3-card">
                        <div class="podium-crown">🥉</div>
                        <div class="podium-avatar" id="podium-avatar-3"></div>
                        <div class="podium-name">${top3.name} ${top3.isUser ? this.t('lb_you') : ''}</div>
                        <div class="podium-score">${this.formatNum(top3.score)}</div>
                        <div class="podium-tile">${this.formatTileVal(top3.tile)}</div>
                        <div class="podium-base base-3">3</div>
                    </div>
                `;
                this.renderAvatarElement(document.getElementById('podium-avatar-2'), top2.avatar);
                this.renderAvatarElement(document.getElementById('podium-avatar-1'), top1.avatar);
                this.renderAvatarElement(document.getElementById('podium-avatar-3'), top3.avatar);
            }

            // Render All 50 Rows
            if (listEl) {
                let html = '';
                data.forEach(item => {
                    const isTop1 = item.rank === 1;
                    const isTop2 = item.rank === 2;
                    const isTop3 = item.rank === 3;
                    const badgeClass = isTop1 ? 'rank-1-bg' : isTop2 ? 'rank-2-bg' : isTop3 ? 'rank-3-bg' : '';
                    const rowClass = item.isUser ? 'lb-row user-row' : 'lb-row';

                    html += `
                        <div class="${rowClass}">
                            <div class="lb-rank-badge ${badgeClass}">${item.rank}</div>
                            <span class="lb-avatar" data-user-avatar="${item.avatar}"></span>
                            <div class="lb-user-info">
                                <span class="lb-name">${item.name} ${item.isUser ? `<span class="user-tag">${this.t('lb_you')}</span> <span class="lb-edit-icon-badge btn-lb-row-edit">✏️</span>` : ''}</span>
                                <span class="lb-tile-tag">${this.formatTileVal(item.tile)} ${this.t('lb_block_suffix')}</span>
                            </div>
                            <div class="lb-score-box">
                                <span class="lb-score-val">${this.formatNum(item.score)}</span>
                                <small>${this.t('points')}</small>
                            </div>
                        </div>
                    `;
                });
                listEl.innerHTML = html;

                listEl.querySelectorAll('.lb-avatar').forEach(avatarNode => {
                    const val = avatarNode.dataset.userAvatar;
                    this.renderAvatarElement(avatarNode, val);
                });

                document.querySelectorAll('.btn-lb-row-edit').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.openEditProfileModal(false);
                    });
                });
            }

            // Update Sticky Bottom Player Rank Bar
            const stickyBar = document.getElementById('lb-sticky-user-bar');
            const stickyRank = document.getElementById('lb-sticky-rank-val');
            const stickyAvatar = document.getElementById('lb-sticky-avatar-val');
            const stickyName = document.getElementById('lb-sticky-name-val');
            const stickyScore = document.getElementById('lb-sticky-score-val');

            if (userEntry) {
                if (stickyRank) stickyRank.innerText = `#${userEntry.rank}`;
                if (stickyAvatar) this.renderAvatarElement(stickyAvatar, this.userAvatar);
                if (stickyName) stickyName.innerText = userEntry.name;
                if (stickyScore) stickyScore.innerText = this.formatNum(userEntry.score);

                if (stickyBar) {
                    if (userEntry.rank <= 5) {
                        stickyBar.classList.add('hidden-sticky');
                        if (listEl) listEl.classList.remove('has-sticky-bar');
                    } else {
                        stickyBar.classList.remove('hidden-sticky');
                        if (listEl) listEl.classList.add('has-sticky-bar');
                    }
                }
            }
        } catch (e) {
            console.error('Leaderboard render error:', e);
        }
    }

    updateLeaderboardDisplay(mode = 'all') {
        // 1. Instant zero-lag UI render with cached/local data
        const initialData = this.generateMockLeaderboardData(mode);
        this.renderLeaderboardUI(initialData);

        // 2. Fetch live global scores from Firebase in background and refresh seamlessly
        this.fetchLiveLeaderboardData(mode).then(liveData => {
            if (liveData && Array.isArray(liveData) && liveData.length > 0) {
                this.renderLeaderboardUI(liveData);
            }
        }).catch(err => {
            console.warn('Live leaderboard refresh skipped:', err);
        });
    }

    updateScoreDisplay() {
        if (this.scoreEl) this.scoreEl.innerText = this.formatNum(this.score);
        if (this.highScoreEl) this.highScoreEl.innerText = this.formatNum(this.highScore);
    }

    savePreviousState() {
        this.previousState = {
            grid: this.grid.map(row => [...row]),
            iceGrid: this.iceGrid.map(row => [...row]),
            score: this.score,
            gems: this.gems,
            comboMeter: this.comboMeter,
            comboMultiplier: this.comboMultiplier,
            currentShooterVal: this.currentShooterVal,
            nextShooterVal: this.nextShooterVal
        };
    }

    restorePreviousState(preserveCurrentGems = false) {
        if (!this.previousState) return;
        const gemsAfterPurchase = this.gems;
        this.grid = this.previousState.grid.map(row => [...row]);
        this.iceGrid = this.previousState.iceGrid.map(row => [...row]);
        this.score = this.previousState.score;
        this.gems = preserveCurrentGems ? gemsAfterPurchase : this.previousState.gems;
        this.comboMeter = this.previousState.comboMeter;
        this.comboMultiplier = this.previousState.comboMultiplier;
        this.currentShooterVal = this.previousState.currentShooterVal;
        this.nextShooterVal = this.previousState.nextShooterVal;

        this.compactAllColumns();
        this.renderGrid();
        this.updateShooterTiles();
        this.updateUI();
    }

    shootCurrentTile(col) {
        if (this.isAnimating) return;

        clearTimeout(this.animSafetyTimer);
        this.animSafetyTimer = setTimeout(() => {
            this.isAnimating = false;
        }, 850);

        const targetRow = this.getLandingRow(col);

        // Column is completely full
        if (targetRow === -1) {
            if (typeof effects !== 'undefined') effects.triggerHaptic('heavy');
            this.checkGameOver();
            this.isAnimating = false;
            return;
        }

        this.savePreviousState();
        this.isAnimating = true;
        this.mergedThisTurn = false;
        this.mergesThisTurn = 0;
        this.setStatus(this.t('status_target_col', { col: col + 1 }), 'aiming');
        const shots = parseInt(this.safeGet('gridoria_onboarding_shots') || '0', 10) + 1;
        if (shots <= 3) {
            this.safeSet('gridoria_onboarding_shots', String(shots));
            if (shots >= 2) {
                const tip = document.getElementById('gameplay-onboarding-tip');
                if (tip) tip.classList.add('hidden');
            }
        }

        if (typeof effects !== 'undefined') effects.triggerHaptic('light');

        const valToPlace = this.currentShooterVal;
        const color = this.getTileColorHex(Math.abs(valToPlace));
        this.grid[targetRow][col] = valToPlace;
        if (valToPlace < 0) {
            this.iceGrid[targetRow][col] = 3;
        }

        this.renderGrid();

        const targetCell = this.getCellElement(targetRow, col);
        if (targetCell) {
            const tileEl = targetCell.querySelector('.tile');
            if (tileEl) {
                tileEl.classList.add('tile-launching');
                const distanceY = (this.ROWS - targetRow) * 55 + 40;
                tileEl.style.transform = `translateY(${distanceY}px) scale(0.7)`;
                requestAnimationFrame(() => {
                    tileEl.style.transform = 'translateY(0) scale(1)';
                    tileEl.classList.remove('tile-launching');
                });
            }

            if (typeof effects !== 'undefined' && this.currentShooterEl) {
                const shooterRect = this.currentShooterEl.getBoundingClientRect();
                const targetRect = targetCell.getBoundingClientRect();
                const pc = document.getElementById('particles-container');
                const containerRect = pc ? pc.getBoundingClientRect() : { left: 0, top: 0 };

                const startX = shooterRect.left + shooterRect.width / 2 - containerRect.left;
                const startY = shooterRect.top + shooterRect.height / 2 - containerRect.top;
                const endX = targetRect.left + targetRect.width / 2 - containerRect.left;
                const endY = targetRect.top + targetRect.height / 2 - containerRect.top;

                effects.createMotionTrail(startX, startY, endX, endY, color);
            }
        }

        this.generateNewShooterTile();

        setTimeout(() => {
            if (targetCell) {
                const tileEl = targetCell.querySelector('.tile');
                if (tileEl) {
                    tileEl.classList.remove('flying', 'tile-launching');
                    tileEl.classList.add('tile-landed');
                    setTimeout(() => tileEl.classList.remove('tile-landed'), 240);
                }
            }
            this.applyCeilingGravityAndMerge(() => {
                this.isAnimating = false;
                clearTimeout(this.animSafetyTimer);
                if (!this.mergedThisTurn) {
                    this.comboMeter = Math.max(0, this.comboMeter - 12);
                    this.comboMultiplier = this.comboMeter >= 80 ? 3 : this.comboMeter >= 40 ? 2 : 1;
                    this.updateUI();
                }
                this.checkGameOver();
                if (!this.isAnimating) this.setStatus(this.t('status_ready_next'), 'ready');
            }, { r: targetRow, c: col });
        }, 230);
    }

    generateNewShooterTile() {
        this.currentShooterVal = this.nextShooterVal;
        this.nextShooterVal = this._getRandomTileValue();
        this.updateShooterTiles();
    }

    _getRandomTileValue() {
        const boardMax = this.getMaxTileOnBoard();
        if (!this.sessionMaxTile || boardMax > this.sessionMaxTile) {
            this.sessionMaxTile = boardMax;
        }
        const currentMax = Math.max(boardMax, this.sessionMaxTile || 2);

        let options;
        if (currentMax < 128) {
            // Başlangıç Seviyesi (< 128): 2, 4, 8
            options = [{ val: 2, w: 50 }, { val: 4, w: 35 }, { val: 8, w: 15 }];
        } else if (currentMax < 256) {
            // 128'e Ulaşıldığında: 2, 4, 8, 16
            options = [{ val: 2, w: 25 }, { val: 4, w: 40 }, { val: 8, w: 25 }, { val: 16, w: 10 }];
        } else if (currentMax < 512) {
            // 256'ya Ulaşıldığında: 2 ARTIK GELMEZ (En düşük taş: 4)
            options = [{ val: 4, w: 40 }, { val: 8, w: 35 }, { val: 16, w: 20 }, { val: 32, w: 5 }];
        } else if (currentMax < 1024) {
            // 512'ye Ulaşıldığında: En düşük taş: 4 / 8
            options = [{ val: 4, w: 20 }, { val: 8, w: 40 }, { val: 16, w: 25 }, { val: 32, w: 10 }, { val: 64, w: 5 }];
        } else if (currentMax < 2048) {
            // 1K (1024)'e Ulaşıldığında: 2 ve 4 ARTIK GELMEZ! EN DÜŞÜK TAŞ EN AZ 8!
            options = [{ val: 8, w: 35 }, { val: 16, w: 30 }, { val: 32, w: 20 }, { val: 64, w: 10 }, { val: 128, w: 5 }];
        } else if (currentMax < 4096) {
            // 2K'ye Ulaşıldığında: EN DÜŞÜK TAŞ EN AZ 16! (2, 4, 8 elenir)
            options = [{ val: 16, w: 35 }, { val: 32, w: 30 }, { val: 64, w: 20 }, { val: 128, w: 10 }, { val: 256, w: 5 }];
        } else {
            // 4K (4096+) ve Üzeri: EN DÜŞÜK TAŞ EN AZ 32! (2, 4, 8, 16 elenir)
            options = [{ val: 32, w: 35 }, { val: 64, w: 30 }, { val: 128, w: 20 }, { val: 256, w: 10 }, { val: 512, w: 5 }];
        }

        if (!Array.isArray(this.recentSpawnedVals)) this.recentSpawnedVals = [];

        const lastVal = this.recentSpawnedVals[this.recentSpawnedVals.length - 1];
        const prevVal = this.recentSpawnedVals[this.recentSpawnedVals.length - 2];

        let filteredOptions = options.filter(o => o.val !== lastVal);
        if (prevVal !== undefined) {
            const noPingPong = filteredOptions.filter(o => o.val !== prevVal);
            if (noPingPong.length > 0) filteredOptions = noPingPong;
        }
        if (filteredOptions.length === 0) filteredOptions = options;

        const total = filteredOptions.reduce((s, o) => s + o.w, 0);
        let rand = Math.random() * total;
        let selectedVal = filteredOptions[0].val;
        for (const item of filteredOptions) {
            if (rand < item.w) {
                selectedVal = item.val;
                break;
            }
            rand -= item.w;
        }

        this.recentSpawnedVals.push(selectedVal);
        if (this.recentSpawnedVals.length > 4) this.recentSpawnedVals.shift();

        this.tilesSpawnedSinceLastFrozen += 1;
        if (this.score >= 200 && this.tilesSpawnedSinceLastFrozen >= this.nextFrozenSpawnInterval) {
            this.tilesSpawnedSinceLastFrozen = 0;
            this.nextFrozenSpawnInterval = 12 + Math.floor(Math.random() * 4);
            return -selectedVal;
        }

        return selectedVal;
    }

    isNextTilePeekActive() {
        return Date.now() < (this.nextTilePeekUntil || 0);
    }

    getPeekTimeRemainingSecs() {
        if (!this.isNextTilePeekActive()) return 0;
        return Math.max(0, Math.ceil((this.nextTilePeekUntil - Date.now()) / 1000));
    }

    formatPeekTimer(totalSecs) {
        const mins = Math.floor(totalSecs / 60);
        const secs = totalSecs % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    initPeekTimerLoop() {
        if (this.peekTimerInterval) clearInterval(this.peekTimerInterval);
        this.peekTimerInterval = setInterval(() => {
            if (this.isNextTilePeekActive()) {
                this.updateShooterTiles();
            } else if (this.wasPeekActiveLastTick) {
                this.wasPeekActiveLastTick = false;
                this.updateShooterTiles();
            }
        }, 1000);
    }

    unlockNextTilePeek() {
        const modal = document.getElementById('modal-peek-unlock');
        const UNLOCK_COST = 100;
        const DURATION_MS = 10 * 60 * 1000; // 10 minutes

        if (this.gems < UNLOCK_COST) {
            this.showToast(this.t('toast_not_enough_gems_feature', { cost: UNLOCK_COST }), '⚠️', this.t('toast_warn_title'));
            if (modal) modal.classList.add('hidden');
            return;
        }

        if (this.deductGems(UNLOCK_COST)) {
            this.nextTilePeekUntil = Date.now() + DURATION_MS;
            this.safeSet('gridoria_next_peek_until', this.nextTilePeekUntil.toString());
            if (modal) modal.classList.add('hidden');
            this.updateShooterTiles();
            this.showToast(this.t('toast_peek_unlocked'), '🔮', this.t('toast_feature_unlocked'));
            if (typeof sounds !== 'undefined') sounds.playLevelUp();
            if (typeof effects !== 'undefined') effects.triggerHaptic('heavy');
        }
    }

    unlockNextTilePeekFree() {
        const modal = document.getElementById('modal-peek-unlock');
        const DURATION_MS = 10 * 60 * 1000; // 10 minutes

        this.nextTilePeekUntil = Date.now() + DURATION_MS;
        this.safeSet('gridoria_next_peek_until', this.nextTilePeekUntil.toString());
        if (modal) modal.classList.add('hidden');
        this.updateShooterTiles();
        this.showToast(this.t('toast_peek_free_unlocked'), '📺', this.t('toast_ad_reward'));
        if (typeof sounds !== 'undefined') sounds.playLevelUp();
        if (typeof effects !== 'undefined') effects.triggerHaptic('heavy');
    }

    updateShooterTiles() {
        if (!this.currentShooterEl) return;
        const curAbs = Math.abs(this.currentShooterVal);
        const curFrozen = this.currentShooterVal < 0;
        const curDisplay = this.formatTileVal(curAbs);
        const curKClass = curAbs >= 1000 ? ` val-${this.formatTileVal(curAbs).toLowerCase()}` : '';
        this.currentShooterEl.className = `tile shooter-tile val-${curAbs}${curKClass}${curFrozen ? ' is-frozen ice-hp-3' : ''}`;
        if (curFrozen) {
            this.currentShooterEl.innerHTML = `
                <span class="tile-number">${curDisplay}</span>
                <span class="ice-hp-dots">❄️❄️❄️</span>
            `;
        } else {
            this.currentShooterEl.innerHTML = `<span class="tile-number">${curDisplay}</span>`;
        }

        if (this.nextTileEl) {
            const isPeekActive = this.isNextTilePeekActive();
            this.wasPeekActiveLastTick = isPeekActive;
            const nextBoxEl = this.nextTileEl.parentElement;
            if (nextBoxEl) nextBoxEl.classList.toggle('is-peek-locked-box', !isPeekActive);

            if (isPeekActive) {
                const nextAbs = Math.abs(this.nextShooterVal);
                const nextFrozen = this.nextShooterVal < 0;
                const nextDisplay = this.formatTileVal(nextAbs);
                const remSecs = this.getPeekTimeRemainingSecs();
                const timerStr = this.formatPeekTimer(remSecs);
                const nextKClass = nextAbs >= 1000 ? ` val-${this.formatTileVal(nextAbs).toLowerCase()}` : '';

                this.nextTileEl.className = `next-tile val-${nextAbs}${nextKClass}${nextFrozen ? ' is-frozen ice-hp-3' : ''}`;
                if (nextFrozen) {
                    this.nextTileEl.innerHTML = `
                        <span class="tile-number">${nextDisplay}</span>
                        <span class="ice-hp-dots">❄️❄️❄️</span>
                        <span class="next-peek-timer" title="Sıradaki Taş Görünürlüğü">⏱️ ${timerStr}</span>
                    `;
                } else {
                    this.nextTileEl.innerHTML = `
                        <span class="tile-number">${nextDisplay}</span>
                        <span class="next-peek-timer" title="Sıradaki Taş Görünürlüğü">⏱️ ${timerStr}</span>
                    `;
                }
            } else {
                this.nextTileEl.className = `next-tile is-peek-locked`;
                this.nextTileEl.innerHTML = `
                    <div class="next-locked-wrapper" title="Sıradaki Taşı Gör (10 Dk) - 100 💎">
                        <span class="next-lock-icon">🔒</span>
                        <span class="next-lock-cost">100 💎</span>
                    </div>
                `;
            }
        }
    }

    getMaxTileOnBoard() {
        let max = 2;
        for (let r = 0; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                const absVal = Math.abs(this.grid[r][c]);
                if (absVal > max) max = absVal;
            }
        }
        return max;
    }

    recalculateTargetGoal() {
        const maxTile = this.getMaxTileOnBoard();
        let target = 256;
        while (maxTile >= target) {
            target *= 2;
        }
        this.currentTargetGoal = target;
        this.safeSet('gridoria_target_goal', this.currentTargetGoal.toString());
        const targetValEl = document.getElementById('target-goal-val');
        if (targetValEl) targetValEl.innerText = this.formatTileVal(this.currentTargetGoal);
    }

    applyCeilingGravityAndMerge(callback, activeCell = null) {
        this.compactAllColumns();
        this.renderGrid();

        let merged = false;
        let currentActive = activeCell ? { r: activeCell.r, c: activeCell.c } : null;

        let mergeFound = false;
        let mergeTargetR = -1;
        let mergeTargetC = -1;
        let mergeSourceR = -1;
        let mergeSourceC = -1;

        // 1. Prioritize shot/active tile position as merge target for neighbors (ÜST/ÇARPIŞMA ilk sıradadır, sonra SOL, SAĞ ve ALT)
        if (currentActive && currentActive.r >= 0 && currentActive.r < this.ROWS && currentActive.c >= 0 && currentActive.c < this.COLS) {
            const ar = currentActive.r;
            const ac = currentActive.c;
            const activeVal = this.grid[ar][ac];

            if (activeVal > 0) {
                const priorityNeighbors = [
                    { r: ar - 1, c: ac, isAbove: true },
                    { r: ar, c: ac - 1, isAbove: false },
                    { r: ar, c: ac + 1, isAbove: false },
                    { r: ar + 1, c: ac, isAbove: false }
                ];

                for (const n of priorityNeighbors) {
                    if (n.r >= 0 && n.r < this.ROWS && n.c >= 0 && n.c < this.COLS) {
                        if (this.grid[n.r][n.c] === activeVal) {
                            mergeFound = true;
                            if (n.isAbove) {
                                mergeTargetR = n.r;
                                mergeTargetC = n.c;
                                mergeSourceR = ar;
                                mergeSourceC = ac;
                            } else {
                                mergeTargetR = ar;
                                mergeTargetC = ac;
                                mergeSourceR = n.r;
                                mergeSourceC = n.c;
                            }
                            break;
                        }
                    }
                }
            }
        }

        // 2. Secondary scan if active tile has no matching neighbor
        if (!mergeFound) {
            for (let r = 0; r < this.ROWS; r++) {
                for (let c = 0; c < this.COLS; c++) {
                    const val = this.grid[r][c];
                    if (val <= 0) continue;

                    // Check below
                    if (r + 1 < this.ROWS && this.grid[r + 1][c] === val) {
                        mergeFound = true;
                        mergeTargetR = r;
                        mergeTargetC = c;
                        mergeSourceR = r + 1;
                        mergeSourceC = c;
                        break;
                    }
                    // Check right
                    if (c + 1 < this.COLS && this.grid[r][c + 1] === val) {
                        mergeFound = true;
                        mergeTargetR = r;
                        mergeTargetC = c;
                        mergeSourceR = r;
                        mergeSourceC = c + 1;
                        break;
                    }
                }
                if (mergeFound) break;
            }
        }

        if (mergeFound) {
            merged = true;
            this.executeMerge(mergeTargetR, mergeTargetC, mergeSourceR, mergeSourceC);
            const nextActiveCell = { r: mergeTargetR, c: mergeTargetC };
            setTimeout(() => {
                this.applyCeilingGravityAndMerge(callback, nextActiveCell);
            }, 420);
        } else {
            this.compactAllColumns();
            this.renderGrid();
            if (callback) callback();
        }
    }

    executeMerge(targetR, targetC, sourceR, sourceC) {
        this.mergedThisTurn = true;
        this.mergesThisTurn += 1;
        const sourceCell = this.getCellElement(sourceR, sourceC);
        const targetCell = this.getCellElement(targetR, targetC);

        const val = this.grid[targetR][targetC];
        const newVal = val * 2;

        if (sourceCell && targetCell) {
            const sourceTile = sourceCell.querySelector('.tile');
            if (sourceTile) {
                sourceTile.classList.add('sliding-merge');
                const tRect = targetCell.getBoundingClientRect();
                const sRect = sourceCell.getBoundingClientRect();
                const moveX = tRect.left - sRect.left;
                const moveY = tRect.top - sRect.top;
                sourceTile.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
            }
        }

        setTimeout(() => {
            if (sourceCell) {
                const sTile = sourceCell.querySelector('.tile');
                if (sTile) sTile.remove();
            }
            this.grid[targetR][targetC] = newVal;
            this.grid[sourceR][sourceC] = 0;
            this.compactAllColumns();
            this.renderGrid();

            const directNeighbors = [
                [targetR - 1, targetC],
                [targetR + 1, targetC],
                [targetR, targetC - 1],
                [targetR, targetC + 1]
            ];

            let unfrozenCount = 0;
            let crackedCount = 0;
            const processedKeys = new Set();

            for (const [nr, nc] of directNeighbors) {
                if (nr >= 0 && nr < this.ROWS && nc >= 0 && nc < this.COLS) {
                    const key = `${nr},${nc}`;
                    if (!processedKeys.has(key) && this.grid[nr][nc] < 0) {
                        processedKeys.add(key);
                        if (!this.iceGrid[nr][nc] || this.iceGrid[nr][nc] <= 0) this.iceGrid[nr][nc] = 3;
                        this.iceGrid[nr][nc] -= 1;

                        if (this.iceGrid[nr][nc] <= 0) {
                            this.grid[nr][nc] = Math.abs(this.grid[nr][nc]);
                            this.iceGrid[nr][nc] = 0;
                            unfrozenCount += 1;
                        } else {
                            crackedCount += 1;
                        }

                        const cellEl = this.getCellElement(nr, nc);
                        if (cellEl) {
                            const tileEl = cellEl.querySelector('.tile');
                            if (tileEl) {
                                tileEl.classList.remove('ice-shatter');
                                void tileEl.offsetWidth;
                                tileEl.classList.add('ice-shatter');
                            }
                        }
                    }
                }
            }

            if (unfrozenCount > 0) {
                this.setStatus('💥 BUZ TAMAMEN ÇÖZÜLDÜ!', 'merge');
                if (typeof sounds !== 'undefined') sounds.playLevelUp();
                if (typeof effects !== 'undefined') effects.triggerHaptic('heavy');
            } else if (crackedCount > 0) {
                this.setStatus('❄️ Buz Çatlıyor! (Komşu Birleşme)', 'merge');
                if (typeof sounds !== 'undefined') sounds.playMerge(1);
                if (typeof effects !== 'undefined') effects.triggerHaptic('medium');
            }

            const pointsGained = newVal;
            this.score += pointsGained;
            this.setStatus(`${newVal}! +${pointsGained} puan`, 'merge');
            this.missionProgress.merges += 1;
            this.missionProgress.maxTile = Math.max(this.missionProgress.maxTile, newVal);
            this.missionProgress.score = Math.max(this.missionProgress.score, this.score);
            if (newVal > this.bestTile) {
                this.bestTile = newVal;
                this.safeSet('gridoria_best_tile', this.bestTile.toString());
            }
            this.checkMissionCompletion();

            if (this.score > this.highScore) {
                this.highScore = this.score;
            }

            const gemReward = newVal >= 8192 ? 10 : newVal >= 4096 ? 5 : newVal >= 2048 ? 2 : newVal >= 1024 ? 1 : 0;
            if (gemReward > 0) {
                this.gems += gemReward;
                this.setStatus(`+${gemReward} 💎 Harika Birleşme! (${this.formatTileVal(newVal)})`, 'ready');
            }

            // 🎯 Dynamic Milestone Goal Progression (256 ➔ 512 ➔ 1024 ➔ 2K...)
            if (newVal >= this.currentTargetGoal) {
                const reachedGoal = this.currentTargetGoal;
                const extraGems = reachedGoal >= 4096 ? 5 : reachedGoal >= 2048 ? 3 : reachedGoal >= 1024 ? 2 : 1;

                this.gems += extraGems;
                this.recalculateTargetGoal();

                // ⭐ Google Play In-App Review & Achievement when reaching major milestone
                if (reachedGoal >= 2048 && typeof NativeBridge !== 'undefined') {
                    if (typeof NativeBridge.requestInAppReview === 'function') {
                        setTimeout(() => NativeBridge.requestInAppReview(), 2500);
                    }
                    if (typeof NativeBridge.unlockAchievement === 'function') {
                        NativeBridge.unlockAchievement('achievement_reach_2048');
                    }
                }

                if (typeof sounds !== 'undefined') sounds.playLevelUp();
                if (typeof effects !== 'undefined') {
                    effects.triggerHaptic('heavy');
                    effects.showConfetti();
                }

                const targetBox = document.getElementById('target-goal-box');
                if (targetBox) {
                    targetBox.classList.add('target-achieved');
                    setTimeout(() => targetBox.classList.remove('target-achieved'), 900);
                }

                this.showToast(
                    this.t('toast_target_reached_body', {
                        reached: this.formatTileVal(reachedGoal),
                        gems: extraGems,
                        next: this.formatTileVal(this.currentTargetGoal)
                    }),
                    '🎯',
                    this.t('toast_target_reached_title')
                );
            }

            if (typeof sounds !== 'undefined') sounds.playMerge(this.mergesThisTurn + (this.comboMultiplier > 1 ? 2 : 0));
            if (typeof effects !== 'undefined') effects.triggerHaptic(this.comboMultiplier >= 3 ? 'heavy' : 'medium');
            if (this.comboMultiplier >= 3 || this.mergesThisTurn >= 2) {
                const bw = document.querySelector('.grid-board-wrapper');
                if (bw) {
                    bw.classList.remove('board-combo-shake');
                    void bw.offsetWidth;
                    bw.classList.add('board-combo-shake');
                    setTimeout(() => bw.classList.remove('board-combo-shake'), 260);
                }
            }

            const color = this.getTileColorHex(newVal);

            this.renderGrid();

            const updatedTargetCell = this.getCellElement(targetR, targetC);
            if (updatedTargetCell) {
                const tileEl = updatedTargetCell.querySelector('.tile');
                if (tileEl) {
                    tileEl.classList.remove('tile-water-drop', 'water-drop-merge');
                    void tileEl.offsetWidth;
                    tileEl.classList.add('tile-water-drop');
                    setTimeout(() => tileEl.classList.remove('tile-water-drop'), 460);
                }

                if (typeof effects !== 'undefined') {
                    const tRect = updatedTargetCell.getBoundingClientRect();
                    const pc = document.getElementById('particles-container');
                    const containerRect = pc ? pc.getBoundingClientRect() : { left: 0, top: 0 };
                    const popupX = tRect.left + tRect.width / 2 - containerRect.left;
                    const popupY = tRect.top + tRect.height / 2 - containerRect.top;

                    const isFever = typeof this.isFeverActive !== 'undefined' && this.isFeverActive;
                    const scoreText = isFever
                        ? this.t('popup_fever_x2', { pts: pointsGained })
                        : this.comboMultiplier > 1 ? `+${pointsGained} x${this.comboMultiplier}!` : `+${pointsGained}`;
                    effects.showScorePopup(popupX, popupY, scoreText, isFever);
                }
            }

            this.saveData();
            this.updateUI();
        }, 230);
    }

    getTileColorHex(val) {
        const colors = {
            2: '#0077f6',
            4: '#00ab9c',
            8: '#154cce',
            16: '#d61444',
            24: '#7614d9',
            32: '#e67300',
            48: '#e11d48',
            64: '#8c14d9',
            96: '#0284c7',
            128: '#4cb800',
            256: '#c20829',
            512: '#bf190c',
            1024: '#ff9900',
            2048: '#ffe000',
            4096: '#06b6d4',
            8192: '#ec4899',
            16384: '#8b5cf6',
            32768: '#10b981',
            65536: '#f97316',
            131072: '#3b82f6',
            262144: '#e11d48',
            524288: '#d946ef',
            1048576: '#ffd700',
            2097152: '#00f2fe',
            4194304: '#ff007f',
            8388608: '#ffffff'
        };
        return colors[val] || '#00eed8';
    }

    deductGems(amount) {
        if (this.gems >= amount) {
            this.gems -= amount;
            this.saveData();
            this.updateUI();
            return true;
        }
        return false;
    }

    addGems(amount) {
        this.gems += amount;
        this.saveData();
        this.updateUI();
    }

    showToast(text, icon = '★', title = 'BİLGİ') {
        const toast = document.getElementById('mission-toast');
        const toastTitle = document.getElementById('mission-toast-title');
        const toastText = document.getElementById('mission-toast-text');
        const toastIcon = document.getElementById('mission-toast-icon') || document.querySelector('.mission-toast-icon');
        if (!toast) return;

        if (toastTitle) toastTitle.innerText = title;
        if (toastText) toastText.innerText = text;
        if (toastIcon) toastIcon.innerText = icon;

        toast.classList.remove('hidden');

        if (this.toastTimeout) clearTimeout(this.toastTimeout);
        this.toastTimeout = setTimeout(() => {
            toast.classList.add('hidden');
        }, 3500);
    }

    updateUI() {
        if (this.scoreEl) {
            if (this.lastDisplayedScore !== undefined && this.lastDisplayedScore !== this.score && this.score > 0) {
                this.bumpScoreDisplay();
            }
            this.lastDisplayedScore = this.score;
            this.scoreEl.innerText = this.formatNum(this.score);
        }
        if (this.highScoreEl) this.highScoreEl.innerText = this.formatNum(this.highScore);
        if (this.gemsEl) this.gemsEl.innerText = this.formatNum(this.gems);
        const shopGemsVal = document.getElementById('shop-gems-val');
        if (shopGemsVal) shopGemsVal.innerText = this.formatNum(this.gems);

        this.recalculateTargetGoal();
        this.renderMetaProgress();
    }

    t(key, params = {}) {
        return (window.i18n && typeof window.i18n.t === 'function') ? window.i18n.t(key, params) : key;
    }

    formatNum(val) {
        const locale = (window.i18n && typeof window.i18n.getLocale === 'function') ? window.i18n.getLocale() : 'en-US';
        return Number(val || 0).toLocaleString(locale);
    }

    applyProductPrices(pricesMap) {
        const isTr = window.i18n && window.i18n.getLang() === 'tr';
        const defaults = isTr
            ? {
                'com.mawelly.gridoria.gems100': '₺29.99',
                'com.mawelly.gridoria.gems500': '₺99.99',
                'com.mawelly.gridoria.gems1200': '₺199.99',
                'com.mawelly.gridoria.gems3000': '₺399.99',
                'com.mawelly.gridoria.starterpack': '₺49.99',
                'com.mawelly.gridoria.vip': '₺299.99'
            }
            : {
                'com.mawelly.gridoria.gems100': '$0.99',
                'com.mawelly.gridoria.gems500': '$2.99',
                'com.mawelly.gridoria.gems1200': '$5.99',
                'com.mawelly.gridoria.gems3000': '$11.99',
                'com.mawelly.gridoria.starterpack': '$1.49',
                'com.mawelly.gridoria.vip': '$8.99'
            };

        const merged = Object.assign({}, defaults, pricesMap || {});
        document.querySelectorAll('.store-price-label[data-product-id]').forEach(el => {
            const pid = el.dataset.productId;
            if (pid && merged[pid]) {
                el.innerText = merged[pid];
            }
        });
    }

    updateExtraSettingsUI() {
        const musicOn = (typeof sounds !== 'undefined' && typeof sounds.musicEnabled === 'boolean')
            ? sounds.musicEnabled
            : (this.safeGet('gridoria_music_enabled') !== 'false');
        const musicCard = document.getElementById('btn-toggle-music-card');
        const musicTitle = document.getElementById('text-music-title');
        const musicIcon = document.getElementById('icon-music-state');
        if (musicCard) {
            musicCard.classList.toggle('active', musicOn);
            musicCard.classList.toggle('off', !musicOn);
        }
        if (musicTitle) musicTitle.innerText = this.t(musicOn ? 'music_on' : 'music_off');
        if (musicIcon) musicIcon.innerText = musicOn ? '🎵' : '🔇';

        const notifOn = this.safeGet('gridoria_notifications_enabled') !== 'false';
        const notifCard = document.getElementById('btn-toggle-notif-card');
        const notifTitle = document.getElementById('text-notif-title');
        const notifIcon = document.getElementById('icon-notif-state');
        if (notifCard) {
            notifCard.classList.toggle('active', notifOn);
            notifCard.classList.toggle('off', !notifOn);
        }
        if (notifTitle) notifTitle.innerText = this.t(notifOn ? 'notif_on' : 'notif_off');
        if (notifIcon) notifIcon.innerText = notifOn ? '🔔' : '🔕';

        const curLang = (window.i18n && typeof window.i18n.getLang === 'function') ? window.i18n.getLang() : 'en';
        document.querySelectorAll('.lang-pill-btn[data-lang-code]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-lang-code') === curLang);
        });
    }

    updateWeeklyCountdown() {
        const el = document.getElementById('lb-weekly-countdown');
        if (!el) return;
        const isWeekly = (this.currentLeaderboardMode === 'weekly');
        el.classList.toggle('hidden', !isWeekly);
        if (!isWeekly) return;
        const now = new Date();
        const day = now.getDay(); // 0=Sun .. 6=Sat
        const daysUntilMon = day === 0 ? 1 : (8 - day);
        const nextMon = new Date(now);
        nextMon.setDate(now.getDate() + daysUntilMon);
        nextMon.setHours(0, 0, 0, 0);
        const diff = Math.max(0, nextMon - now);
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / (1000 * 60)) % 60);
        el.innerText = this.t('weekly_reset_label', { time: `${d}d ${h}h ${m}m` });
    }

    bumpScoreDisplay() {
        const scoreBox = document.getElementById('gridoria-score-box');
        if (!scoreBox) return;
        scoreBox.classList.remove('score-bump');
        void scoreBox.offsetWidth;
        scoreBox.classList.add('score-bump');
        setTimeout(() => scoreBox.classList.remove('score-bump'), 220);
    }

    getMissionGoals() {
        return {
            merges: [this.missionProgress.merges, 10, 5, this.t('mission_merges', { count: 10 })],
            tile: [this.missionProgress.maxTile, 128, 8, this.t('mission_tile', { tile: 128 })],
            score: [this.missionProgress.score, 500, 8, this.t('mission_score', { score: 500 })]
        };
    }

    renderMetaProgress() {
        const goals = this.getMissionGoals();
        Object.entries(goals).forEach(([name, [value, target, reward, label]]) => {
            const valueEl = document.getElementById(`mission-${name === 'tile' ? 'tile' : name}`);
            const labelEl = document.getElementById(`mission-label-${name === 'tile' ? 'tile' : name}`);
            const button = document.querySelector(`[data-mission="${name}"]`);
            if (labelEl) labelEl.innerText = label;
            if (!valueEl || !button) return;
            valueEl.innerText = `${Math.min(value, target)}/${target}`;
            const claimed = this.missionProgress.claimed.includes(name);
            button.classList.toggle('ready', value >= target && !claimed);
            button.classList.toggle('claimed', claimed);
            button.innerText = claimed ? this.t('mission_claimed_btn') : `+${reward}`;
        });
        const difficultyLabel = document.getElementById('difficulty-label');
        if (difficultyLabel) {
            const level = this.score >= 3500 ? 4 : this.score >= 1200 ? 3 : this.score >= 350 ? 2 : 1;
            difficultyLabel.innerText = this.t('mission_level_label', { level });
        }
    }

    claimMission(name) {
        const goals = this.getMissionGoals();
        const [value, target, reward, label] = goals[name] || [0, 1, 0, name];
        if (value < target || this.missionProgress.claimed.includes(name)) return;
        this.missionProgress.claimed.push(name);
        this.addGems(reward);
        this.showToast(this.t('mission_claimed_toast', { label, reward }), '💎', this.t('reward_claimed_title'));
        this.setStatus(this.t('mission_claimed_status', { reward }), 'ready');
        this.renderMetaProgress();
    }

    checkMissionCompletion() {
        const goals = this.getMissionGoals();
        Object.entries(goals).forEach(([name, [value, target, reward, label]]) => {
            const claimed = this.missionProgress.claimed.includes(name);
            const notified = this.missionProgress.notified.includes(name);
            if (value >= target && !claimed && !notified) {
                this.missionProgress.notified.push(name);
                this.showToast(this.t('mission_done_toast', { label, reward }), '🎯', this.t('mission_completed'));
                this.setStatus(this.t('mission_done_ready_status', { reward }), 'ready');
                if (typeof sounds !== 'undefined') sounds.playLevelUp();
                if (typeof effects !== 'undefined') effects.triggerHaptic('success');
            }
        });
        this.renderMetaProgress();
    }

    getDailyRewardsConfig() {
        const dLbl = this.t('drone_label');
        return [
            { day: 1, gems: 5, hammer: 0, bomb: 0, title: this.t('daily_day_n', { n: 1 }), label: '5 💎', icon: '💎' },
            { day: 2, gems: 10, hammer: 1, bomb: 0, title: this.t('daily_day_n', { n: 2 }), label: '10 💎 + 🛸', icon: '🛸' },
            { day: 3, gems: 15, hammer: 0, bomb: 0, title: this.t('daily_day_n', { n: 3 }), label: '15 💎', icon: '💎' },
            { day: 4, gems: 15, hammer: 0, bomb: 1, title: this.t('daily_day_n', { n: 4 }), label: `15 💎 + ${dLbl}`, icon: '🎯' },
            { day: 5, gems: 20, hammer: 1, bomb: 0, title: this.t('daily_day_n', { n: 5 }), label: '20 💎 + 🛸', icon: '🛸' },
            { day: 6, gems: 25, hammer: 0, bomb: 1, title: this.t('daily_day_n', { n: 6 }), label: `25 💎 + ${dLbl}`, icon: '🎯' },
            { day: 7, gems: 40, hammer: 1, bomb: 1, title: this.t('daily_day_7'), label: '40 💎 + 🛸 + 🎯', isMega: true }
        ];
    }

    getDailyRewardState() {
        const today = new Date().toISOString().slice(0, 10);
        const lastClaimDate = this.safeGet('gridoria_daily_last_claim_date') || this.safeGet('gridoria_daily_reward_claim') || '';
        let streak = parseInt(this.safeGet('gridoria_daily_streak') || '1', 10);

        const claimedToday = (lastClaimDate === today);

        if (!claimedToday && lastClaimDate) {
            const lastDate = new Date(lastClaimDate);
            const currentDate = new Date(today);
            const diffDays = Math.round((currentDate - lastDate) / (1000 * 60 * 60 * 24));

            if (diffDays > 1) {
                streak = 1;
            }
        }

        return {
            today,
            lastClaimDate,
            claimedToday,
            currentStreak: Math.min(Math.max(1, streak), 7)
        };
    }

    openDailyRewardModal() {
        const modal = document.getElementById('modal-daily');
        if (!modal) return;

        this.renderDailyRewardModal();
        modal.classList.remove('hidden');
        this.startDailyCountdownTimer();
    }

    renderDailyRewardModal() {
        const container = document.getElementById('daily-grid-container');
        const claimBtn = document.getElementById('btn-claim-daily');
        const subtitle = document.getElementById('daily-reward-subtitle');
        if (!container) return;

        const state = this.getDailyRewardState();
        const rewards = this.getDailyRewardsConfig();
        const activeDay = state.claimedToday ? state.currentStreak : (state.currentStreak > 7 ? 1 : state.currentStreak);

        container.innerHTML = '';

        rewards.forEach(r => {
            const card = document.createElement('div');
            const isClaimed = r.day < activeDay || (r.day === activeDay && state.claimedToday);
            const isActive = r.day === activeDay && !state.claimedToday;
            const isLocked = r.day > activeDay;

            card.className = `daily-card ${r.isMega ? 'mega-card' : ''} ${isClaimed ? 'claimed-day' : ''} ${isActive ? 'active-day' : ''} ${isLocked ? 'locked-day' : ''}`;

            const droneSvgHtml = `<svg viewBox="0 0 92 78" class="military-drone-svg daily-drone-svg" fill="none"><path d="M46 4 L88 52 L72 68 L58 58 L46 62 L34 58 L20 68 L4 52 Z" fill="#0f172a" stroke="#00f2fe" stroke-width="2.5"/><circle cx="46" cy="44" r="7" fill="#00f2fe"/><circle cx="46" cy="18" r="3" fill="#ef4444"/><polygon points="37,60 43,60 40,75" fill="#00f2fe"/><polygon points="49,60 55,60 52,75" fill="#00f2fe"/></svg>`;

            if (r.isMega) {
                card.innerHTML = `
                    <div class="daily-card-header">${r.title}</div>
                    <div class="daily-card-body">
                        <div class="mega-rewards-row">
                            <div class="mega-reward-item"><span>💎</span> ${r.gems}</div>
                            <div class="mega-reward-item"><span>🛸</span> 1x</div>
                            <div class="mega-reward-item"><span class="daily-drone-icon">${droneSvgHtml}</span> 1x</div>
                        </div>
                    </div>
                    ${isClaimed ? '<div class="daily-card-checkmark">✓</div>' : ''}
                `;
            } else {
                const iconHtml = (r.bomb > 0)
                    ? `<span class="daily-card-icon daily-drone-icon">${droneSvgHtml}</span>`
                    : `<span class="daily-card-icon">${r.icon}</span>`;
                card.innerHTML = `
                    <div class="daily-card-header">${r.title}</div>
                    <div class="daily-card-body">
                        ${iconHtml}
                        <span class="daily-card-val">${r.label}</span>
                    </div>
                    ${isClaimed ? '<div class="daily-card-checkmark">✓</div>' : ''}
                `;
            }

            container.appendChild(card);
        });

        if (claimBtn) {
            if (state.claimedToday) {
                claimBtn.innerText = this.t('daily_already_btn');
                claimBtn.classList.add('disabled');
            } else {
                claimBtn.innerText = this.t('claim_reward');
                claimBtn.classList.remove('disabled');
            }
        }

        if (subtitle) {
            subtitle.innerText = state.claimedToday
                ? this.t('daily_claimed_sub')
                : this.t('daily_keep_streak_sub');
        }
    }

    startDailyCountdownTimer() {
        if (this.dailyTimerInterval) clearInterval(this.dailyTimerInterval);

        const updateTimer = () => {
            const timerValEl = document.getElementById('daily-timer-val');
            if (!timerValEl) return;
            const st = this.getDailyRewardState();
            if (!st.claimedToday) {
                timerValEl.innerText = this.t('daily_ready_label');
                return;
            }
            const now = new Date();
            const midnight = new Date();
            midnight.setHours(24, 0, 0, 0);
            const diff = Math.max(0, midnight - now);

            const hours = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0');
            const minutes = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0');
            const seconds = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
            timerValEl.innerText = `${hours} : ${minutes} : ${seconds}`;
        };

        updateTimer();
        this.dailyTimerInterval = setInterval(updateTimer, 1000);
    }

    showDailyRewardIfAvailable() {
        const gamesPlayed = parseInt(this.safeGet('gridoria_gameover_count') || '0', 10);
        const seenIntro = this.safeGet('gridoria_seen_first_menu') === 'true';
        if (!seenIntro && gamesPlayed === 0) {
            this.safeSet('gridoria_seen_first_menu', 'true');
            return;
        }
        const state = this.getDailyRewardState();
        if (!state.claimedToday) {
            this.openDailyRewardModal();
        }
    }

    claimDailyReward() {
        const state = this.getDailyRewardState();
        const modal = document.getElementById('modal-daily');

        if (state.claimedToday) {
            if (modal) modal.classList.add('hidden');
            this.showToast(this.t('toast_daily_already'), '✔');
            return;
        }

        const rewards = this.getDailyRewardsConfig();
        const currentReward = rewards.find(r => r.day === state.currentStreak) || rewards[0];

        // Save Claim Date & Advance Streak
        this.safeSet('gridoria_daily_last_claim_date', state.today);
        this.safeSet('gridoria_daily_reward_claim', state.today);

        const nextStreak = state.currentStreak >= 7 ? 1 : state.currentStreak + 1;
        this.safeSet('gridoria_daily_streak', nextStreak.toString());

        // Grant Rewards: Gems + Free Powerups
        if (currentReward.gems > 0) {
            this.addGems(currentReward.gems);
        }
        if (currentReward.hammer > 0 && typeof powerups !== 'undefined') {
            powerups.addFreeCount('hammer', currentReward.hammer);
        }
        if (currentReward.bomb > 0 && typeof powerups !== 'undefined') {
            powerups.addFreeCount('bomb', currentReward.bomb);
        }

        if (modal) modal.classList.add('hidden');
        if (typeof sounds !== 'undefined') sounds.playLevelUp();

        // Toast feedback message
        let rewardMsg = this.t('toast_daily_claimed', { gems: currentReward.gems });
        if (currentReward.hammer > 0 && currentReward.bomb > 0) {
            rewardMsg = this.t('toast_daily_mega', { gems: currentReward.gems });
        } else if (currentReward.hammer > 0) {
            rewardMsg = this.t('toast_daily_ufo', { gems: currentReward.gems });
        } else if (currentReward.bomb > 0) {
            rewardMsg = this.t('toast_daily_drone', { gems: currentReward.gems });
        }

        this.showToast(rewardMsg, '🎁');

        const widgetCheck = document.querySelector('#menu-btn-daily-widget .check-icon');
        if (widgetCheck) widgetCheck.style.display = 'block';
    }

    applyCustomBgPhoto() {
        const savedCustomBg = this.safeGet('gridoria_custom_bg');
        if (savedCustomBg) {
            document.body.style.backgroundImage = `url(${savedCustomBg})`;
            document.body.style.backgroundSize = 'cover';
            document.body.style.backgroundPosition = 'center center';
            document.body.style.backgroundRepeat = 'no-repeat';
            document.body.style.backgroundAttachment = 'fixed';

            const thumb = document.querySelector('#card-custom-bg .custom-bg-thumb');
            const icon = document.getElementById('icon-custom-bg-preview');
            const badge = document.getElementById('badge-custom-bg-price');
            if (thumb) {
                thumb.style.backgroundImage = `url(${savedCustomBg})`;
                thumb.style.backgroundSize = 'cover';
                thumb.style.backgroundPosition = 'center';
            }
            if (icon) icon.innerText = '📷';
            if (badge) badge.innerText = `${this.t('change_label')} 📷`;
        }
    }

    updateCustomBgCardPreview() {
        const savedCustomBg = this.safeGet('gridoria_custom_bg');
        const isVip = this.isVip || (this.safeGet('gridoria_is_vip') === 'true');
        const isCustomUnlocked = GRIDORIA_TEST_UNLOCK_ALL_COSMETICS || (Array.isArray(this.unlockedBgs) && this.unlockedBgs.includes('custom'));
        const thumb = document.querySelector('#card-custom-bg .custom-bg-thumb');
        const icon = document.getElementById('icon-custom-bg-preview');
        const badge = document.getElementById('badge-custom-bg-price');

        if (savedCustomBg && thumb) {
            thumb.style.backgroundImage = `url(${savedCustomBg})`;
            thumb.style.backgroundSize = 'cover';
            thumb.style.backgroundPosition = 'center';
        }
        if (savedCustomBg && icon) icon.innerText = '📷';

        if (!badge) return;
        if (!isCustomUnlocked) {
            badge.className = 'bg-price-badge';
            badge.innerText = '🔒 250 💎';
        } else if (savedCustomBg) {
            badge.innerText = isVip ? `${this.t('change_label')} 👑` : `${this.t('change_label')} (💎500)`;
        } else {
            badge.innerText = isVip ? this.t('choose_photo_vip') : this.t('unlocked');
        }
    }

    openCustomBgConfirmModal() {
        const modal = document.getElementById('modal-custom-bg-confirm');
        const iconEl = document.getElementById('confirm-custom-bg-icon');
        const descEl = document.getElementById('confirm-custom-bg-desc');
        const labelEl = document.getElementById('confirm-custom-bg-price-label');
        const valEl = document.getElementById('confirm-custom-bg-price-val');
        const buyBtn = document.getElementById('btn-buy-custom-bg');

        const isVip = this.isVip || (this.safeGet('gridoria_is_vip') === 'true');

        if (isVip) {
            if (iconEl) iconEl.innerText = '👑';
            if (descEl) descEl.innerText = this.t('custom_bg_vip_desc');
            if (labelEl) labelEl.innerText = this.t('custom_bg_vip_label');
            if (valEl) valEl.innerText = this.t('custom_bg_vip_val');
            if (buyBtn) buyBtn.innerText = this.t('custom_bg_vip_btn');
        } else {
            if (iconEl) iconEl.innerText = '📸';
            if (descEl) descEl.innerText = this.t('custom_bg_paid_desc');
            if (labelEl) labelEl.innerText = this.t('upload_fee');
            if (valEl) valEl.innerText = this.t('custom_bg_fee_val');
            if (buyBtn) buyBtn.innerText = this.t('select_photo');
        }

        if (modal) modal.classList.remove('hidden');
    }

    showConfirmDialog({ icon = '⚠️', title = 'Emin misiniz?', desc = '', okText = 'TAMAM', cancelText = 'İPTAL', okBtnBg = '', onConfirm = null } = {}) {
        const modal = document.getElementById('modal-confirm-dialog');
        const iconEl = document.getElementById('confirm-dialog-icon');
        const titleEl = document.getElementById('confirm-dialog-title');
        const descEl = document.getElementById('confirm-dialog-desc');
        const cancelBtn = document.getElementById('btn-confirm-dialog-cancel');
        const okBtn = document.getElementById('btn-confirm-dialog-ok');

        if (!modal || !okBtn || !cancelBtn) return;

        if (iconEl) iconEl.innerText = icon;
        if (titleEl) titleEl.innerText = title;
        if (descEl) descEl.innerText = desc;
        if (okBtn) {
            okBtn.innerText = okText;
            okBtn.style.background = okBtnBg || 'linear-gradient(135deg, #ef4444, #dc2626)';
        }
        if (cancelBtn) cancelBtn.innerText = cancelText;

        const newOkBtn = okBtn.cloneNode(true);
        okBtn.parentNode.replaceChild(newOkBtn, okBtn);

        const newCancelBtn = cancelBtn.cloneNode(true);
        cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

        modal.classList.remove('hidden');

        newCancelBtn.addEventListener('click', (e) => {
            if (e) e.stopPropagation();
            modal.classList.add('hidden');
        });

        newOkBtn.addEventListener('click', (e) => {
            if (e) e.stopPropagation();
            modal.classList.add('hidden');
            if (typeof onConfirm === 'function') onConfirm();
        });
    }

    openCropModal(imageSrc, targetType = 'bg') {
        this.rawCropImageSrc = imageSrc;
        this.cropTargetType = targetType || 'bg';
        this.cropRotation = 0;
        this.cropZoom = 1;

        const cropModal = document.getElementById('modal-crop-photo');
        const cropImg = document.getElementById('crop-image-target');
        const zoomSlider = document.getElementById('crop-zoom-slider');

        if (cropImg) {
            cropImg.src = imageSrc;
            cropImg.style.transform = 'scale(1) rotate(0deg)';
        }
        if (zoomSlider) zoomSlider.value = 1;
        if (cropModal) cropModal.classList.remove('hidden');
    }

    updateCropTransform() {
        const cropImg = document.getElementById('crop-image-target');
        if (cropImg) {
            cropImg.style.transform = `scale(${this.cropZoom}) rotate(${this.cropRotation}deg)`;
        }
    }

    applyCroppedImage() {
        const cropImg = document.getElementById('crop-image-target');
        if (!cropImg || !this.rawCropImageSrc) return;

        const isAvatar = (this.cropTargetType === 'avatar');
        const canvas = document.createElement('canvas');
        canvas.width = isAvatar ? 512 : 1080;
        canvas.height = isAvatar ? 512 : 1920;
        const ctx = canvas.getContext('2d');

        const img = new Image();
        img.onload = () => {
            ctx.fillStyle = '#070a12';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.save();
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate((this.cropRotation * Math.PI) / 180);

            const isRotated90 = (this.cropRotation % 180 !== 0);
            const targetW = isRotated90 ? canvas.height : canvas.width;
            const targetH = isRotated90 ? canvas.width : canvas.height;

            const scaleW = targetW / img.width;
            const scaleH = targetH / img.height;
            const baseScale = Math.max(scaleW, scaleH);
            const finalScale = baseScale * this.cropZoom;

            const drawW = img.width * finalScale;
            const drawH = img.height * finalScale;

            ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
            ctx.restore();

            const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.90);

            if (isAvatar) {
                // 👤 PROFILE AVATAR PHOTO ONLY
                this.userAvatar = croppedDataUrl;
                this.selectedAvatarTemp = croppedDataUrl;
                this.safeSet('gridoria_user_avatar', croppedDataUrl);
                
                this.safeSet('gridoria_custom_avatar', croppedDataUrl);
                const profileCircle = document.getElementById('btn-profile-avatar-circle');
                if (profileCircle) this.renderAvatarElement(profileCircle, croppedDataUrl);
                const editPreviewCircle = document.querySelector('.edit-avatar-preview-circle');
                if (editPreviewCircle) this.renderAvatarElement(editPreviewCircle, croppedDataUrl);
                this.updateProfileModalStats();

                const cropModal = document.getElementById('modal-crop-photo');
                if (cropModal) cropModal.classList.add('hidden');

                this.showToast('Profil Fotoğrafı Güncellendi! 👤', '✨');
                return;
            }

            // 🎨 CUSTOM BACKGROUND THEME ONLY
            this.safeSet('gridoria_custom_bg', croppedDataUrl);

            if (!Array.isArray(this.unlockedBgs)) this.unlockedBgs = ['walnut', 'wood'];
            if (!this.unlockedBgs.includes('custom')) {
                this.unlockedBgs.push('custom');
                this.safeSet('gridoria_unlocked_bgs', JSON.stringify(this.unlockedBgs));
            }

            this.currentBgTheme = 'custom';
            document.body.dataset.bgTheme = 'custom';
            document.body.dataset.theme = 'custom';
            this.applyCustomBgPhoto();

            document.querySelectorAll('.bg-card').forEach(card => {
                card.classList.toggle('active', card.dataset.bg === 'custom');
            });
            this.safeSet('gridoria_bg_theme', 'custom');

            const cropModal = document.getElementById('modal-crop-photo');
            if (cropModal) cropModal.classList.add('hidden');

            this.showToast('Fotoğraf Teması Tam Oturtuldu! 📸', '🎨');
        };
        img.src = this.rawCropImageSrc;
    }

    selectBgTheme(bgKey, cost = 250) {
        if (!Array.isArray(this.unlockedBgs)) {
            this.unlockedBgs = ['forest', 'walnut', 'wood'];
        }

        const themeNames = {
            forest: 'Kraliyet Ormanı', royal_sky: 'Gökyüzü Adası', royal_sunset: 'Altın Kanyon', royal_aurora: 'Kristal Buzul',
            walnut: 'Ceviz Ahşap', wood: 'Ceviz Ahşap',
            aurora: 'Kutup Işıkları', nebula: 'Kozmik Nebula', oak: 'Meşe Ahşap',
            cherry: 'Kiraz Ahşap', ebony: 'Abanoz Ahşap', clouds: 'Altın Gökyüzü',
            earth: 'Dünya & Uzay', ocean: 'Turkuaz Deniz', puppy: 'Sevimli Köpekler',
            cat: 'Kara Kedi', lake: 'Gece Gölü', cyber: 'Siber Yarış',
            obsidian: 'Gece Siyahı', custom: 'Kendi Fotoğrafın'
        };
        const themeName = themeNames[bgKey] || bgKey;

        // Custom photo theme flow
        if (bgKey === 'custom') {
            const isCustomUnlocked = GRIDORIA_TEST_UNLOCK_ALL_COSMETICS || this.unlockedBgs.includes('custom');
            if (!isCustomUnlocked) {
                const themeCost = 250;
                this.showConfirmDialog({
                    icon: '🎨',
                    title: this.t('buy_custom_theme_title'),
                    desc: this.t('buy_custom_theme_desc', { cost: themeCost, gems: this.formatNum(this.gems) }),
                    okText: this.t('buy_250_btn'),
                    cancelText: this.t('cancel_btn'),
                    okBtnBg: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    onConfirm: () => {
                        if (this.gems < themeCost) {
                            this.showToast(this.t('toast_not_enough_gems_feature', { cost: themeCost }), '⚠️', this.t('toast_not_enough_gems_title'));
                            if (typeof sounds !== 'undefined') sounds.playFeverEnd();
                            return;
                        }
                        if (this.deductGems(themeCost)) {
                            this.unlockedBgs.push('custom');
                            this.safeSet('gridoria_unlocked_bgs', JSON.stringify(this.unlockedBgs));
                            const shopGemsVal = document.getElementById('shop-gems-val');
                            if (shopGemsVal) shopGemsVal.innerText = this.formatNum(this.gems);
                            this.showToast(this.t('toast_custom_theme_unlocked'), '🎨', this.t('toast_theme_unlocked_title'));
                            if (typeof effects !== 'undefined') effects.triggerConfetti();
                            if (typeof sounds !== 'undefined') sounds.playLevelUp();
                            this.updateThemeCardsUI();
                            this.openCustomBgConfirmModal();
                        }
                    }
                });
                return;
            } else {
                const savedCustomBg = this.safeGet('gridoria_custom_bg');
                this.currentBgTheme = 'custom';
                this.currentTheme = 'custom';
                document.body.dataset.bgTheme = 'custom';
                document.body.dataset.theme = 'custom';

                if (savedCustomBg) {
                    this.applyCustomBgPhoto();
                }
                this.openCustomBgConfirmModal();
                return;
            }
        }

        // Only forest, walnut, and wood are free by default (test flag unlocks all temporarily)
        const isFree = GRIDORIA_TEST_UNLOCK_ALL_COSMETICS || ['forest', 'walnut', 'wood'].includes(bgKey);
        const isUnlocked = isFree || this.unlockedBgs.includes(bgKey);

        if (!isUnlocked) {
            const themeCost = 250;
            const locThemeName = this.t('bg_' + bgKey) || themeName;
            this.showConfirmDialog({
                icon: '🎨',
                title: this.t('buy_theme_title'),
                desc: this.t('buy_theme_desc', { name: locThemeName, cost: themeCost, gems: this.formatNum(this.gems) }),
                okText: this.t('buy_250_btn'),
                cancelText: this.t('cancel_btn'),
                okBtnBg: 'linear-gradient(135deg, #f59e0b, #d97706)',
                onConfirm: () => {
                    if (this.gems < themeCost) {
                        this.showToast(this.t('toast_not_enough_gems_theme', { cost: themeCost }), '⚠️', this.t('toast_not_enough_gems_title'));
                        if (typeof sounds !== 'undefined') sounds.playFeverEnd();
                        return;
                    }
                    if (this.deductGems(themeCost)) {
                        this.unlockedBgs.push(bgKey);
                        this.safeSet('gridoria_unlocked_bgs', JSON.stringify(this.unlockedBgs));
                        const shopGemsVal = document.getElementById('shop-gems-val');
                        if (shopGemsVal) shopGemsVal.innerText = this.formatNum(this.gems);

                        this.showToast(this.t('toast_theme_unlocked', { name: locThemeName }), '🎨', this.t('toast_theme_unlocked_title'));
                        if (typeof effects !== 'undefined') effects.triggerConfetti();
                        if (typeof sounds !== 'undefined') sounds.playLevelUp();

                        this._applyTheme(bgKey);
                    }
                }
            });
            return;
        }

        // Directly apply unlocked / free theme
        this._applyTheme(bgKey);
    }

    _applyTheme(bgKey) {
        document.body.style.backgroundImage = '';
        this.currentBgTheme = bgKey;
        this.currentTheme = bgKey;
        document.body.dataset.bgTheme = bgKey;
        document.body.dataset.theme = bgKey;

        this.safeSet('gridoria_bg_theme', this.currentBgTheme);
        this.safeSet('gridoria_theme', this.currentBgTheme);
        this.safeSet('gridoria_unlocked_bgs', JSON.stringify(this.unlockedBgs));
        this.updateThemeCardsUI();
        this.updateCustomBgCardPreview();
        if (typeof sounds !== 'undefined') sounds.playPop();
    }

    updateThemeCardsUI() {
        if (!Array.isArray(this.unlockedBgs)) {
            this.unlockedBgs = ['forest', 'walnut', 'wood'];
        }

        document.querySelectorAll('.bg-card').forEach(card => {
            const bgKey = card.dataset.bg;
            if (!bgKey) return;
            const isFree = GRIDORIA_TEST_UNLOCK_ALL_COSMETICS || ['forest', 'walnut', 'wood'].includes(bgKey);
            const isUnlocked = isFree || this.unlockedBgs.includes(bgKey);
            const isActive = bgKey === this.currentBgTheme;

            card.classList.toggle('active', isActive);
            card.classList.toggle('is-locked', !isUnlocked);

            let badge = card.querySelector('.bg-price-badge');
            if (!badge) {
                badge = document.createElement('div');
                badge.className = 'bg-price-badge';
                card.appendChild(badge);
            }

            if (isFree) {
                badge.className = 'bg-price-badge free-badge';
                badge.innerText = this.t('free');
            } else if (isUnlocked) {
                badge.className = 'bg-price-badge unlocked-badge';
                badge.innerText = this.t('unlocked');
            } else {
                badge.className = 'bg-price-badge';
                badge.innerText = '🔒 250 💎';
            }
        });
    }

    selectColorPalette(colorKey) {
        if (!Array.isArray(this.unlockedPalettes)) {
            this.unlockedPalettes = ['default', 'fluffy', 'ebonygold'];
        }

        const paletteNames = {
            default: 'Varsayılan',
            fluffy: 'Fluffy (9 Tüylü Renk)',
            ebonygold: 'Siyah & Altın',
            inverted: 'Ters Renkler',
            vivid: 'Canlı Neon',
            crystal: 'Kristal Buz',
            lava: 'Volkanik Ateş',
            galaxy: 'Kozmik Galaksi',
            red: 'Kırmızı Aşk',
            emerald: 'Zümrüt Orman',
            sapphire: 'Safir & Okyanus',
            vaporwave: 'Siberpunk Neon',
            relaxing: 'Rahatlatıcı'
        };
        const paletteName = paletteNames[colorKey] || colorKey;

        // İlk 3 tanesi ücretsizdir (default, fluffy, ebonygold) — test bayrağı geçici olarak tümünü açar
        const isFree = GRIDORIA_TEST_UNLOCK_ALL_COSMETICS || ['default', 'fluffy', 'ebonygold'].includes(colorKey);
        const isUnlocked = isFree || this.isVip || this.unlockedPalettes.includes(colorKey);

        if (!isUnlocked) {
            const paletteCost = 250;
            const locPalName = this.t('pal_' + colorKey) || paletteName;
            this.showConfirmDialog({
                icon: '🎨',
                title: this.t('buy_palette_title'),
                desc: this.t('buy_palette_desc', { name: locPalName, cost: paletteCost, gems: this.formatNum(this.gems) }),
                okText: this.t('buy_250_btn'),
                cancelText: this.t('cancel_btn'),
                okBtnBg: 'linear-gradient(135deg, #f59e0b, #d97706)',
                onConfirm: () => {
                    if (this.gems < paletteCost) {
                        this.showToast(this.t('toast_not_enough_gems_palette', { cost: paletteCost }), '⚠️', this.t('toast_not_enough_gems_title'));
                        if (typeof sounds !== 'undefined') sounds.playFeverEnd();
                        return;
                    }
                    if (this.deductGems(paletteCost)) {
                        this.unlockedPalettes.push(colorKey);
                        this.safeSet('gridoria_unlocked_palettes_v3', JSON.stringify(this.unlockedPalettes));
                        const shopGemsVal = document.getElementById('shop-gems-val');
                        if (shopGemsVal) shopGemsVal.innerText = this.formatNum(this.gems);

                        this.showToast(this.t('toast_palette_unlocked', { name: locPalName }), '🎨', this.t('toast_palette_unlocked_title'));
                        if (typeof effects !== 'undefined') effects.triggerConfetti();
                        if (typeof sounds !== 'undefined') sounds.playLevelUp();

                        this._applyColorPalette(colorKey);
                    }
                }
            });
            return;
        }

        this._applyColorPalette(colorKey);
    }

    _applyColorPalette(colorKey) {
        this.currentColorPalette = colorKey;
        document.body.dataset.colorPalette = colorKey;
        this.safeSet('gridoria_color_palette', colorKey);
        this.updatePaletteCardsUI();
        if (typeof sounds !== 'undefined') sounds.playReward();
    }

    updatePaletteCardsUI() {
        if (!Array.isArray(this.unlockedPalettes)) {
            this.unlockedPalettes = ['default', 'fluffy', 'ebonygold'];
        }

        document.querySelectorAll('.palette-card, .color-card').forEach(card => {
            const colorKey = card.dataset.color;
            if (!colorKey) return;
            const isFree = GRIDORIA_TEST_UNLOCK_ALL_COSMETICS || ['default', 'fluffy', 'ebonygold'].includes(colorKey);
            const isUnlocked = isFree || this.isVip || this.unlockedPalettes.includes(colorKey);
            const isActive = colorKey === this.currentColorPalette;

            card.classList.toggle('active', isActive);
            card.classList.toggle('is-locked', !isUnlocked);

            const badge = card.querySelector('.palette-pro-badge');
            if (badge) {
                if (isFree) {
                    badge.style.display = 'none';
                } else if (isUnlocked) {
                    badge.style.display = 'inline-block';
                    badge.innerText = this.t('unlocked_badge');
                    badge.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
                    badge.style.borderColor = '#34d399';
                    badge.style.boxShadow = '0 4px 10px rgba(16, 185, 129, 0.4)';
                } else {
                    badge.style.display = 'inline-block';
                    badge.innerText = '💎 PRO';
                    badge.style.background = 'linear-gradient(135deg, #d97706 0%, #92400e 100%)';
                    badge.style.borderColor = '#fde047';
                    badge.style.boxShadow = '0 4px 10px rgba(217, 119, 6, 0.5)';
                }
            }
        });
    }

    updateSettingsQuickTogglesUI() {
        const soundEnabled = typeof sounds !== 'undefined' ? !!sounds.enabled : true;
        const soundCard = document.getElementById('btn-toggle-sound-card');
        const soundIcon = document.getElementById('icon-sound-state');
        const soundTitle = document.getElementById('text-sound-title');

        if (soundCard) {
            soundCard.classList.toggle('active', soundEnabled);
            soundCard.classList.toggle('off', !soundEnabled);
        }
        if (soundIcon) soundIcon.innerText = soundEnabled ? '🔊' : '🔇';
        if (soundTitle) soundTitle.innerText = this.t(soundEnabled ? 'sound_on' : 'sound_off');

        const vibeEnabled = typeof effects !== 'undefined' ? !!effects.vibrationEnabled : true;
        const vibeCard = document.getElementById('btn-toggle-vibe-card');
        const vibeIcon = document.getElementById('icon-vibe-state');
        const vibeTitle = document.getElementById('text-vibe-title');

        if (vibeCard) {
            vibeCard.classList.toggle('active', vibeEnabled);
            vibeCard.classList.toggle('off', !vibeEnabled);
        }
        if (vibeIcon) vibeIcon.innerText = vibeEnabled ? '📳' : '🔕';
        if (vibeTitle) vibeTitle.innerText = this.t(vibeEnabled ? 'vibe_on' : 'vibe_off');

        const headerAudioBtn = document.getElementById('btn-audio');
        if (headerAudioBtn) headerAudioBtn.style.opacity = soundEnabled ? '1' : '0.4';
    }

    setStatus(text, state = 'ready') {
        if (!this.statusEl) return;
        this.statusEl.innerText = text;
        if (this.statusEl.parentElement) {
            this.statusEl.parentElement.dataset.state = state;
        }
    }

    isComboFireActive() {
        return false;
    }

    activateComboFire() {}

    _stopFeverMode() {
        clearInterval(this._feverInterval);
        this.comboFireUntil = 0;
        this.comboMeter = 0;
        this.comboMultiplier = 1;
    }

    checkGameOver() {
        if (this.isGameOver) return;
        let isFull = true;
        for (let c = 0; c < this.COLS; c++) {
            if (this.grid[this.ROWS - 1][c] === 0) {
                isFull = false;
                break;
            }
        }

        if (isFull) {
            this.isGameOver = true;

            // 👑 En Yüksek Skoru Güncelle ve Kaydet
            if (this.score > this.highScore) {
                this.highScore = this.score;
                this.safeSet('gridoria_highscore', String(this.highScore));
                if (typeof effects !== 'undefined') effects.showHighScorePop();

                // ⭐ Google Play In-App Review (High Score Achievement moment!)
                if (this.score >= 1000 && typeof NativeBridge !== 'undefined' && typeof NativeBridge.requestInAppReview === 'function') {
                    setTimeout(() => NativeBridge.requestInAppReview(), 2000);
                }
            }

            // 🎮 Submit Score to Google Play Games Leaderboards
            if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.submitHighScore === 'function') {
                NativeBridge.submitHighScore(this.score);
            }

            this.submitScoreToFirebase();

            // Aktif oyun durumunu sıfırla (Böylece bir sonraki açılışta temiz tahtadan başlar)
            this.clearActiveGameState();

            if (typeof sounds !== 'undefined') sounds.playGameOver();
            if (typeof effects !== 'undefined') effects.triggerHaptic('heavy');

            this.gamesPlayedCount = (this.gamesPlayedCount || 0) + 1;
            this.gameOverCount = (this.gameOverCount || 0) + 1;
            this.safeSet('gridoria_gameover_count', String(this.gameOverCount));

            if (this.gameOverCount >= 2 && !this.hasSetupProfile) {
                setTimeout(() => {
                    this.openEditProfileModal(true);
                }, 1000);
            }

            const finalScore = document.getElementById('final-score');
            const finalBest = document.getElementById('final-best');
            const finalGems = document.getElementById('final-gems');

            if (finalScore) finalScore.innerText = this.formatNum(this.score);
            if (finalBest) finalBest.innerText = this.formatNum(this.highScore);
            this.lastEarnedEndGems = this.calculateEndGameGems();
            if (finalGems) finalGems.innerText = `+${this.lastEarnedEndGems} 💎`;

            this.addGems(this.lastEarnedEndGems);

            const btnDouble = document.getElementById('btn-rewarded-double-gems');
            if (btnDouble) {
                if (this.lastEarnedEndGems <= 0) {
                    btnDouble.classList.add('hidden');
                } else {
                    btnDouble.classList.remove('hidden');
                    btnDouble.disabled = false;
                    btnDouble.style.opacity = '1';
                    btnDouble.innerHTML = this.t('btn_2x_gems_dynamic', { amount: this.lastEarnedEndGems });
                }
            }

            const modalGameOver = document.getElementById('modal-gameover');
            if (modalGameOver) modalGameOver.classList.remove('hidden');
        }
    }

    calculateEndGameGems() {
        if (this.score <= 0) return 0;
        const milestoneBonus = this.getMaxTileOnBoard() >= 1024 ? 1 : 0;
        return Math.min(8, Math.max(3, Math.floor(this.score / 2000) + milestoneBonus));
    }

    resetGame() {
        this.clearActiveGameState();
        this.grid = Array(this.ROWS).fill(null).map(() => Array(this.COLS).fill(0));
        this.iceGrid = Array(this.ROWS).fill(null).map(() => Array(this.COLS).fill(0));
        this.score = 0;
        this.comboMeter = 0;
        this.comboMultiplier = 1;
        this.currentShooterVal = 2;
        this.nextShooterVal = 4;
        this.isGameOver = false;
        this.previousState = null;
        this.initInitialBoard();
        this.updateScoreDisplay();
        this.updateUI();
        this.updateMainMenuStats();
    }

    // ── 🎁 AdMob Rewarded & Interstitial Engine ───────────────────────
    requestRewardedAd(rewardType) {
        if (typeof sounds !== 'undefined' && sounds.playClick) sounds.playClick();
        
        let handled = false;
        if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.showRewardedAd === 'function') {
            handled = NativeBridge.showRewardedAd(rewardType);
        } else if (typeof AndroidBridge !== 'undefined' && typeof AndroidBridge.showRewardedAd === 'function') {
            AndroidBridge.showRewardedAd(rewardType);
            handled = true;
        }

        if (!handled) {
            console.log('Browser simulation for Rewarded Ad:', rewardType);
            this.onRewardedAdReward(rewardType);
        }
    }

    onRewardedAdReward(rewardType) {
        if (rewardType === 'revive') {
            this.reviveFromRewardedAd();
        } else if (rewardType === 'double_gems') {
            this.doubleGemsFromRewardedAd();
        } else if (rewardType === 'free_gems') {
            this.claimFreeGemsFromRewardedAd();
        } else if (rewardType === 'peek_unlock') {
            this.unlockNextTilePeekFree();
        }
    }

    // ── 💎 In-App Purchases (StoreKit 2 / Google Play Callbacks) ───────
    onPurchaseSuccess(productId) {
        console.log('IAP Success:', productId);
        if (productId === 'com.mawelly.gridoria.gems100') {
            this.addGems(100);
            this.showToast(this.t('toast_gems_added', { amount: this.formatNum(100) }), '💎', this.t('toast_congrats_title'));
        } else if (productId === 'com.mawelly.gridoria.gems500') {
            this.addGems(500);
            this.showToast(this.t('toast_gems_added', { amount: this.formatNum(500) }), '💎', this.t('toast_congrats_title'));
        } else if (productId === 'com.mawelly.gridoria.gems1200') {
            this.addGems(1200);
            this.showToast(this.t('toast_gems_added', { amount: this.formatNum(1200) }), '💎', this.t('toast_congrats_title'));
        } else if (productId === 'com.mawelly.gridoria.gems3000') {
            this.addGems(3000);
            this.showToast(this.t('toast_gems_added', { amount: this.formatNum(3000) }), '💎', this.t('toast_congrats_title'));
        } else if (productId === 'com.mawelly.gridoria.starterpack') {
            this.safeSet('gridoria_starter_pack_purchased', 'true');
            const starterModal = document.getElementById('modal-starter-offer');
            if (starterModal) starterModal.classList.add('hidden');
            this.addGems(500);
            if (typeof powerups !== 'undefined' && typeof powerups.addFreeCount === 'function') {
                powerups.addFreeCount('hammer', 3);
                powerups.addFreeCount('bomb', 3);
            }
            this.showToast(this.t('toast_starter_granted'), '📦', this.t('toast_pack_claimed_title'));
        } else if (productId === 'com.mawelly.gridoria.vip') {
            this.isVip = true;
            this.safeSet('gridoria_is_vip', 'true');
            this.addGems(1000);
            this.updateCustomBgCardPreview();
            this.updatePaletteCardsUI();
            this.showToast(this.t('toast_vip_activated'), '👑', this.t('toast_vip_member_title'));
        } else {
            this.showToast(this.t('toast_purchase_ok'), '✅', this.t('toast_congrats_title'));
        }

        const shopGemsVal = document.getElementById('shop-gems-val');
        if (shopGemsVal) shopGemsVal.innerText = this.formatNum(this.gems);

        if (typeof NativeBridge !== 'undefined') {
            NativeBridge.triggerHaptic('success');
        }
    }

    onPurchaseFailed(productId, error) {
        console.warn('IAP Failed:', productId, error);
        this.showToast(error || this.t('toast_purchase_fail'), '⚠️', this.t('toast_info_title'));
        if (typeof NativeBridge !== 'undefined') {
            NativeBridge.triggerHaptic('heavy');
        }
    }

    onPurchasesRestored(productIds) {
        console.log('IAP Restored:', productIds);
        const ids = Array.isArray(productIds) ? productIds : [];
        if (ids.includes('com.mawelly.gridoria.vip')) {
            this.isVip = true;
            this.safeSet('gridoria_is_vip', 'true');
            this.updateCustomBgCardPreview();
            this.updatePaletteCardsUI();
            this.showToast(this.t('toast_vip_restored'), '👑', this.t('toast_restored_done_title'));
        } else {
            this.showToast(this.t('toast_nothing_to_restore'), 'ℹ️', this.t('toast_info_title'));
        }
        if (typeof NativeBridge !== 'undefined') {
            NativeBridge.triggerHaptic('success');
        }
    }

    reviveFromRewardedAd() {
        const modalGameOver = document.getElementById('modal-gameover');
        if (modalGameOver) modalGameOver.classList.add('hidden');

        // Clear the bottom 2 rows to give breathing space
        for (let r = this.ROWS - 2; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                this.grid[r][c] = 0;
                this.iceGrid[r][c] = 0;
            }
        }
        // Melt ice on row above
        if (this.ROWS - 3 >= 0) {
            for (let c = 0; c < this.COLS; c++) {
                if (this.grid[this.ROWS - 3][c] < 0) {
                    this.grid[this.ROWS - 3][c] = Math.abs(this.grid[this.ROWS - 3][c]);
                    this.iceGrid[this.ROWS - 3][c] = 0;
                }
            }
        }

        this.isGameOver = false;
        this.compactAllColumns();
        this.renderGrid();
        this.updateUI();
        this.saveActiveGameState();

        if (typeof sounds !== 'undefined') sounds.playLevelUp();
        if (typeof effects !== 'undefined') {
            effects.triggerHaptic('heavy');
            effects.showConfetti();
        }
        this.setStatus(this.t('status_revived'), 'merge');
    }

    doubleGemsFromRewardedAd() {
        const amount = this.lastEarnedEndGems > 0 ? this.lastEarnedEndGems : 3;
        this.addGems(amount);
        const btnDouble = document.getElementById('btn-rewarded-double-gems');
        if (btnDouble) {
            btnDouble.disabled = true;
            btnDouble.style.opacity = '0.5';
            btnDouble.innerText = this.t('btn_2x_gems_done', { amount });
        }
        if (typeof sounds !== 'undefined') sounds.playLevelUp();
        if (typeof effects !== 'undefined') {
            effects.triggerHaptic('medium');
            effects.showConfetti();
        }
        this.setStatus(this.t('status_2x_gems', { amount }), 'merge');
    }

    claimFreeGemsFromRewardedAd() {
        const amount = 10;
        this.addGems(amount);
        if (typeof sounds !== 'undefined') sounds.playLevelUp();
        if (typeof effects !== 'undefined') {
            effects.triggerHaptic('heavy');
            effects.showConfetti();
        }
        this.setStatus(this.t('status_free_gems', { amount }), 'merge');
        const shopModal = document.getElementById('modal-shop');
        if (shopModal) shopModal.classList.add('hidden');
    }

    requestInterstitialAd() {
        if (this.isVip || this.safeGet('gridoria_is_vip') === 'true') return;
        if (this.gamesPlayedCount && this.gamesPlayedCount % 2 === 0) {
            if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.showInterstitialAd === 'function') {
                NativeBridge.showInterstitialAd();
            } else if (typeof AndroidBridge !== 'undefined' && typeof AndroidBridge.showInterstitialAd === 'function') {
                AndroidBridge.showInterstitialAd();
            }
        }
    }
}

// ── Global JavaScript Bridges for Native Android Callbacks ─────────
window.onRewardedAdSuccess = function(rewardType) {
    if (window.game && typeof window.game.onRewardedAdReward === 'function') {
        window.game.onRewardedAdReward(rewardType);
    }
};

window.onRewardedAdFailed = function(rewardType, error) {
    console.warn('Rewarded ad failed:', rewardType, error);
    if (window.game && typeof window.game.setStatus === 'function') {
        window.game.setStatus(window.i18n ? window.i18n.t('toast_ad_failed') : '⚠️ Ad load failed.', 'normal');
    }
};

// ── Global JavaScript Bridges for Apple StoreKit & Google Play IAP ──
window.onPurchaseSuccess = function(productId) {
    if (window.game && typeof window.game.onPurchaseSuccess === 'function') {
        window.game.onPurchaseSuccess(productId);
    }
};

window.onPurchaseFailed = function(productId, error) {
    if (window.game && typeof window.game.onPurchaseFailed === 'function') {
        window.game.onPurchaseFailed(productId, error);
    }
};

window.onPurchasesRestored = function(productIds) {
    if (window.game && typeof window.game.onPurchasesRestored === 'function') {
        window.game.onPurchasesRestored(productIds);
    }
};

window.onAppUpdateDownloaded = function() {
    const banner = document.getElementById('app-update-banner');
    if (banner) banner.classList.remove('hidden');
};

window.onProductPricesLoaded = function(pricesMap) {
    window.cachedStorePrices = pricesMap;
    if (window.game && typeof window.game.applyProductPrices === 'function') {
        window.game.applyProductPrices(pricesMap);
    }
};

window.handleAndroidBack = function() {
    if (window.game && typeof window.game.handleBackAction === 'function') {
        return window.game.handleBackAction();
    }
    return false;
};

// Dynamic Viewport Height (--vh) for mobile browser toolbar and safe area resilience
function updateViewportHeight() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}
window.addEventListener('resize', updateViewportHeight, { passive: true });
window.addEventListener('orientationchange', () => {
    setTimeout(updateViewportHeight, 100);
}, { passive: true });
updateViewportHeight();

let game;
function initGridoriaApp() {
    if (window.game) return;
    updateViewportHeight();
    game = new GridoriaGame();
    window.game = game;
    if (typeof game.applyProductPrices === 'function') {
        game.applyProductPrices(window.cachedStorePrices);
    }
    if (typeof NativeBridge !== 'undefined' && typeof NativeBridge.requestProductPrices === 'function') {
        NativeBridge.requestProductPrices();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGridoriaApp);
} else {
    initGridoriaApp();
}


