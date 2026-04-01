// Sprite drawing functions for Dino Chase

class SpriteRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  // Draw man running
  drawMan(x, y, runFrame, isTripping = false, tripFrame = 0) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);

    if (isTripping && tripFrame < 6) {
      // Lean forward phase
      const lean = tripFrame < 6 ? 4 : 0;
      ctx.translate(lean, -6);
    } else if (isTripping && tripFrame < 12) {
      // Drop down phase
      ctx.translate(0, 6);
    }

    // Hat
    ctx.fillStyle = '#6a3a0a';
    ctx.fillRect(2, 0, 20, 4);
    ctx.fillRect(0, 3, 24, 2);

    // Head
    ctx.fillStyle = '#f4c88a';
    ctx.fillRect(4, 4, 16, 6);
    ctx.fillStyle = '#e0a860';
    ctx.fillRect(6, 5, 2, 1);
    ctx.fillRect(14, 5, 2, 1);

    // Torso
    ctx.fillStyle = '#c86428';
    ctx.fillRect(3, 10, 18, 8);
    ctx.fillStyle = '#e07838';
    ctx.fillRect(4, 11, 16, 2);

    // Arms (cycling animation)
    const armPhase = Math.floor(runFrame / 2) % 2;
    ctx.fillStyle = '#c86428';
    if (armPhase === 0) {
      ctx.fillRect(2, 11, 2, 6);
      ctx.fillRect(20, 13, 2, 4);
    } else {
      ctx.fillRect(2, 13, 2, 4);
      ctx.fillRect(20, 11, 2, 6);
    }

    // Hands
    ctx.fillStyle = '#f4c88a';
    ctx.fillRect(2, 17, 2, 2);
    ctx.fillRect(20, 17, 2, 2);

    // Legs (cycling animation)
    const legPhase = Math.floor(runFrame / 2);
    ctx.fillStyle = '#3a3a8a';
    if (legPhase % 2 === 0) {
      ctx.fillRect(6, 18, 3, 6);
      ctx.fillRect(15, 18, 3, 6);
    } else {
      ctx.fillRect(6, 18, 3, 5);
      ctx.fillRect(14, 18, 4, 7);
    }

    // Boots
    ctx.fillStyle = '#222';
    ctx.fillRect(6, 24, 3, 2);
    ctx.fillRect(15, 24, 3, 2);

    // Dust puff on foot strikes
    if (runFrame === 0 || runFrame === 4) {
      ctx.fillStyle = 'rgba(160,120,60,0.5)';
      ctx.beginPath();
      ctx.ellipse(12, 26, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Draw T-Rex — earthy brown palette, horizontal running posture (ref: pixel art image)
  drawRex(x, y, chaseFrame, isChomping = false, chompFrame = 0) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);

    // Lunge is handled externally via loseRexOffsetX in renderGame — no internal offset needed

    // Body bob
    const bob = (chaseFrame < 4) ? -2 : 0;
    ctx.translate(0, bob);

    // Tail — long, horizontal, tapering left
    const tailSway = Math.sin(chaseFrame * 0.8) * 2;
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(-22 + tailSway, 8, 22, 6);   // long tail
    ctx.fillStyle = '#3a2820';
    ctx.fillRect(-22 + tailSway, 8, 22, 2);   // dark dorsal on tail
    ctx.fillStyle = '#4a3428';
    ctx.fillRect(-28 + tailSway, 10, 8, 4);   // tail tip
    ctx.fillRect(-32 + tailSway, 12, 6, 2);

    // Main body — horizontal low posture, tan underbelly
    ctx.fillStyle = '#6a5030';           // warm brown body
    ctx.fillRect(0, 4, 30, 14);
    ctx.fillStyle = '#9a7850';           // lighter tan underbelly
    ctx.fillRect(2, 12, 26, 6);
    // Dark dorsal stripe across back
    ctx.fillStyle = '#2a1e14';
    ctx.fillRect(0, 4, 30, 3);
    // Body stripe markings (like reference image)
    ctx.fillStyle = '#3a2818';
    ctx.fillRect(4, 4, 4, 10);
    ctx.fillRect(12, 4, 4, 10);
    ctx.fillRect(20, 4, 4, 10);

    // Neck — angled upward to head
    ctx.fillStyle = '#6a5030';
    ctx.fillRect(26, 0, 8, 10);
    ctx.fillStyle = '#9a7850';
    ctx.fillRect(28, 6, 6, 4);

    // Head — horizontal snout pointing right
    ctx.fillStyle = '#5a4028';
    ctx.fillRect(32, -4, 20, 10);         // skull
    ctx.fillStyle = '#6a5030';
    ctx.fillRect(42, -2, 12, 6);          // snout extension

    // Upper jaw / snout
    ctx.fillStyle = '#5a4028';
    ctx.fillRect(42, -4, 12, 4);

    // Lower jaw — opens during frames 16–25 (after lunge), snaps shut at frame 25+
    let jawDrop = 0;
    if (isChomping) {
      if (chompFrame >= 16 && chompFrame < 25) {
        jawDrop = Math.min((chompFrame - 16) * 1.2, 10); // opens up to 10px
      } else if (chompFrame >= 25 && chompFrame < 30) {
        jawDrop = Math.max(0, 10 - (chompFrame - 25) * 2); // snaps shut
      }
    }
    ctx.fillStyle = '#4a3420';
    ctx.fillRect(42, 6 + jawDrop, 12, 4);

    // Teeth — upper
    ctx.fillStyle = '#e8e0d0';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(43 + i * 3, 0, 2, 3);
    }
    // Teeth — lower
    ctx.fillStyle = '#d0c8b8';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(44 + i * 3, 6 + jawDrop, 2, 3);
    }

    // Eye — white with dark pupil, highlight dot
    ctx.fillStyle = '#f0f0e0';
    ctx.fillRect(36, -2, 5, 5);
    ctx.fillStyle = '#1a1010';
    ctx.fillRect(37, -1, 3, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(37, -1, 1, 1);   // highlight

    // Tiny arms — small, tucked to body
    ctx.fillStyle = '#4a3820';
    ctx.fillRect(22, 12, 5, 4);
    ctx.fillRect(25, 16, 3, 2);   // tiny claw

    // Legs — thick, powerful. Alternate stride
    const legA = chaseFrame % 8;
    const leg1Forward = legA < 4;

    ctx.fillStyle = '#5a4028';
    // Front leg
    if (leg1Forward) {
      ctx.fillRect(18, 18, 6, 10);   // upper leg
      ctx.fillRect(20, 26, 5, 6);    // lower leg forward
    } else {
      ctx.fillRect(18, 18, 6, 8);
      ctx.fillRect(16, 24, 5, 7);    // lower leg back
    }
    // Back leg
    if (!leg1Forward) {
      ctx.fillRect(8, 18, 6, 10);
      ctx.fillRect(10, 26, 5, 6);
    } else {
      ctx.fillRect(8, 18, 6, 8);
      ctx.fillRect(6, 24, 5, 7);
    }

    // Feet — three toes
    ctx.fillStyle = '#3a2818';
    ctx.fillRect(20, 30, 6, 2);
    ctx.fillRect(22, 32, 2, 2);   // claw
    ctx.fillRect(6, 30, 6, 2);
    ctx.fillRect(8, 32, 2, 2);

    // Dust puffs on foot strikes
    if (chaseFrame === 0 || chaseFrame === 4) {
      ctx.fillStyle = 'rgba(160,120,60,0.55)';
      ctx.beginPath();
      ctx.ellipse(14, 33, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(22, 33, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Draw Jeep
  drawJeep(x, y) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);

    // Undercarriage
    ctx.fillStyle = '#4a3810';
    ctx.fillRect(5, 12, 30, 6);

    // Main body
    ctx.fillStyle = '#7a5e1e';
    ctx.fillRect(8, 6, 24, 8);

    // Cab
    ctx.fillStyle = '#6a4e14';
    ctx.fillRect(18, 2, 14, 6);

    // Roof highlight
    ctx.fillStyle = '#8a6e2e';
    ctx.fillRect(18, 2, 14, 2);

    // Windows
    ctx.fillStyle = '#2a4a6a';
    ctx.fillRect(20, 3, 4, 3);
    ctx.fillRect(26, 3, 4, 3);

    // Window highlight
    ctx.fillStyle = '#6a8aaa';
    ctx.fillRect(20, 3, 4, 1);
    ctx.fillRect(26, 3, 4, 1);

    // Headlights
    ctx.fillStyle = '#c8a020';
    ctx.fillRect(26, 6, 2, 2);
    ctx.fillRect(30, 6, 2, 2);

    // Wheels
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(12, 18, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(28, 18, 4, 0, Math.PI * 2);
    ctx.fill();

    // Hubcaps
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.arc(12, 18, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(28, 18, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Center dots
    ctx.fillStyle = '#aaa';
    ctx.beginPath();
    ctx.arc(12, 18, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(28, 18, 1, 0, Math.PI * 2);
    ctx.fill();

    // Chassis rail
    ctx.fillStyle = '#9a7e2e';
    ctx.fillRect(5, 12, 30, 1);

    ctx.restore();
  }

  // Draw background layers
  drawSky(width, height) {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#0a1f3a');
    gradient.addColorStop(0.5, '#1a4a6a');
    gradient.addColorStop(1, '#4a7aaa');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  drawSun(x, y) {
    const ctx = this.ctx;

    // Main sun
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();

    // Rays
    ctx.strokeStyle = 'rgba(255,248,200,0.5)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const x1 = x + Math.cos(angle) * 16;
      const y1 = y + Math.sin(angle) * 16;
      const x2 = x + Math.cos(angle) * 22;
      const y2 = y + Math.sin(angle) * 22;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  drawCloud(x, y, size = 1) {
    const ctx = this.ctx;
    ctx.fillStyle = '#c8dff0';
    ctx.beginPath();
    ctx.ellipse(x, y, 15 * size, 8 * size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 12 * size, y - 2 * size, 12 * size, 10 * size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - 12 * size, y, 10 * size, 8 * size, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shadow
    ctx.fillStyle = '#a8c8e8';
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 15 * size, 3 * size, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawVolcano(baseX, baseY, size = 1) {
    const ctx = this.ctx;

    // Base triangle
    ctx.fillStyle = '#1a2a1a';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(baseX - 40 * size, baseY + 60 * size);
    ctx.lineTo(baseX + 40 * size, baseY + 60 * size);
    ctx.closePath();
    ctx.fill();

    // Mid layer
    ctx.fillStyle = '#2a3a22';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY + 20 * size);
    ctx.lineTo(baseX - 30 * size, baseY + 60 * size);
    ctx.lineTo(baseX + 30 * size, baseY + 60 * size);
    ctx.closePath();
    ctx.fill();

    // Snow cap
    ctx.fillStyle = '#c8e0d8';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(baseX - 15 * size, baseY + 12 * size);
    ctx.lineTo(baseX + 15 * size, baseY + 12 * size);
    ctx.closePath();
    ctx.fill();

    // Lava
    const lavaHeight = Math.sin(performance.now() * 0.006) * 2 + 3;
    ctx.fillStyle = 'rgba(255,100,0,0.7)';
    ctx.fillRect(baseX - 4, baseY - 3, 8, lavaHeight);
    ctx.fillStyle = 'rgba(200,30,0,0.5)';
    ctx.fillRect(baseX - 3, baseY - 2, 6, lavaHeight - 1);
  }

  drawTree(x, y, type = 'far') {
    const ctx = this.ctx;

    if (type === 'far') {
      // Far/silhouette tree
      ctx.fillStyle = '#0e2010';
      ctx.fillRect(x - 1, y - 20, 2, 20);
      // Triangle canopy
      ctx.beginPath();
      ctx.moveTo(x, y - 20);
      ctx.lineTo(x - 6, y);
      ctx.lineTo(x + 6, y);
      ctx.closePath();
      ctx.fill();
    } else {
      // Mid tree with layered canopy
      const idx = Math.floor(x) % 3;
      const colors = ['#163018', '#1e4020', '#267028'];
      ctx.fillStyle = '#0a1810';
      ctx.fillRect(x - 1, y - 12, 2, 12);

      // Three canopy layers
      ctx.fillStyle = colors[0];
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x - 8, y - 2);
      ctx.lineTo(x + 8, y - 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = colors[1];
      ctx.beginPath();
      ctx.moveTo(x, y - 8);
      ctx.lineTo(x - 10, y + 2);
      ctx.lineTo(x + 10, y + 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = colors[2];
      ctx.beginPath();
      ctx.moveTo(x, y - 4);
      ctx.lineTo(x - 12, y + 8);
      ctx.lineTo(x + 12, y + 8);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawGround(y, height) {
    const ctx = this.ctx;
    const W = ctx.canvas.width;
    // Far ground strip
    ctx.fillStyle = '#1a2814';
    ctx.fillRect(0, y, W, 8);
    // Mid ground
    ctx.fillStyle = '#2a3e18';
    ctx.fillRect(0, y + 8, W, 12);
    // Dirt strip
    ctx.fillStyle = '#5a3e22';
    ctx.fillRect(0, y + 18, W, 8);
    // Grass edge
    ctx.fillStyle = '#3a6020';
    ctx.fillRect(0, y + 6, W, 3);
    // Grass blades
    ctx.fillStyle = '#4a7828';
    for (let x = 0; x < W; x += 6) {
      const blade = Math.sin(x * 0.3) * 1.5;
      ctx.fillRect(x, y + 4 + blade, 1, 4);
      ctx.fillRect(x + 3, y + 3 + blade, 1, 3);
    }
    ctx.fillStyle = '#5a8830';
    for (let x = 2; x < W; x += 8) {
      ctx.fillRect(x, y + 3, 1, 2);
    }
  }

  drawPath(y, offset) {
    const ctx = this.ctx;
    const width = ctx.canvas.width;
    const height = 50;

    // Perspective tapered trapezoid
    ctx.fillStyle = '#7a5a28';
    ctx.beginPath();
    ctx.moveTo(width * 0.1, y);
    ctx.lineTo(width * 0.9, y);
    ctx.lineTo(width, y + height);
    ctx.lineTo(0, y + height);
    ctx.closePath();
    ctx.fill();

    // Mid layer
    ctx.fillStyle = '#9a7038';
    ctx.beginPath();
    ctx.moveTo(width * 0.1, y + 5);
    ctx.lineTo(width * 0.9, y + 5);
    ctx.lineTo(width - 5, y + height - 5);
    ctx.lineTo(5, y + height - 5);
    ctx.closePath();
    ctx.fill();

    // Light layer
    ctx.fillStyle = '#b08848';
    ctx.beginPath();
    ctx.moveTo(width * 0.1, y + 10);
    ctx.lineTo(width * 0.9, y + 10);
    ctx.lineTo(width - 10, y + height - 10);
    ctx.lineTo(10, y + height - 10);
    ctx.closePath();
    ctx.fill();
  }

  drawGrass(y, offset) {
    const ctx = this.ctx;
    ctx.fillStyle = '#3a6020';
    ctx.fillRect(0, y, ctx.canvas.width, 2);
    ctx.fillStyle = '#4a7828';
    for (let x = 0; x < ctx.canvas.width; x += 8) {
      for (let i = 0; i < 3; i++) {
        const offsetX = x + Math.sin(x + offset) * 2;
        ctx.fillRect(offsetX + i * 2, y + 2, 1, 3);
      }
    }
  }

  drawRock(x, y) {
    const ctx = this.ctx;
    ctx.fillStyle = '#4a4838';
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a584a';
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 1, 3, 2, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFern(x, y) {
    const ctx = this.ctx;
    ctx.strokeStyle = '#2a6030';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const angle = (i - 2) * 0.3;
      const length = 6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
      ctx.stroke();
    }
  }
}
