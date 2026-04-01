// Dino Chase Typing Challenge - Main Game Logic
const CANVAS = document.getElementById('gameCanvas');
const CTX = CANVAS.getContext('2d');
const TYPING_INPUT = document.getElementById('typingInput');

// Game constants
const DIFFICULTIES = {
  easy: { penalty: 20, startGap: 350, desc: 'The Rex is sleepy. Mistakes forgiven.' },
  medium: { penalty: 40, startGap: 300, desc: 'Standard chase. Type clean to survive.' },
  hard: { penalty: 80, startGap: 200, desc: 'One slip and you\'re lunch.' }
};

const GAME_STATES = {
  MENU: 'menu',
  COUNTDOWN: 'countdown',
  PLAYING: 'playing',
  PAUSED: 'paused',
  WIN: 'win',
  LOSE: 'lose',
  SCORE: 'score'
};

// Game state object
let gameState = {
  state: GAME_STATES.MENU,
  difficulty: 'easy',
  goalWPM: 10,
  currentWPM: 0,
  accuracy: 100,
  totalKeystrokes: 0,
  correctKeystrokes: 0,
  passage: '',
  typedText: '',
  charIndex: 0,
  gapDistance: 300,
  targetGapDistance: 300,
  displayGapDistance: 300,
  manX: 380,
  rexScreenX: 80,
  manScreenX: 380,
  jeepX: 620,
  runFrame: 0,
  chaseFrame: 0,
  tick: 0,
  scrollOffset: 0,
  startTime: 0,
  elapsedTime: 0,
  wpmHistory: [],
  charStartTimes: [],
  typoCount: 0,
  lastTypoTime: 0,
  isTripping: false,
  tripFrame: 0,
  isChomping: false,
  chompFrame: 0,
  manVisible: true,
  loseRexOffsetX: 0,
  bloodParticles: [],
  gameStartTime: 0,
  rexWinPhase: 0,
  highScores: []
};

// Game constants
const WPM_SENSITIVITY = 0.5;
const BASE_SCROLL_SPEED = 1.2;
const LERP_FACTOR = 0.04;
const TRIP_DURATION = 36;
const COUNTDOWN_START = 4;

// Chomp sequence phases (frame numbers)
const CHOMP_LUNGE_END  = 15;   // rex charges forward
const CHOMP_JAW_END    = 24;   // jaw opens wide
const CHOMP_SNAP       = 25;   // man disappears, blood spawns
const CHOMP_SETTLE_END = 95;   // total sequence length

// Initialize
const spriteRenderer = new SpriteRenderer(CTX);
const audioEngine = new AudioEngine();

// High score management
function loadHighScores() {
  const stored = localStorage.getItem('dinoTypingHighScores');
  gameState.highScores = stored ? JSON.parse(stored) : [];
}

function saveHighScore(initials, score, wpm, accuracy, difficulty) {
  const entry = { initials, score, wpm, accuracy, difficulty, date: new Date().toLocaleDateString() };
  gameState.highScores.push(entry);
  gameState.highScores.sort((a, b) => b.score - a.score);
  gameState.highScores = gameState.highScores.slice(0, 5);
  localStorage.setItem('dinoTypingHighScores', JSON.stringify(gameState.highScores));
}

function displayHighScores() {
  const modal = document.getElementById('scoresModal');
  const table = document.getElementById('scoresTable');
  
  if (gameState.highScores.length === 0) {
    table.innerHTML = '<p>No scores yet. Be the first!</p>';
  } else {
    let html = '<div class="score-row header">' +
      '<div>RANK</div><div>NAME</div><div>SCORE</div><div>WPM</div><div>ACC</div>' +
      '</div>';
    gameState.highScores.forEach((score, idx) => {
      html += '<div class="score-row">' +
        `<div>#${idx + 1}</div><div>${score.initials}</div><div>${score.score}</div>` +
        `<div>${score.wpm}</div><div>${Math.round(score.accuracy)}%</div>` +
        '</div>';
    });
    table.innerHTML = html;
  }
  modal.classList.remove('hidden');
}

// WPM calculation
function calculateRollingWPM(seconds = 10) {
  const now = performance.now() / 1000;
  const cutoff = now - seconds;
  const recentChars = gameState.charStartTimes.filter(t => t >= cutoff).length;
  const words = recentChars / 5;
  const minutes = seconds / 60;
  return Math.round(words / minutes);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Typing input handler — attached to DOCUMENT so focus loss on the hidden input never breaks gameplay
document.addEventListener('keydown', (e) => {
  // Escape works in playing AND paused states
  if (e.key === 'Escape') {
    if (gameState.state === GAME_STATES.PLAYING || gameState.state === GAME_STATES.PAUSED) {
      pauseGame();
    }
    return;
  }

  if (gameState.state !== GAME_STATES.PLAYING) return;

  // Don't intercept if a real text input is focused (WPM field, initials, etc.)
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === 'INPUT' && document.activeElement !== TYPING_INPUT) return;

  audioEngine.resumeContext();

  if (e.key === 'Backspace') {
    e.preventDefault();
    if (gameState.typedText.length > 0) {
      const lastIdx = gameState.typedText.length - 1;
      const wasCorrect = gameState.typedText[lastIdx] === gameState.passage[lastIdx];
      if (wasCorrect) {
        gameState.correctKeystrokes--;
        gameState.charIndex--;
      }
      gameState.typedText = gameState.typedText.slice(0, -1);
      gameState.totalKeystrokes++;
      updateTypingDisplay();
    }
    return;
  }

  if (e.key.length !== 1) return;

  e.preventDefault();

  // Block advancing past an error — must backspace first
  const hasError = gameState.typedText.length > gameState.charIndex;
  if (hasError) {
    audioEngine.playTypo(); // tell the player they're stuck
    return;
  }

  gameState.totalKeystrokes++;
  gameState.charStartTimes.push(performance.now() / 1000);

  const expectedChar = gameState.passage[gameState.charIndex];
  const isCorrect = e.key === expectedChar;
  gameState.typedText += e.key;

  if (isCorrect) {
    gameState.correctKeystrokes++;
    gameState.charIndex++;
    audioEngine.playCorrect();
  } else {
    // Wrong key - typo penalty
    audioEngine.playTypo();
    const now = performance.now();
    const timeSinceLastTypo = now - gameState.lastTypoTime;
    let multiplier = 1;

    if (timeSinceLastTypo < 2000) {
      const typosInWindow = gameState.typoCount + 1;
      if (typosInWindow === 2) multiplier = 1.5;
      if (typosInWindow >= 3) multiplier = 2;
    } else {
      gameState.typoCount = 0;
    }

    gameState.typoCount++;
    gameState.lastTypoTime = now;

    const penalty = DIFFICULTIES[gameState.difficulty].penalty * multiplier;
    gameState.targetGapDistance -= penalty;
    gameState.targetGapDistance = Math.max(0, gameState.targetGapDistance);

    if (!gameState.isTripping) {
      gameState.isTripping = true;
      gameState.tripFrame = 0;
    }
  }

  // Check win condition — all chars typed correctly with no pending errors
  if (gameState.charIndex >= gameState.passage.length && gameState.typedText.length === gameState.charIndex) {
    triggerWin();
  }

  updateTypingDisplay();
  updateHUD();
});

TYPING_INPUT.focus();

// Game loop
let lastTime = performance.now();

function gameLoop(currentTime) {
  const deltaTime = (currentTime - lastTime) / 1000;
  lastTime = currentTime;

  if (gameState.state === GAME_STATES.MENU) {
    renderMenu();
  } else if (gameState.state === GAME_STATES.COUNTDOWN) {
    updateCountdown(deltaTime);
    renderGame();
  } else if (gameState.state === GAME_STATES.PLAYING) {
    updateGame(deltaTime);
    renderGame();
  } else if (gameState.state === GAME_STATES.PAUSED) {
    renderGame();
  } else if (gameState.state === GAME_STATES.WIN) {
    updateWinSequence(deltaTime);
    renderGame();
  } else if (gameState.state === GAME_STATES.LOSE) {
    updateLoseSequence(deltaTime);
    renderGame();
  }

  requestAnimationFrame(gameLoop);
}

function updateGame(deltaTime) {
  gameState.tick++;
  gameState.elapsedTime = (performance.now() - gameState.gameStartTime) / 1000;

  // Advance scroll offset
  const wpmRatio = gameState.goalWPM > 0 ? gameState.currentWPM / gameState.goalWPM : 1;
  const scrollSpeed = BASE_SCROLL_SPEED * Math.max(0.2, Math.min(wpmRatio, 2.0));
  gameState.scrollOffset += scrollSpeed;

  // Update WPM
  gameState.currentWPM = calculateRollingWPM(10);

  // Update accuracy
  gameState.accuracy = gameState.totalKeystrokes > 0
    ? (gameState.correctKeystrokes / gameState.totalKeystrokes) * 100
    : 100;

  // Update gap distance based on WPM — absolute delta so low/high goals both feel right
  const wpmDelta = gameState.currentWPM - gameState.goalWPM;
  const gapChangePerFrame = (wpmDelta * WPM_SENSITIVITY) / 60;
  gameState.targetGapDistance += gapChangePerFrame;
  gameState.targetGapDistance = Math.max(0, Math.min(600, gameState.targetGapDistance));

  // Smooth gap interpolation
  gameState.displayGapDistance = lerp(gameState.displayGapDistance, gameState.targetGapDistance, LERP_FACTOR);

  // Update animation frames
  gameState.runFrame = (Math.floor(gameState.tick / 3)) % 8;
  gameState.chaseFrame = (Math.floor(gameState.tick / 4)) % 8;

  // Update trip animation
  if (gameState.isTripping) {
    gameState.tripFrame++;
    if (gameState.tripFrame >= TRIP_DURATION) {
      gameState.isTripping = false;
      gameState.tripFrame = 0;
    }
  }

  // Calculate Rex position
  gameState.rexScreenX = gameState.manScreenX - gameState.displayGapDistance - 44;

  // Heartbeat sound when close
  if (gameState.displayGapDistance < 120 && gameState.tick % 30 === 0) {
    audioEngine.playHeartbeat();
  }

  // Check lose condition — lerp never reaches exactly 0, so check targetGap AND display close enough
  if (gameState.targetGapDistance <= 0 && gameState.displayGapDistance < 8) {
    triggerLose();
  }

  // Update HUD
  updateHUD();
}

function updateCountdown(deltaTime) {
  const elapsed = performance.now() - gameState.startTime;
  // Show: 3 (0-1s), 2 (1-2s), 1 (2-3s), TYPE! (3-4s)
  const step = Math.floor(elapsed / 1000);
  const labels = ['3', '2', '1', 'TYPE!'];
  document.getElementById('countdownText').textContent = labels[Math.min(step, 3)];

  // Play countdown beep at each second boundary
  if (!gameState._lastCountStep || gameState._lastCountStep !== step) {
    gameState._lastCountStep = step;
    if (step < 3) audioEngine.playCountdown();
    else if (step === 3) audioEngine.playRexRoar();
  }

  if (elapsed > 4000) {
    gameState.state = GAME_STATES.PLAYING;
    gameState.gameStartTime = performance.now();
    gameState._lastCountStep = null;
    gameState.charStartTimes = [];
    document.getElementById('countdownModal').classList.add('hidden');
    audioEngine.startBackgroundMusic();
    TYPING_INPUT.focus();
  }
}

function updateWinSequence(deltaTime) {
  gameState.winTick = (gameState.winTick || 0) + 1;

  // Animate the man's run cycle
  gameState.runFrame = Math.floor(gameState.winTick / 3) % 8;

  // Keep scrolling the background while man runs
  gameState.scrollOffset += BASE_SCROLL_SPEED * 1.2;

  if (gameState.manX < gameState.jeepX - 10) {
    gameState.manX += 3;
  } else {
    // Man reached jeep — wait a short beat then show score
    if (!gameState._winJeepReached) {
      gameState._winJeepReached = true;
      gameState._winJeepTick = 0;
      audioEngine.playWinFanfare(); // honk/fanfare on arrival
    }
    gameState._winJeepTick++;
    if (gameState._winJeepTick > 60) {   // ~1 second pause on the jeep
      showScoreScreen(true);
    }
  }
}

function updateLoseSequence(deltaTime) {
  if (!gameState.isChomping) {
    gameState.isChomping = true;
    gameState.chompFrame = 0;
    gameState.manVisible = true;
    gameState.bloodParticles = [];
    // Capture current gap so lunge covers exactly the right distance
    gameState._deathGap = gameState.displayGapDistance;
    gameState.loseRexOffsetX = 0;
    audioEngine.stopBackgroundMusic();
    audioEngine.playChompLunge();
  }

  gameState.chompFrame++;
  const f = gameState.chompFrame;

  // Keep rex animated throughout sequence
  gameState.chaseFrame = Math.floor(f / 2) % 8;

  // Phase 1 (0–CHOMP_LUNGE_END): Rex lunges forward to close the gap
  if (f <= CHOMP_LUNGE_END) {
    gameState.loseRexOffsetX = (f / CHOMP_LUNGE_END) * (gameState._deathGap + 44);
  }

  // Phase 3 (CHOMP_SNAP): Man disappears, blood bursts, screen flash, crunch
  if (f === CHOMP_SNAP) {
    gameState.manVisible = false;
    audioEngine.playChomp();
    for (let i = 0; i < 24; i++) {
      const angle = (Math.random() * Math.PI * 1.8) - Math.PI * 0.9;
      const speed = Math.random() * 6 + 2;
      gameState.bloodParticles.push({
        x: 376, y: 170,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: Math.random() * 5 + 2,
        alpha: 1.0,
        color: ['#ff1111','#cc0000','#dd0a0a','#880000','#ff3333'][Math.floor(Math.random() * 5)]
      });
    }
  }

  // Second crunch (chewing)
  if (f === 38) audioEngine.playChomp();

  // Wah-wah descending fanfare partway through settle
  if (f === 55) audioEngine.playLose();

  // Update blood particles — gravity + fade
  gameState.bloodParticles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.28;
    p.alpha -= 0.014;
  });
  gameState.bloodParticles = gameState.bloodParticles.filter(p => p.alpha > 0);

  if (f >= CHOMP_SETTLE_END) {
    gameState.state = GAME_STATES.SCORE;
    showScoreScreen(false);
  }
}

// Rendering
function renderGame() {
  spriteRenderer.drawSky(CANVAS.width, CANVAS.height);

  const offset = gameState.scrollOffset;
  renderParallaxLayers(offset);
  spriteRenderer.drawPath(180, offset);

  // During WIN the man moves rightward; during PLAYING he's fixed at 380
  const manScreenX = (gameState.state === GAME_STATES.WIN) ? gameState.manX : 380;
  const rexScreenX = 380 - gameState.displayGapDistance - 44 + (gameState.loseRexOffsetX || 0);

  // Draw man (hidden once chomped)
  if (gameState.manVisible !== false) {
    spriteRenderer.drawMan(manScreenX - 12, 160, gameState.runFrame, gameState.isTripping, gameState.tripFrame);
  }

  // Don't draw rex during win sequence
  if (gameState.state !== GAME_STATES.WIN) {
    spriteRenderer.drawRex(rexScreenX, 150, gameState.chaseFrame, gameState.isChomping, gameState.chompFrame);
  }
  spriteRenderer.drawJeep(620, 160);

  // Blood particles
  if (gameState.bloodParticles && gameState.bloodParticles.length > 0) {
    gameState.bloodParticles.forEach(p => {
      CTX.globalAlpha = Math.max(0, p.alpha);
      CTX.fillStyle = p.color;
      CTX.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), Math.round(p.size), Math.round(p.size));
    });
    CTX.globalAlpha = 1.0;
  }

  // Red screen flash on chomp impact — bright then fades
  if (gameState.isChomping && gameState.chompFrame >= CHOMP_SNAP && gameState.chompFrame <= CHOMP_SNAP + 8) {
    const t = (gameState.chompFrame - CHOMP_SNAP) / 8;
    CTX.fillStyle = `rgba(255,0,0,${0.45 * (1 - t)})`;
    CTX.fillRect(0, 0, CANVAS.width, CANVAS.height);
  }
}

function parallaxX(baseX, layerOffset, totalWidth) {
  // Wraps element position so it loops seamlessly across screen
  return ((baseX - layerOffset) % totalWidth + totalWidth) % totalWidth;
}

function renderParallaxLayers(offset) {
  const W = CANVAS.width;

  // Clouds — 5 clouds spread across 900px virtual width
  const cloudOff = offset * 0.12;
  const cloudPositions = [80, 260, 440, 600, 760];
  cloudPositions.forEach((baseX, i) => {
    const x = parallaxX(baseX, cloudOff, 900);
    if (x < W + 60) spriteRenderer.drawCloud(x, 40 + (i % 2) * 12, 0.9 + (i % 3) * 0.15);
  });

  // Sun — static
  spriteRenderer.drawSun(560, 30);

  // Volcanoes — 2, spread across 1400px
  const volOff = offset * 0.08;
  [[250, 55, 1.1], [800, 75, 0.75]].forEach(([baseX, baseY, scale]) => {
    const x = parallaxX(baseX, volOff, 1400);
    if (x < W + 80) spriteRenderer.drawVolcano(x, baseY, scale);
  });

  // Far trees — 16 trees, 50px apart, 800px total
  const farTreeOff = offset * 0.35;
  for (let i = 0; i < 16; i++) {
    const x = parallaxX(i * 50, farTreeOff, 800);
    if (x < W + 12) spriteRenderer.drawTree(x, 105 + (i % 3) * 8, 'far');
  }

  // Mid trees — 12 trees, 65px apart, 780px total
  const midTreeOff = offset * 0.65;
  for (let i = 0; i < 12; i++) {
    const x = parallaxX(i * 65, midTreeOff, 780);
    if (x < W + 14) spriteRenderer.drawTree(x, 130, 'mid');
  }

  // Ground
  spriteRenderer.drawGround(180, 60);

  // Rocks — 10 rocks, 80px apart, 800px total
  const rockOff = offset * 1.0;
  for (let i = 0; i < 10; i++) {
    const x = parallaxX(i * 80 + 30, rockOff, 800);
    if (x > 0 && x < W) spriteRenderer.drawRock(x, 195);
  }

  // Ferns — 14 ferns, 55px apart, 770px total
  const fernOff = offset * 1.0;
  for (let i = 0; i < 14; i++) {
    const x = parallaxX(i * 55 + 15, fernOff, 770);
    if (x > 10 && x < W - 10) spriteRenderer.drawFern(x, 210);
  }
}

function renderMenu() {
  spriteRenderer.drawSky(CANVAS.width, CANVAS.height);
}

// UI Updates
function updateTypingDisplay() {
  const passageText = document.getElementById('passageText');
  let html = '';
  const hasError = gameState.typedText.length > gameState.charIndex;

  for (let i = 0; i < gameState.passage.length; i++) {
    const char = gameState.passage[i];
    const displayChar = char === ' ' ? '\u00a0' : char;

    let className = 'passage-char';
    if (i < gameState.charIndex) {
      // Correctly typed
      className += ' correct';
    } else if (i === gameState.charIndex) {
      // Current position: show error highlight if wrong char was typed, else cursor
      className += hasError ? ' incorrect' : ' current';
    } else {
      className += ' untyped';
    }

    html += `<span class="${className}">${displayChar}</span>`;
  }

  passageText.innerHTML = html;
}

function updateHUD() {
  const wpmColor = gameState.currentWPM >= gameState.goalWPM ? 'normal' : 'danger';
  const wpmDisplay = document.getElementById('wpm-display');
  wpmDisplay.textContent = gameState.currentWPM;
  if (wpmColor === 'danger') {
    wpmDisplay.classList.add('danger');
  } else {
    wpmDisplay.classList.remove('danger');
  }

  const accDisplay = document.getElementById('accuracy-display');
  accDisplay.textContent = Math.round(gameState.accuracy) + '%';

  let accClass = '';
  if (gameState.accuracy >= 95) accClass = 'excellent';
  else if (gameState.accuracy >= 85) accClass = 'good';
  else if (gameState.accuracy >= 70) accClass = 'fair';
  else accClass = 'poor';
  accDisplay.className = accClass;

  const progress = gameState.passage.length > 0
    ? (gameState.charIndex / gameState.passage.length) * 100
    : 0;
  document.getElementById('progress-percent').textContent = Math.round(progress) + '%';
  const progFill = document.getElementById('progress-bar');
  if (progFill) progFill.style.background =
    `linear-gradient(to right, #69f0ae ${progress}%, #3a6a3a ${progress}%)`;

  const warning = document.getElementById('danger-warning');
  if (gameState.displayGapDistance < 120) {
    warning.classList.remove('hidden');
  } else {
    warning.classList.add('hidden');
  }
}

// Game state functions
function startGame() {
  gameState.passage = getRandomPassage();
  gameState.typedText = '';
  gameState.charIndex = 0;
  gameState.totalKeystrokes = 0;
  gameState.correctKeystrokes = 0;
  gameState.gapDistance = DIFFICULTIES[gameState.difficulty].startGap;
  gameState.targetGapDistance = gameState.gapDistance;
  gameState.displayGapDistance = gameState.gapDistance;
  gameState.isTripping = false;
  gameState.isChomping = false;
  gameState.manVisible = true;
  gameState.loseRexOffsetX = 0;
  gameState.bloodParticles = [];
  gameState.winTick = 0;
  gameState._winJeepReached = false;
  gameState._winJeepTick = 0;
  gameState.typoCount = 0;
  gameState.manX = 380;
  gameState.rexScreenX = 150;
  gameState.scrollOffset = 0;
  gameState.tick = 0;

  document.getElementById('menuModal').classList.add('hidden');
  document.getElementById('countdownModal').classList.remove('hidden');
  document.getElementById('countdownText').textContent = '3';
  gameState.state = GAME_STATES.COUNTDOWN;
  gameState.startTime = performance.now();

  audioEngine.playCountdown();
  updateTypingDisplay();
}

function triggerWin() {
  gameState.state = GAME_STATES.WIN;
  gameState.manX = 380;          // start from center
  gameState.winTick = 0;
  audioEngine.stopBackgroundMusic();
  audioEngine.playWinFanfare();
}

function triggerLose() {
  gameState.state = GAME_STATES.LOSE;
  audioEngine.stopBackgroundMusic();
}

function pauseGame() {
  if (gameState.state === GAME_STATES.PLAYING) {
    gameState.state = GAME_STATES.PAUSED;
    document.getElementById('pauseModal').classList.remove('hidden');
    document.getElementById('pauseWpm').textContent = gameState.currentWPM;
    document.getElementById('pauseAcc').textContent = Math.round(gameState.accuracy) + '%';
    document.getElementById('pauseProgress').textContent = Math.round((gameState.charIndex / gameState.passage.length) * 100) + '%';
  } else if (gameState.state === GAME_STATES.PAUSED) {
    gameState.state = GAME_STATES.PLAYING;
    document.getElementById('pauseModal').classList.add('hidden');
    TYPING_INPUT.focus();
  }
}

function showScoreScreen(isWin) {
  const scoreModal = document.getElementById('scoreModal');
  const scoreTitle = document.getElementById('scoreTitle');
  const wpm = Math.round(gameState.currentWPM);
  const accuracy = Math.round(gameState.accuracy);
  
  // Calculate score
  const baseScore = Math.round(gameState.charIndex / 5) * 100;
  const wpmBonus = Math.max(0, wpm - gameState.goalWPM) * 50;
  const accuracyBonus = accuracy * 200;
  const diffMultiplier = { easy: 1.0, medium: 1.5, hard: 2.0 }[gameState.difficulty];
  const finalScore = Math.round((baseScore + wpmBonus + accuracyBonus) * diffMultiplier);

  document.getElementById('scoreFinalWpm').textContent = wpm;
  document.getElementById('scoreFinalAcc').textContent = accuracy + '%';
  document.getElementById('scoreFinalScore').textContent = finalScore;

  if (isWin) {
    scoreTitle.textContent = 'YOU ESCAPED!';
    scoreTitle.classList.remove('lose');
    document.getElementById('distanceStat').classList.add('hidden');
  } else {
    scoreTitle.textContent = 'YOU GOT CHOMPED!';
    scoreTitle.classList.add('lose');
    const distance = Math.round((gameState.charIndex / gameState.passage.length) * 100);
    document.getElementById('scoreFinalDistance').textContent = distance;
    document.getElementById('distanceStat').classList.remove('hidden');
  }

  // Check high score
  const isHighScore = gameState.highScores.length < 5 || finalScore > gameState.highScores[4].score;
  if (isHighScore) {
    document.getElementById('initialsPrompt').classList.remove('hidden');
    document.getElementById('initialsInput').focus();
  } else {
    document.getElementById('initialsPrompt').classList.add('hidden');
  }

  scoreModal.classList.remove('hidden');
  gameState.state = GAME_STATES.SCORE;
}

// Menu event listeners
document.querySelectorAll('.difficulty-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    gameState.difficulty = btn.dataset.difficulty;
    updateDifficultyDesc();
  });
});

function updateDifficultyDesc() {
  const desc = DIFFICULTIES[gameState.difficulty].desc;
  document.getElementById('difficultyDesc').textContent = desc;
}

function syncGoalWPM(val) {
  gameState.goalWPM = Math.max(5, Math.min(200, val || 30));
  document.getElementById('wpmInput').value = gameState.goalWPM;
  document.getElementById('goal-display').textContent = gameState.goalWPM;
}

document.getElementById('wpmInput').addEventListener('change', (e) => {
  syncGoalWPM(parseInt(e.target.value));
});

document.getElementById('wpmIncrement').addEventListener('click', () => {
  syncGoalWPM(gameState.goalWPM + 5);
});

document.getElementById('wpmDecrement').addEventListener('click', () => {
  syncGoalWPM(gameState.goalWPM - 5);
});

document.getElementById('startButton').addEventListener('click', () => {
  audioEngine.resumeContext();
  startGame();
});

document.getElementById('resumeButton').addEventListener('click', pauseGame);
document.getElementById('restartButton').addEventListener('click', () => {
  document.getElementById('pauseModal').classList.add('hidden');
  gameState.state = GAME_STATES.MENU;
  document.getElementById('menuModal').classList.remove('hidden');
  audioEngine.stopBackgroundMusic();
});

document.getElementById('menuButton').addEventListener('click', () => {
  document.getElementById('pauseModal').classList.add('hidden');
  gameState.state = GAME_STATES.MENU;
  document.getElementById('menuModal').classList.remove('hidden');
  audioEngine.stopBackgroundMusic();
});

document.getElementById('playAgainButton').addEventListener('click', () => {
  document.getElementById('scoreModal').classList.add('hidden');
  startGame();
});

document.getElementById('changeDiffButton').addEventListener('click', () => {
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('menuModal').classList.remove('hidden');
  gameState.state = GAME_STATES.MENU;
});

document.getElementById('menuScoreButton').addEventListener('click', () => {
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('menuModal').classList.remove('hidden');
  gameState.state = GAME_STATES.MENU;
});

document.getElementById('submitInitials').addEventListener('click', () => {
  const initials = (document.getElementById('initialsInput').value || '???').slice(0, 3).toUpperCase();
  const score = parseInt(document.getElementById('scoreFinalScore').textContent);
  const wpm = parseInt(document.getElementById('scoreFinalWpm').textContent);
  const accuracy = parseInt(document.getElementById('scoreFinalAcc').textContent);
  
  saveHighScore(initials, score, wpm, accuracy, gameState.difficulty);
  document.getElementById('initialsPrompt').classList.add('hidden');
});

document.getElementById('howButton').addEventListener('click', () => {
  document.getElementById('howModal').classList.remove('hidden');
});

document.getElementById('closeHow').addEventListener('click', () => {
  document.getElementById('howModal').classList.add('hidden');
});

document.getElementById('scoresButton').addEventListener('click', () => {
  displayHighScores();
});

document.getElementById('closeScores').addEventListener('click', () => {
  document.getElementById('scoresModal').classList.add('hidden');
});

// Initialize
loadHighScores();
updateDifficultyDesc();
updateTypingDisplay();
document.getElementById('goal-display').textContent = gameState.goalWPM;

// Add document click listener for audio context
document.addEventListener('click', () => {
  audioEngine.resumeContext();
});

// (Escape handling merged into the main document keydown listener above)

// Responsive scaling — scale the entire game to fill the browser window
function scaleGame() {
  const container = document.querySelector('.game-container');
  const DESIGN_W = 724;  // 700px canvas + padding
  const DESIGN_H = 460;  // HUD ~42px + canvas 240px + typing ~130px + gaps/padding ~48px
  const scale = Math.min(
    window.innerWidth  / DESIGN_W,
    window.innerHeight / DESIGN_H
  ) * 0.97; // small breathing room
  container.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', scaleGame);
scaleGame();

// Start game loop
requestAnimationFrame(gameLoop);
