(() => {
  'use strict';
  const canvas = document.querySelector('#simulationCanvas');
  const stage = canvas?.parentElement;
  const status = document.querySelector('#simulationStatus');
  const playButton = document.querySelector('#simulationPlay');
  const resetButton = document.querySelector('#simulationReset');
  const zoomLabel = document.querySelector('#simulationZoom');
  if (!canvas || !stage || !status || !playButton || !resetButton) return;
  const ctx = canvas.getContext('2d');
  const isBoat = document.body.classList.contains('boat-page');
  const pose = { x: 0, y: 0, angle: 0, travelled: 0, trail: [] };
  let frame = 0;
  let running = false;
  let width = 0;
  let height = 0;
  let dpr = 1;

  function resetPose() {
    pose.x = isBoat ? 0 : -72;
    pose.y = 0;
    pose.angle = 0;
    pose.travelled = 0;
    pose.trail = [{ x: pose.x, y: pose.y }];
  }
  function cameraZoom() {
    const viewSize = Math.min(width, height);
    return Math.max(.24, 1 / (1 + pose.travelled / (viewSize * 2.6)));
  }
  function resize() {
    const box = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    resetPose();
    draw();
  }
  function roundedRect(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y); ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius); ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius); ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
  function drawVehicle() {
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle);
    if (isBoat) {
      ctx.shadowColor = '#102c3635'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
      ctx.fillStyle = '#f5f5ed';
      ctx.beginPath(); ctx.moveTo(0, -29); ctx.quadraticCurveTo(19, -20, 16, 8); ctx.lineTo(0, 27); ctx.lineTo(-16, 8); ctx.quadraticCurveTo(-19, -20, 0, -29); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.fillStyle = '#167f9b';
      ctx.beginPath(); ctx.moveTo(1, -22); ctx.lineTo(1, 8); ctx.lineTo(13, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#eaf7f5'; ctx.beginPath(); ctx.moveTo(-1, -18); ctx.lineTo(-1, 5); ctx.lineTo(-11, 5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d3a953'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, 13); ctx.stroke();
      ctx.fillStyle = '#f1c969'; ctx.beginPath(); ctx.moveTo(-1, -21); ctx.lineTo(-1, 2); ctx.lineTo(-10, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#49c4d0'; ctx.beginPath(); ctx.ellipse(0, 30, 22, 3, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#27324a';
      for (const x of [-13, 13]) for (const y of [-16, 14]) { roundedRect(x - 5, y - 8, 10, 16, 3); ctx.fill(); }
      ctx.shadowColor = '#17203935'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#7569e8'; roundedRect(-13, -24, 26, 48, 9); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.fillStyle = '#b5eff0'; roundedRect(-9, -13, 18, 13, 5); ctx.fill();
      ctx.fillStyle = '#cbd2f6'; roundedRect(-8, 5, 16, 10, 4); ctx.fill();
      ctx.fillStyle = '#fff0a6'; roundedRect(-9, -22, 5, 3, 1); ctx.fill(); roundedRect(4, -22, 5, 3, 1); ctx.fill();
      ctx.fillStyle = '#ffaaa0'; roundedRect(-9, 19, 5, 3, 1); ctx.fill(); roundedRect(4, 19, 5, 3, 1); ctx.fill();
    }
    ctx.restore();
  }
  function draw() {
    if (!width || !height) return;
    const boat = isBoat;
    const zoom = cameraZoom();
    if (zoomLabel) zoomLabel.textContent = `Camera · ${Math.round(zoom * 100)}%`;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = boat ? '#dff4f4' : '#eaf4ec';
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2 - pose.x * zoom, height / 2 - pose.y * zoom);
    ctx.scale(zoom, zoom);
    const left = pose.x - width / (2 * zoom) - 80;
    const right = pose.x + width / (2 * zoom) + 80;
    const top = pose.y - height / (2 * zoom) - 80;
    const bottom = pose.y + height / (2 * zoom) + 80;
    ctx.strokeStyle = boat ? '#c5e7e8' : '#d8e9d9';
    ctx.lineWidth = 1 / zoom;
    const gap = 72;
    for (let x = Math.floor(left / gap) * gap; x < right; x += gap) { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke(); }
    for (let y = Math.floor(top / gap) * gap; y < bottom; y += gap) { ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke(); }
    if (boat) {
      ctx.strokeStyle = '#ffffffa8'; ctx.lineWidth = 2 / zoom;
      for (let y = Math.floor(top / 190) * 190 + 30; y < bottom; y += 190) {
        for (let x = Math.floor(left / 220) * 220 + (Math.floor(y / 190) % 2) * 55 + 24; x < right; x += 220) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 3, x + 18, y); ctx.stroke();
        }
      }
    } else {
      ctx.fillStyle = '#dcebd333'; ctx.fillRect(-210, top, 420, bottom - top);
      ctx.setLineDash([24, 30]); ctx.strokeStyle = '#ffffffb8'; ctx.lineWidth = 3 / zoom;
      ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(0, bottom); ctx.stroke(); ctx.setLineDash([]);
    }
    if (pose.trail.length > 1) {
      ctx.beginPath(); ctx.moveTo(pose.trail[0].x, pose.trail[0].y);
      for (const p of pose.trail.slice(1)) ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = boat ? '#187f958c' : '#645bd28c'; ctx.lineWidth = 3 / zoom; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
    drawVehicle();
    ctx.restore();
  }
  function classify(step) {
    const label = (step.label || '').toLowerCase();
    const code = (step.code || '').toLowerCase();
    if (label.includes('right') || code.includes('trr()')) return 'right';
    if (label.includes('turn') || label.includes('steer') || code.includes('trl()')) return 'left';
    if (label.includes('stop') || label.includes('hold') || code.trim() === 'off();') return 'stop';
    if (label.includes('wait') || label.includes('pause') || code.includes('delay(')) return 'wait';
    if (label.includes('backward') || label.includes('reverse') || /backward\s*\(/.test(code)) return 'backward';
    if (label.includes('forward') || label.includes('cruise') || /forward\s*\(/.test(code)) return 'forward';
    return 'unknown';
  }
  function stepDuration(step, action) {
    if (action === 'wait') return Math.min(2200, Math.max(250, Number(step.duration) || 500));
    if (action === 'forward' || action === 'backward') return Math.min(2200, Math.max(180, Number(step.duration) || 1000));
    const delay = Number((step.code || '').match(/delay\s*\(\s*(\d+)\s*\)/i)?.[1]);
    return Math.min(1500, Math.max(450, delay || (action === 'left' || action === 'right' ? 650 : 900)));
  }
  function describe(step, action) {
    if (action === 'unknown') return `Previewing “${step.label}” as a brief pause.`;
    const words = { forward: 'Moving forward', backward: 'Moving backward', left: 'Turning left', right: 'Turning right', stop: 'Stopped', wait: 'Waiting' };
    return `${words[action]} · ${step.label}`;
  }
  function animateStep(step, index, total) {
    const action = classify(step);
    const duration = stepDuration(step, action);
    const start = performance.now();
    const x0 = pose.x, y0 = pose.y, a0 = pose.angle;
    const distance = action === 'forward' || action === 'backward' ? (action === 'forward' ? -1 : 1) * .18 * Math.max(1, Number(step.duration) || 1000) : 0;
    const travelled0 = pose.travelled;
    const rotation = action === 'left' ? -Math.PI / 2 : action === 'right' ? Math.PI / 2 : 0;
    status.textContent = `Step ${index + 1} of ${total}: ${describe(step, action)}`;
    return new Promise(resolve => {
      const tick = now => {
        const t = Math.min(1, (now - start) / duration);
        const eased = t * t * (3 - 2 * t);
        pose.angle = ((a0 + rotation * eased + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        const travel = distance * eased;
        pose.x = x0 + Math.sin(a0) * travel;
        pose.y = y0 + Math.cos(a0) * travel;
        pose.travelled = travelled0 + Math.abs(travel);
        const last = pose.trail[pose.trail.length - 1];
        if (!last || Math.hypot(last.x - pose.x, last.y - pose.y) > 3) pose.trail.push({ x: pose.x, y: pose.y });
        if (pose.trail.length > 3000) pose.trail.splice(0, pose.trail.length - 3000);
        draw();
        if (t < 1 && running) frame = requestAnimationFrame(tick); else resolve();
      };
      frame = requestAnimationFrame(tick);
    });
  }
  async function simulate() {
    if (running) { running = false; playButton.innerHTML = '▶ &nbsp; Simulate plan'; status.textContent = 'Simulation stopped.'; return; }
    const plan = window.getSimulationPlan?.() || [];
    if (!plan.length) { status.textContent = 'Add movement blocks to your plan first.'; return; }
    resetPose(); draw(); running = true; playButton.innerHTML = 'Ⅱ &nbsp; Stop simulation';
    for (let i = 0; i < plan.length && running; i++) await animateStep(plan[i], i, plan.length);
    if (running) status.textContent = 'Plan complete. Simulate again to replay it.';
    running = false; playButton.innerHTML = '▶ &nbsp; Simulate plan';
  }
  function reset() {
    if (running) { running = false; }
    resetPose(); draw(); playButton.innerHTML = '▶ &nbsp; Simulate plan'; status.textContent = 'Simulation reset.';
  }
  playButton.addEventListener('click', simulate);
  resetButton.addEventListener('click', reset);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);
  resize();
})();
