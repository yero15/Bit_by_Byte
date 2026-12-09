(() => {
  'use strict';
  const canvas = document.querySelector('#boatGameCanvas');
  const stage = canvas?.parentElement;
  const status = document.querySelector('#boatGameStatus');
  const scoreLabel = document.querySelector('#boatScore');
  const timerLabel = document.querySelector('#boatTimer');
  const timerFooter = document.querySelector('#boatTimerFooter');
  const victory = document.querySelector('#boatVictory');
  const finalTime = document.querySelector('#boatFinalTime');
  const resetButton = document.querySelector('#boatReset');
  if (!canvas || !stage || !status || !scoreLabel || !timerLabel || !timerFooter || !victory || !finalTime || !resetButton) return;

  const ctx = canvas.getContext('2d');
  const boat = { x: 0, y: 0, angle: 0 };
  const commands = { forward: false, backward: false, left: false, right: false };
  const keys = { ArrowUp: 'forward', w: 'forward', W: 'forward', ArrowDown: 'backward', s: 'backward', S: 'backward', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
  let width = 0, height = 0, dpr = 1, lastTime = 0, score = 0, active = '', startedAt = null, completedAt = null;
  let buoys = [];
  const buttons = [...document.querySelectorAll('.boat-control')];

  function placeBuoys() {
    const spots = [[.22,.24],[.78,.25],[.72,.73],[.28,.76],[.5,.48]];
    buoys = spots.map(([x,y]) => ({ x: x * width, y: y * height, collected: false }));
  }
  function resize() {
    const box = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, box.width); height = Math.max(1, box.height);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    boat.x = width / 2; boat.y = height * .78;
    placeBuoys(); draw();
  }
  function drawBoat() {
    ctx.save(); ctx.translate(boat.x, boat.y); ctx.rotate(boat.angle);
    ctx.shadowColor = '#102c3635'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#f5f5ed'; ctx.beginPath(); ctx.moveTo(0,-29); ctx.quadraticCurveTo(19,-20,16,8); ctx.lineTo(0,27); ctx.lineTo(-16,8); ctx.quadraticCurveTo(-19,-20,0,-29); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.fillStyle = '#167f9b'; ctx.beginPath(); ctx.moveTo(1,-22); ctx.lineTo(1,8); ctx.lineTo(13,8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#eaf7f5'; ctx.beginPath(); ctx.moveTo(-1,-18); ctx.lineTo(-1,5); ctx.lineTo(-11,5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d3a953'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0,-24); ctx.lineTo(0,13); ctx.stroke();
    ctx.fillStyle = '#f1c969'; ctx.beginPath(); ctx.moveTo(-1,-21); ctx.lineTo(-1,2); ctx.lineTo(-10,2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawBuoy(b, i) {
    if (b.collected) return;
    const pulse = 1 + Math.sin(performance.now() / 240 + i) * .08;
    ctx.save(); ctx.translate(b.x,b.y); ctx.scale(pulse,pulse);
    ctx.fillStyle = '#ffffffaa'; ctx.beginPath(); ctx.arc(0,0,17,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#f6a94a'; ctx.beginPath(); ctx.arc(0,0,10,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff8dc'; ctx.fillRect(-2,-8,4,16); ctx.fillRect(-8,-2,16,4);
    ctx.fillStyle = '#c56d3d'; ctx.fillRect(-3,9,6,5); ctx.restore();
  }
  function draw() {
    if (!width || !height) return;
    ctx.clearRect(0,0,width,height); ctx.fillStyle = '#dff4f4'; ctx.fillRect(0,0,width,height);
    ctx.strokeStyle = '#c5e7e8'; ctx.lineWidth = 1;
    for (let x=0;x<width;x+=72) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,height); ctx.stroke(); }
    for (let y=0;y<height;y+=72) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(width,y); ctx.stroke(); }
    ctx.strokeStyle = '#ffffffa8'; ctx.lineWidth = 2;
    for(let y=28;y<height;y+=74) for(let x=24+(Math.floor(y/74)%2)*35;x<width;x+=108) { ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+9,y-3,x+18,y); ctx.stroke(); }
    buoys.forEach(drawBuoy); drawBoat();
  }
  function choose(command) {
    if (completedAt !== null) return;
    if (startedAt === null) startedAt = performance.now();
    active = command;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.command === active));
    const names = { forward:'Forward', backward:'Backward', left:'Turn left', right:'Turn right' };
    status.textContent = `${names[command]} selected. The boat keeps this command until you choose another.`;
  }
  buttons.forEach(button => button.addEventListener('click', () => choose(button.dataset.command)));
  window.addEventListener('keydown', event => {
    const command = keys[event.key];
    if (!command || event.target.closest('a,input,textarea,select,[contenteditable="true"]')) return;
    event.preventDefault(); choose(command);
  });
  resetButton.addEventListener('click', () => {
    active = ''; score = 0; startedAt = null; completedAt = null; boat.x = width/2; boat.y = height*.78; boat.angle = 0;
    placeBuoys(); buttons.forEach(button => button.setAttribute('aria-pressed','false'));
    scoreLabel.textContent = 'Buoys · 0 / 5'; timerLabel.textContent = 'Time · 00:00.0'; timerFooter.textContent = '00:00.0';
    victory.hidden = true; status.textContent = 'Game reset. Choose a direction to start driving.';
    draw();
  });
  function formatTime(milliseconds) {
    const tenths = Math.floor(milliseconds / 100);
    const minutes = Math.floor(tenths / 600);
    const seconds = Math.floor((tenths % 600) / 10);
    return `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${tenths % 10}`;
  }
  function tick(now) {
    const dt = Math.min(.05, Math.max(0,(now-lastTime)/1000)); lastTime = now;
    const speed = 115, turnSpeed = 1.65;
    if (active === 'left') boat.angle -= turnSpeed * dt;
    if (active === 'right') boat.angle += turnSpeed * dt;
    if (active === 'forward' || active === 'backward') {
      const direction = active === 'forward' ? 1 : -1;
      boat.x += Math.sin(boat.angle) * speed * direction * dt;
      boat.y -= Math.cos(boat.angle) * speed * direction * dt;
    }
    boat.x = Math.max(20,Math.min(width-20,boat.x)); boat.y = Math.max(31,Math.min(height-28,boat.y));
    for (const buoy of buoys) if (completedAt === null && !buoy.collected && Math.hypot(boat.x-buoy.x,boat.y-buoy.y)<24) {
      buoy.collected = true; score++; scoreLabel.textContent = `Buoys · ${score} / 5`;
      status.textContent = score === 5 ? 'Great driving! Reset to play again.' : `${score} buoy${score===1?'':'s'} collected. Keep steering!`;
      if (score === 5) {
        completedAt = now;
        active = '';
        buttons.forEach(button => button.setAttribute('aria-pressed','false'));
        const result = formatTime(completedAt - startedAt);
        finalTime.textContent = `Your time: ${result}`;
        victory.hidden = false;
      }
    }
    const currentTime = startedAt === null ? 0 : (completedAt ?? now) - startedAt;
    timerLabel.textContent = `Time · ${formatTime(currentTime)}`;
    timerFooter.textContent = formatTime(currentTime);
    draw(); requestAnimationFrame(tick);
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize',resize);
  resize(); requestAnimationFrame(tick);
})();
