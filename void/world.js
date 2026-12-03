(() => {
  const canvas = document.createElement('canvas');
  canvas.className = 'archive-void';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  document.body.prepend(canvas);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 51321;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const islands = Array.from({ length: 19 }, () => ({
    x: rand() * 1.15 - .075, y: rand() * .75 - .03,
    w: rand() * .08 + .009, h: rand() * .12 + .025,
    depth: rand() * .65 + .2, phase: rand() * 7
  })).sort((a,b) => a.depth - b.depth);
  const dust = Array.from({ length: 75 }, () => [rand(), rand(), rand(), rand()]);
  const chapter = location.pathname.match(/\/(missing|human|deletion)(\/|$)/)?.[1];
  const colors = {
    missing: ['#98624b','#432d3b','#1b192a'],
    human: ['#697d75','#333b47','#171a28'],
    deletion: ['#9b4b50','#43253b','#1b1426']
  };
  const palette = colors[chapter] || ['#a16c68','#4a334d','#21192e'];
  let width, height, dpi, frame = 0, last = -Infinity;
  function draw(t) {
    ctx.setTransform(dpi,0,0,dpi,0,0);
    const horizon = height * (.48 + Math.sin(t * .14) * .014);
    const glowX = width * (.74 + Math.sin(t * .12) * .065);
    const sky = ctx.createRadialGradient(glowX, horizon, 4, glowX, horizon, Math.max(width,height) * .88);
    sky.addColorStop(0, palette[0]);
    sky.addColorStop(.21, palette[1]);
    sky.addColorStop(.65, palette[2]);
    sky.addColorStop(1, '#100d18');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,width,height);
    for (let i = 0; i < 9; i++) {
      const y = horizon + (i - 4) * height * .062;
      const mist = ctx.createLinearGradient(0,y-height*.05,0,y+height*.05);
      mist.addColorStop(0,'#e1bdc200');
      mist.addColorStop(.5,i%3 ? '#cfaab215' : '#100e204a');
      mist.addColorStop(1,'#e1bdc200');
      ctx.fillStyle = mist;
      ctx.beginPath();
      ctx.moveTo(0,y);
      ctx.bezierCurveTo(width*.24,y-37,width*.52,y+Math.sin(t*.25+i)*36,width,y-34);
      ctx.lineTo(width,y+height*.11);
      ctx.lineTo(0,y+height*.11);
      ctx.fill();
    }
    for (const [x,y,size,phase] of dust) {
      ctx.fillStyle = `rgba(243,212,210,${.16 + .14 * Math.sin(t*.6+phase*6)})`;
      ctx.fillRect(((x+t*(.001+size*.003))%1)*width,y*height,1+size,1+size);
    }
    for (const island of islands) {
      const { depth, phase } = island;
      const x = width * island.x + Math.sin(t*.18+phase)*18*depth;
      const y = height * island.y + Math.cos(t*.25+phase)*12*depth;
      const w = island.w * width;
      const h = island.h * height;
      ctx.globalAlpha = .23 + depth*.72;
      ctx.fillStyle = '#171422';
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+w*.72,y-h*.09);
      ctx.lineTo(x+w,y+h*.09);
      ctx.lineTo(x+w*.71,y+h*.26);
      ctx.lineTo(x+w*.58,y+h);
      ctx.lineTo(x+w*.4,y+h*.64);
      ctx.lineTo(x+w*.25,y+h*.69);
      ctx.lineTo(x+w*.13,y+h*.25);
      ctx.fill();
      ctx.fillStyle = '#b88e98';
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+w*.72,y-h*.09);
      ctx.lineTo(x+w,y+h*.09);
      ctx.lineTo(x+w*.28,y+h*.13);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const bottom = ctx.createLinearGradient(0,height*.62,0,height);
    bottom.addColorStop(0,'#0e0b1700');
    bottom.addColorStop(1,'#100d18f2');
    ctx.fillStyle = bottom;
    ctx.fillRect(0,height*.62,width,height*.38);
  }
  function tick(now) {
    if (now - last >= 1000/30) {
      draw(now / 1000);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    dpi = Math.min(devicePixelRatio || 1, 1.5);
    width = Math.max(1,innerWidth);
    height = Math.max(1,innerHeight);
    canvas.width = Math.round(width*dpi);
    canvas.height = Math.round(height*dpi);
    draw(0);
    if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }
  addEventListener('resize', update);
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  update();
})();
