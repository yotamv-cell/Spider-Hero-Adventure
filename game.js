(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const wrap = document.getElementById("gameWrap");
  const overlay = document.getElementById("overlay");
  const dialog = document.getElementById("dialog");
  const playButton = document.getElementById("playButton");
  const soundButton = document.getElementById("soundButton");
  const scoreText = document.getElementById("score");
  const tokenText = document.getElementById("tokenScore");
  const heartsText = document.getElementById("hearts");
  const levelLabel = document.getElementById("levelLabel");

  const levels = [
    {
      name: "Park Patrol",
      intro: "Find all rescue tokens, bounce from springs, and reach the rainbow gate.",
      width: 3300,
      sky: ["#7fd0ff", "#c9f4ff", "#d8f4d2"],
      ground: "#256747",
      cityA: "#9bb8d8",
      cityB: "#b6cfe4",
      start: { x: 54 },
      platforms: [
        p(220, 190, 95, "grass"), p(530, 210, 155, "grass"), p(880, 190, 112, "grass"),
        p(1190, 250, 190, "grass"), p(1560, 180, 130, "grass"), p(1870, 250, 210, "grass"),
        p(2260, 190, 135, "grass"), p(2580, 260, 196, "grass"), p(2940, 240, 150, "grass")
      ],
      moving: [mp(1410, 145, 250, "horizontal", 170, 0.85, "cloud")],
      springs: [sp(760, 0), sp(1710, 0), sp(2810, 0)],
      stars: [[292, 151], [620, 220], [940, 172], [1290, 250], [1620, 192], [1950, 270], [2350, 198], [2680, 258], [3020, 212]],
      tokens: [[610, 225], [1890, 280], [3025, 215]],
      enemies: [en(1000, 0, 120, 1.05), en(2100, 0, 110, 1.12), en(2740, 0, 135, 1.2)]
    },
    {
      name: "Rooftop Rescue",
      intro: "Ride moving platforms, dodge patrollers, and collect every rescue token.",
      width: 3900,
      sky: ["#7aa9ff", "#d6ecff", "#f2f2ff"],
      ground: "#35426c",
      cityA: "#6e86b8",
      cityB: "#809dca",
      start: { x: 54 },
      platforms: [
        p(250, 190, 125, "roof"), p(590, 190, 205, "roof"), p(900, 160, 140, "roof"),
        p(1230, 230, 230, "roof"), p(1590, 150, 155, "roof"), p(1930, 250, 245, "roof"),
        p(2310, 180, 170, "roof"), p(2640, 220, 250, "roof"), p(3020, 180, 170, "roof"),
        p(3360, 270, 225, "roof")
      ],
      moving: [mp(760, 145, 300, "vertical", 96, 0.7, "metal"), mp(1460, 155, 305, "horizontal", 190, 0.95, "metal"), mp(2860, 150, 315, "vertical", 100, 0.78, "metal")],
      springs: [sp(1110, 0), sp(2190, 0), sp(3220, 0)],
      stars: [[320, 185], [650, 270], [970, 205], [1320, 290], [1670, 215], [2020, 305], [2390, 232], [2730, 310], [3090, 230], [3470, 288]],
      tokens: [[650, 276], [2030, 315], [3470, 292]],
      enemies: [en(520, 0, 115, 1.2), en(1740, 0, 170, 1.3), en(2530, 0, 130, 1.3), en(3220, 0, 150, 1.45)]
    },
    {
      name: "Moonlight Swing",
      intro: "The gate is locked until every token is safe. Use web boosts bravely.",
      width: 4300,
      sky: ["#39428f", "#8269be", "#f2b9a1"],
      ground: "#1e3152",
      cityA: "#46598e",
      cityB: "#576ca1",
      start: { x: 54 },
      platforms: [
        p(230, 180, 130, "neon"), p(560, 175, 230, "neon"), p(910, 160, 155, "neon"),
        p(1240, 205, 255, "neon"), p(1600, 150, 175, "neon"), p(1900, 220, 290, "neon"),
        p(2290, 150, 190, "neon"), p(2580, 230, 285, "neon"), p(2990, 160, 205, "neon"),
        p(3300, 220, 305, "neon"), p(3690, 280, 240, "neon")
      ],
      moving: [mp(730, 145, 325, "horizontal", 210, 1.05, "cloud"), mp(1430, 145, 345, "vertical", 130, 0.86, "cloud"), mp(2790, 150, 360, "horizontal", 220, 1.15, "cloud")],
      springs: [sp(1060, 0), sp(2170, 0), sp(3550, 0)],
      stars: [[300, 192], [630, 294], [980, 218], [1320, 318], [1680, 240], [1990, 350], [2360, 252], [2680, 348], [3060, 270], [3380, 366], [3820, 304]],
      tokens: [[1320, 320], [2680, 350], [3820, 306]],
      enemies: [en(690, 0, 140, 1.35), en(1510, 0, 150, 1.45), en(2450, 0, 165, 1.55), en(3150, 0, 150, 1.65), en(3730, 0, 175, 1.55)]
    }
  ];

  const keys = { left: false, right: false, jump: false, web: false };
  const world = { width: levels[0].width, ground: 0 };
  const hero = {
    x: 54,
    y: 0,
    w: 40,
    h: 58,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    hurt: 0,
    webCooldown: 0,
    runTime: 0,
    checkpointX: 54
  };
  const progress = {
    level: 0,
    stars: 0,
    hearts: 3,
    tokens: 0,
    best: Number(localStorage.getItem("spiderHeroBest") || 0),
    unlocked: Number(localStorage.getItem("spiderHeroUnlocked") || 1)
  };

  let scale = 1;
  let platforms = [];
  let movingPlatforms = [];
  let springs = [];
  let stars = [];
  let tokens = [];
  let enemies = [];
  let particles = [];
  let clouds = [];
  let webLine = null;
  let audioCtx = null;
  let soundOn = true;
  let gameState = "intro";
  let cameraX = 0;
  let shake = 0;
  let levelMessage = "";
  let messageTime = 0;
  let lastTime = 0;

  function p(x, w, a, type) {
    return { x, w, a, type };
  }

  function mp(x, w, a, axis, range, speed, type) {
    return { x, w, a, axis, range, speed, type };
  }

  function sp(x, a) {
    return { x, a };
  }

  function en(x, a, range, speed) {
    return { x, a, range, speed };
  }

  function level() {
    return levels[progress.level];
  }

  function resize() {
    const bounds = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, Math.floor(bounds.width * dpr));
    canvas.height = Math.max(260, Math.floor(bounds.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.max(0.78, Math.min(1.15, bounds.height / 560));
    world.ground = Math.max(245, bounds.height - 62);
    refreshGeometry();
    if (hero.y === 0 || hero.y > world.ground) {
      hero.y = world.ground - hero.h;
    }
  }

  function refreshGeometry() {
    const current = level();
    world.width = current.width;
    platforms.forEach((platform) => platform.y = world.ground - platform.a * scale);
    movingPlatforms.forEach((platform) => {
      platform.baseY = world.ground - platform.a * scale;
      platform.y = platform.baseY + (platform.axis === "vertical" ? Math.sin(platform.phase) * platform.range * 0.45 * scale : 0);
    });
    springs.forEach((spring) => spring.y = world.ground - spring.a * scale - 18);
    stars.forEach((star) => star.y = world.ground - star.a * scale);
    tokens.forEach((token) => token.y = world.ground - token.a * scale);
    enemies.forEach((enemy) => enemy.y = world.ground - enemy.a * scale - enemy.h);
  }

  function loadLevel(index, resetScore) {
    progress.level = index;
    const current = level();
    world.width = current.width;
    platforms = current.platforms.map((item) => ({ ...item, y: world.ground - item.a * scale, h: 24 }));
    movingPlatforms = current.moving.map((item, i) => ({
      ...item,
      baseX: item.x,
      baseY: world.ground - item.a * scale,
      x: item.x,
      y: world.ground - item.a * scale,
      h: 24,
      phase: i * Math.PI * 0.7
    }));
    springs = current.springs.map((item) => ({ ...item, y: world.ground - item.a * scale - 18, w: 42, h: 18, bounce: 0 }));
    stars = current.stars.map(([x, a], i) => ({ x, a, y: world.ground - a * scale, r: 13, got: false, bob: i * 0.8 }));
    tokens = current.tokens.map(([x, a], i) => ({ x, a, y: world.ground - a * scale, r: 16, got: false, bob: i }));
    enemies = current.enemies.map((item, i) => ({
      ...item,
      start: item.x,
      y: world.ground - item.a * scale - 30,
      w: 44,
      h: 30,
      dir: i % 2 ? -1 : 1,
      happy: 0
    }));
    clouds = Array.from({ length: 16 }, (_, i) => ({
      x: i * 275 + 45 + Math.random() * 80,
      y: 34 + Math.random() * 125,
      s: 0.7 + Math.random() * 0.8
    }));
    particles = [];
    webLine = null;
    cameraX = 0;
    shake = 0;
    progress.tokens = 0;
    if (resetScore) {
      progress.stars = 0;
      progress.hearts = 3;
    }
    hero.x = current.start.x;
    hero.y = world.ground - hero.h;
    hero.vx = 0;
    hero.vy = 0;
    hero.facing = 1;
    hero.grounded = true;
    hero.hurt = 0;
    hero.webCooldown = 0;
    hero.runTime = 0;
    hero.checkpointX = current.start.x;
    levelMessage = current.name;
    messageTime = 2.4;
    updateUi();
  }

  function updateUi() {
    levelLabel.textContent = String(progress.level + 1);
    scoreText.textContent = String(progress.stars);
    tokenText.textContent = `${progress.tokens}/${tokens.length}`;
    heartsText.textContent = "I".repeat(Math.max(0, progress.hearts));
  }

  function startGame() {
    loadLevel(0, true);
    gameState = "playing";
    overlay.hidden = true;
    playTone(540, 0.08, "triangle");
    playTone(760, 0.1, "triangle", 0.08);
  }

  function showDialog(title, message, button, action = startGame) {
    dialog.innerHTML = "";
    const heading = document.createElement(title === "Spider Hero Adventure" ? "h1" : "h2");
    heading.textContent = title;
    const copy = document.createElement("p");
    copy.textContent = message;
    const play = document.createElement("button");
    play.className = "play-button";
    play.type = "button";
    play.textContent = button;
    play.addEventListener("click", action);
    dialog.append(heading, copy, play);
    overlay.hidden = false;
  }

  function nextLevel() {
    const finalLevel = progress.level === levels.length - 1;
    if (finalLevel) {
      winGame();
      return;
    }
    gameState = "level";
    progress.unlocked = Math.max(progress.unlocked, progress.level + 2);
    localStorage.setItem("spiderHeroUnlocked", String(progress.unlocked));
    const next = levels[progress.level + 1];
    showDialog("Level Complete", `${next.name}: ${next.intro}`, "Next Level", () => {
      loadLevel(progress.level + 1, false);
      gameState = "playing";
      overlay.hidden = true;
      playTone(620, 0.08, "triangle");
      playTone(780, 0.08, "triangle", 0.09);
    });
  }

  function winGame() {
    if (gameState !== "playing") return;
    gameState = "won";
    progress.best = Math.max(progress.best, progress.stars);
    progress.unlocked = Math.max(progress.unlocked, levels.length);
    localStorage.setItem("spiderHeroBest", String(progress.best));
    localStorage.setItem("spiderHeroUnlocked", String(progress.unlocked));
    burst(hero.x + hero.w / 2, hero.y, "#ffd24a", 42);
    playTone(680, 0.08, "triangle");
    playTone(860, 0.08, "triangle", 0.09);
    playTone(1040, 0.15, "triangle", 0.18);
    showDialog("You Saved The City", `Stars: ${progress.stars}. Best: ${progress.best}.`, "Play Again");
  }

  function loseGame() {
    if (gameState !== "playing") return;
    gameState = "lost";
    playTone(180, 0.16, "sine");
    showDialog("Try Again", `You reached Level ${progress.level + 1}. Stars: ${progress.stars}.`, "Restart");
  }

  function rectsTouch(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function pressAction(action, down) {
    keys[action] = down;
  }

  function handleJump() {
    if (hero.grounded) {
      hero.vy = -15.4 * scale;
      hero.grounded = false;
      playTone(420, 0.05, "square");
    }
  }

  function useWeb() {
    if (hero.webCooldown > 0) return;
    hero.webCooldown = 1.05;
    const direction = hero.facing || 1;
    hero.vx = direction * 9.6 * scale;
    hero.vy = -11.6 * scale;
    webLine = {
      x1: hero.x + hero.w / 2,
      y1: hero.y + 12,
      x2: hero.x + direction * 148,
      y2: Math.max(26, hero.y - 102),
      life: 0.22
    };
    burst(hero.x + hero.w / 2, hero.y + 16, "#d9f3ff", 9);
    playTone(720, 0.05, "sawtooth");
  }

  function damageHero(fromX) {
    progress.hearts -= 1;
    updateUi();
    hero.hurt = 1.1;
    hero.vx = (hero.x < fromX ? -7 : 7) * scale;
    hero.vy = -8 * scale;
    shake = 1;
    burst(hero.x + hero.w / 2, hero.y + hero.h / 2, "#ff6b7b", 16);
    playTone(220, 0.08, "sine");
    if (progress.hearts <= 0) loseGame();
  }

  function update(dt) {
    if (gameState !== "playing") return;

    if (messageTime > 0) messageTime -= dt;
    if (hero.hurt > 0) hero.hurt -= dt;
    if (hero.webCooldown > 0) hero.webCooldown -= dt;
    if (webLine) {
      webLine.life -= dt;
      if (webLine.life <= 0) webLine = null;
    }
    if (shake > 0) shake -= dt * 18;
    hero.runTime += Math.abs(hero.vx) * dt;

    if (keys.jump) {
      handleJump();
      keys.jump = false;
    }
    if (keys.web) {
      useWeb();
      keys.web = false;
    }

    updateMovingPlatforms(dt);

    const left = keys.left ? 1 : 0;
    const right = keys.right ? 1 : 0;
    const axis = right - left;
    const maxSpeed = 5.25 * scale;
    const accel = hero.grounded ? 0.86 : 0.55;
    const friction = hero.grounded ? 0.78 : 0.94;

    if (axis !== 0) {
      hero.vx += axis * accel;
      hero.facing = axis;
    } else {
      hero.vx *= friction;
    }
    hero.vx = Math.max(-maxSpeed, Math.min(maxSpeed, hero.vx));

    const previousY = hero.y;
    hero.vy += 0.68 * scale;
    hero.vy = Math.min(hero.vy, 17 * scale);
    hero.x += hero.vx;
    hero.y += hero.vy;
    hero.grounded = false;

    if (hero.x < 0) {
      hero.x = 0;
      hero.vx = 0;
    }
    if (hero.x > world.width - hero.w) hero.x = world.width - hero.w;

    landOnGround();
    collidePlatforms(previousY, [...platforms, ...movingPlatforms]);
    collideSprings();
    collectStars(dt);
    collectTokens(dt);
    updateEnemies(dt);
    updateCamera();
    updateParticles(dt);
    checkGoal();

    if (hero.y > canvas.clientHeight + 170) {
      progress.hearts -= 1;
      updateUi();
      if (progress.hearts <= 0) {
        loseGame();
      } else {
        respawn();
      }
    }
  }

  function updateMovingPlatforms(dt) {
    for (const platform of movingPlatforms) {
      platform.phase += dt * platform.speed;
      platform.prevX = platform.x;
      platform.prevY = platform.y;
      if (platform.axis === "horizontal") {
        platform.x = platform.baseX + Math.sin(platform.phase) * platform.range * scale;
        platform.y = platform.baseY;
      } else {
        platform.x = platform.baseX;
        platform.y = platform.baseY + Math.sin(platform.phase) * platform.range * 0.48 * scale;
      }
    }
  }

  function landOnGround() {
    if (hero.y + hero.h >= world.ground) {
      hero.y = world.ground - hero.h;
      hero.vy = 0;
      hero.grounded = true;
    }
  }

  function collidePlatforms(previousY, allPlatforms) {
    const feet = { x: hero.x + 5, y: hero.y, w: hero.w - 10, h: hero.h };
    for (const platform of allPlatforms) {
      if (
        feet.x < platform.x + platform.w &&
        feet.x + feet.w > platform.x &&
        previousY + hero.h <= platform.y + 8 &&
        hero.y + hero.h >= platform.y &&
        hero.vy >= 0
      ) {
        hero.y = platform.y - hero.h;
        hero.vy = 0;
        hero.grounded = true;
        if (platform.prevX !== undefined) {
          hero.x += platform.x - platform.prevX;
        }
      }
    }
  }

  function collideSprings() {
    for (const spring of springs) {
      if (spring.bounce > 0) spring.bounce -= 0.08;
      const box = { x: spring.x, y: spring.y, w: spring.w, h: spring.h + 10 };
      if (hero.vy >= 0 && rectsTouch(hero, box) && hero.y + hero.h < spring.y + 20) {
        hero.y = spring.y - hero.h;
        hero.vy = -20 * scale;
        hero.grounded = false;
        spring.bounce = 1;
        burst(spring.x + spring.w / 2, spring.y, "#ffd24a", 12);
        playTone(960, 0.07, "square");
      }
    }
  }

  function collectStars(dt) {
    for (const star of stars) {
      if (star.got) continue;
      star.bob += dt * 5;
      const starBox = { x: star.x - 14, y: star.y - 14 + Math.sin(star.bob) * 5, w: 28, h: 28 };
      if (rectsTouch(hero, starBox)) {
        star.got = true;
        progress.stars += 1;
        updateUi();
        burst(star.x, star.y, "#ffd24a", 13);
        playTone(840 + progress.stars * 10, 0.06, "triangle");
      }
    }
  }

  function collectTokens(dt) {
    for (const token of tokens) {
      if (token.got) continue;
      token.bob += dt * 4.4;
      const tokenBox = { x: token.x - 15, y: token.y - 15 + Math.sin(token.bob) * 6, w: 30, h: 30 };
      if (rectsTouch(hero, tokenBox)) {
        token.got = true;
        progress.tokens += 1;
        updateUi();
        burst(token.x, token.y, "#5ad6ff", 18);
        playTone(640, 0.06, "triangle");
        playTone(900, 0.08, "triangle", 0.07);
        if (progress.tokens === tokens.length) {
          levelMessage = "Gate unlocked";
          messageTime = 2.1;
        }
      }
    }
  }

  function updateEnemies(dt) {
    for (const enemy of enemies) {
      enemy.x += enemy.dir * enemy.speed * scale;
      if (Math.abs(enemy.x - enemy.start) > enemy.range) enemy.dir *= -1;
      enemy.y = world.ground - enemy.a * scale - enemy.h;
      if (enemy.happy > 0) enemy.happy -= dt;
      if (hero.hurt <= 0 && rectsTouch(hero, enemy)) {
        if (hero.vy > 2 && hero.y + hero.h - enemy.y < 20) {
          enemy.happy = 2;
          hero.vy = -10.5 * scale;
          burst(enemy.x + enemy.w / 2, enemy.y + 4, "#9be7ff", 18);
          playTone(600, 0.07, "triangle");
        } else {
          damageHero(enemy.x);
        }
      }
    }
  }

  function updateCamera() {
    const viewWidth = canvas.clientWidth;
    cameraX += (hero.x - viewWidth * 0.42 - cameraX) * 0.09;
    cameraX = Math.max(0, Math.min(world.width - viewWidth, cameraX));
  }

  function updateParticles(dt) {
    particles = particles.filter((particle) => {
      particle.life -= dt;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.06;
      return particle.life > 0;
    });
  }

  function checkGoal() {
    const gate = { x: world.width - 118, y: world.ground - 162, w: 100, h: 150 };
    if (!rectsTouch(hero, gate)) return;
    if (progress.tokens >= tokens.length) {
      nextLevel();
    } else {
      levelMessage = `${tokens.length - progress.tokens} tokens to open gate`;
      messageTime = 1.2;
    }
  }

  function respawn() {
    hero.x = Math.max(20, hero.checkpointX - 10);
    hero.y = world.ground - hero.h;
    hero.vx = 0;
    hero.vy = 0;
    hero.hurt = 1.2;
    cameraX = Math.max(0, hero.x - canvas.clientWidth * 0.35);
    burst(hero.x + hero.w / 2, hero.y + hero.h / 2, "#d9f3ff", 18);
  }

  function burst(x, y, color, amount) {
    for (let i = 0; i < amount; i += 1) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.7) * 4,
        size: 3 + Math.random() * 5,
        color,
        life: 0.45 + Math.random() * 0.45
      });
    }
  }

  function draw() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    drawSky(w, h);

    ctx.save();
    const jolt = shake > 0 ? Math.sin(performance.now() / 30) * shake * 2 : 0;
    ctx.translate(-cameraX + jolt, 0);
    drawCity(h);
    drawGoal();
    drawPlatforms();
    drawSprings();
    drawStars();
    drawTokens();
    drawEnemies();
    drawHero();
    drawParticles();
    ctx.restore();

    drawHud(w);
  }

  function drawSky(w, h) {
    const current = level();
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, current.sky[0]);
    gradient.addColorStop(0.58, current.sky[1]);
    gradient.addColorStop(1, current.sky[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    for (const cloud of clouds) drawCloud(cloud.x - cameraX * 0.2, cloud.y, cloud.s);
    ctx.fillStyle = progress.level === 2 ? "rgba(255, 227, 172, 0.9)" : "rgba(255, 245, 160, 0.86)";
    ctx.beginPath();
    ctx.arc(w - 82, 70, progress.level === 2 ? 28 : 34, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCloud(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
    roundRect(-34, 0, 96, 26, 13, true);
    ctx.beginPath();
    ctx.arc(-10, 3, 22, 0, Math.PI * 2);
    ctx.arc(18, -7, 28, 0, Math.PI * 2);
    ctx.arc(48, 4, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCity(h) {
    const current = level();
    const base = world.ground;
    for (let i = -1; i < Math.ceil(world.width / 220) + 1; i += 1) {
      const x = i * 220;
      const buildingH = 95 + ((i * 43 + progress.level * 35) % 130);
      ctx.fillStyle = i % 2 ? current.cityA : current.cityB;
      roundRect(x, base - buildingH - 44, 170, buildingH, 8, true);
      ctx.fillStyle = progress.level === 2 ? "rgba(255, 216, 96, 0.65)" : "rgba(255, 246, 174, 0.72)";
      for (let wy = base - buildingH - 18; wy < base - 70; wy += 28) {
        for (let wx = x + 20; wx < x + 140; wx += 36) roundRect(wx, wy, 15, 12, 3, true);
      }
    }

    ctx.fillStyle = current.ground;
    ctx.fillRect(-100, world.ground, world.width + 300, h - world.ground + 40);
    ctx.fillStyle = progress.level === 1 ? "#6b78a8" : progress.level === 2 ? "#29a7a4" : "#45b86f";
    ctx.fillRect(-100, world.ground, world.width + 300, 22);
    ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
    for (let x = -80; x < world.width + 120; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, world.ground + 22);
      ctx.lineTo(x + 22, world.ground + 5);
      ctx.lineTo(x + 46, world.ground + 22);
      ctx.fill();
    }
  }

  function drawGoal() {
    const x = world.width - 86;
    const y = world.ground - 150;
    const unlocked = progress.tokens >= tokens.length;
    ctx.lineWidth = 8;
    ctx.strokeStyle = unlocked ? "#d9253a" : "#8b96a9";
    ctx.beginPath();
    ctx.arc(x, y + 80, 70, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = unlocked ? "#ffd24a" : "#c8d0dd";
    ctx.beginPath();
    ctx.arc(x, y + 80, 52, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = unlocked ? "#2368c7" : "#9aa7bd";
    ctx.beginPath();
    ctx.arc(x, y + 80, 34, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    roundRect(x - 58, y + 80, 116, 18, 8, true);
    if (!unlocked) {
      ctx.fillStyle = "#172238";
      roundRect(x - 14, y + 42, 28, 30, 6, true);
      ctx.strokeStyle = "#172238";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y + 43, 15, Math.PI, 0);
      ctx.stroke();
    }
  }

  function drawPlatforms() {
    for (const platform of [...platforms, ...movingPlatforms]) {
      const colors = platformColors(platform.type);
      ctx.fillStyle = colors.base;
      roundRect(platform.x, platform.y, platform.w, platform.h, 8, true);
      ctx.fillStyle = colors.top;
      roundRect(platform.x - 3, platform.y - 8, platform.w + 6, 13, 7, true);
      ctx.fillStyle = "rgba(255,255,255,0.23)";
      ctx.fillRect(platform.x + 12, platform.y + 4, platform.w - 24, 4);
      if (movingPlatforms.includes(platform)) {
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        roundRect(platform.x + platform.w / 2 - 16, platform.y + 8, 32, 5, 3, true);
      }
    }
  }

  function platformColors(type) {
    if (type === "roof") return { base: "#53617d", top: "#8b9ab8" };
    if (type === "metal") return { base: "#486078", top: "#b5d0dd" };
    if (type === "cloud") return { base: "#94b3d6", top: "#e7f5ff" };
    if (type === "neon") return { base: "#2a355f", top: "#39d7c7" };
    return { base: "#7a4a2a", top: "#56c97b" };
  }

  function drawSprings() {
    for (const spring of springs) {
      const squash = spring.bounce > 0 ? 6 * spring.bounce : 0;
      ctx.fillStyle = "#e94b5f";
      roundRect(spring.x, spring.y + squash, spring.w, spring.h - squash, 6, true);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(spring.x + 8, spring.y + 12);
      ctx.lineTo(spring.x + 16, spring.y + 4 + squash);
      ctx.lineTo(spring.x + 26, spring.y + 12);
      ctx.lineTo(spring.x + 34, spring.y + 4 + squash);
      ctx.stroke();
    }
  }

  function drawStars() {
    for (const star of stars) {
      if (star.got) continue;
      const y = star.y + Math.sin(star.bob) * 5;
      ctx.save();
      ctx.translate(star.x, y);
      ctx.rotate(performance.now() / 900 + star.x);
      drawStar(0, 0, star.r, "#ffd24a");
      ctx.restore();
    }
  }

  function drawTokens() {
    for (const token of tokens) {
      if (token.got) continue;
      const y = token.y + Math.sin(token.bob) * 6;
      ctx.save();
      ctx.translate(token.x, y);
      ctx.fillStyle = "#5ad6ff";
      ctx.strokeStyle = "#2368c7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, token.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.moveTo(0, -9);
      ctx.lineTo(0, 9);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawStar(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.strokeStyle = "#af7310";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const radius = i % 2 ? r * 0.48 : r;
      ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function drawEnemies() {
    for (const enemy of enemies) {
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      ctx.fillStyle = enemy.happy > 0 ? "#8fe7ff" : "#8056d8";
      roundRect(0, 4, enemy.w, enemy.h - 4, 8, true);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(13, 14, 5, 0, Math.PI * 2);
      ctx.arc(30, 14, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#172238";
      ctx.beginPath();
      ctx.arc(14 + enemy.dir * 1, 15, 2, 0, Math.PI * 2);
      ctx.arc(31 + enemy.dir * 1, 15, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#172238";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const mouthY = enemy.happy > 0 ? 20 : 23;
      ctx.arc(22, mouthY, 8, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawHero() {
    if (webLine) drawWebLine();
    const blink = hero.hurt > 0 && Math.floor(performance.now() / 90) % 2 === 0;
    if (blink) return;

    const step = Math.sin(hero.runTime * 12);
    const airTilt = hero.grounded ? 0 : Math.max(-0.22, Math.min(0.22, hero.vy / 38));

    ctx.save();
    ctx.translate(hero.x + hero.w / 2, hero.y + hero.h / 2);
    ctx.scale(hero.facing, 1);
    ctx.rotate(airTilt);
    ctx.translate(-hero.w / 2, -hero.h / 2);

    ctx.strokeStyle = "#173f98";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(10, 30);
    ctx.lineTo(2, 42 + step * 3);
    ctx.moveTo(30, 30);
    ctx.lineTo(38, 42 - step * 3);
    ctx.moveTo(12, 48);
    ctx.lineTo(8, 58 - step * 3);
    ctx.moveTo(28, 48);
    ctx.lineTo(32, 58 + step * 3);
    ctx.stroke();

    ctx.fillStyle = "#173f98";
    roundRect(8, 25, 24, 26, 9, true);
    ctx.fillStyle = "#d9253a";
    roundRect(5, 2, 30, 31, 14, true);
    roundRect(4, 22, 32, 25, 11, true);
    ctx.fillStyle = "#173f98";
    roundRect(5, 45, 12, 13, 5, true);
    roundRect(23, 45, 12, 13, 5, true);

    ctx.strokeStyle = "rgba(24, 34, 56, 0.72)";
    ctx.lineWidth = 1;
    for (let x = 10; x <= 30; x += 5) {
      ctx.beginPath();
      ctx.moveTo(20, 4);
      ctx.lineTo(x, 32);
      ctx.stroke();
    }
    for (let r = 7; r <= 22; r += 7) {
      ctx.beginPath();
      ctx.arc(20, 17, r, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, 24);
    ctx.lineTo(24, 24);
    ctx.lineTo(28, 38);
    ctx.lineTo(12, 38);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.ellipse(13, 15, 8, 5, -0.25, 0, Math.PI * 2);
    ctx.ellipse(27, 15, 8, 5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#172238";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#10255f";
    ctx.beginPath();
    ctx.moveTo(20, 30);
    ctx.lineTo(15, 39);
    ctx.lineTo(25, 39);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawWebLine() {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(webLine.x1, webLine.y1);
    ctx.lineTo(webLine.x2, webLine.y2);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(35, 104, 199, 0.55)";
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(webLine.x1, webLine.y1);
      ctx.lineTo(webLine.x1 + (webLine.x2 - webLine.x1) * (i + 1) / 6, webLine.y1 + (webLine.y2 - webLine.y1) * (i + 1) / 6 + 6);
      ctx.stroke();
    }
  }

  function drawParticles() {
    for (const particle of particles) {
      ctx.globalAlpha = Math.max(0, particle.life);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawHud(w) {
    const ready = Math.max(0, 1 - hero.webCooldown / 1.05);
    const x = w - 86;
    const y = 14;
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    roundRect(x, y, 64, 8, 4, true);
    ctx.fillStyle = "#2368c7";
    roundRect(x, y, 64 * ready, 4 + 4, 4, true);

    if (messageTime > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, messageTime);
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      roundRect(16, 18, Math.min(330, w - 32), 42, 8, true);
      ctx.fillStyle = "#172238";
      ctx.font = "900 16px system-ui, sans-serif";
      ctx.fillText(levelMessage, 30, 45);
      ctx.restore();
    }
  }

  function roundRect(x, y, w, h, r, fill) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
    if (fill) ctx.fill();
  }

  function playTone(freq, duration, type, delay = 0) {
    if (!soundOn) return;
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime + delay;
      const oscillator = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(audioCtx.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.03);
    } catch {
      soundOn = false;
    }
  }

  function loop(time) {
    const dt = Math.min(0.033, (time - lastTime) / 1000 || 0.016);
    lastTime = time;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") keys.left = true;
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") keys.right = true;
    if (event.key === "ArrowUp" || event.key === " " || event.key.toLowerCase() === "w") {
      keys.jump = true;
      event.preventDefault();
    }
    if (event.key.toLowerCase() === "e" || event.key.toLowerCase() === "x") keys.web = true;
  });
  window.addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") keys.left = false;
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") keys.right = false;
  });

  for (const button of document.querySelectorAll(".control-btn")) {
    const action = button.dataset.action;
    const down = (event) => {
      event.preventDefault();
      button.classList.add("is-down");
      pressAction(action, true);
    };
    const up = (event) => {
      event.preventDefault();
      button.classList.remove("is-down");
      if (action === "left" || action === "right") pressAction(action, false);
    };
    button.addEventListener("pointerdown", down);
    button.addEventListener("pointerup", up);
    button.addEventListener("pointercancel", up);
    button.addEventListener("pointerleave", up);
  }

  soundButton.addEventListener("click", () => {
    soundOn = !soundOn;
    soundButton.textContent = soundOn ? "S" : "M";
    if (soundOn) playTone(500, 0.06, "triangle");
  });

  playButton.addEventListener("click", startGame);
  resize();
  loadLevel(0, true);
  gameState = "intro";
  updateUi();
  requestAnimationFrame(loop);
})();
