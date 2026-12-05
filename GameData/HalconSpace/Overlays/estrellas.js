/* Halcon Space — cielo de estrellas con la Vía Láctea, para spacex-estrellas.html y spacex-video-vertical.html.
   Se dibuja una sola vez una franja de 3840×1080 (semilla fija: siempre el mismo cielo) que se corre despacio hacia la izquierda y empalma sola
   al dar la vuelta; encima titilan las estrellas más brillantes.
   Estrellas(canvas de 1920×1080, { brillo: 0 a 1, huecos: [[x, y, ancho, alto], …] }): los huecos quedan transparentes (ventanas para OBS). */
function Estrellas(cv, o = {}) {
  const W = 3840, H = 1080, VUELTA = 900, k = 2 * Math.PI / W;   // VUELTA: segundos que tarda en correrse la franja entera
  let s = 1204;
  const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gau = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  // la Vía Láctea cruza de lado a lado ondulando; lo que depende de x tiene período W, así empalma
  const medio = x => H * .48 + 80 * Math.sin(k * x + 1.2) + 30 * Math.sin(2 * k * x + 4), ancho = x => 110 + 45 * Math.sin(3 * k * x + 2);
  const f = document.createElement('canvas'); f.width = W; f.height = H;
  const c = f.getContext('2d');
  const ambos = (x, r, dib) => { x = (x % W + W) % W; dib(x); if (x < r) dib(x + W); else if (x > W - r) dib(x - W); };   // cerca de un borde, también del otro lado
  // manchas de luz (o de polvo): un degradé redondo por color pintado una vez y estampado escalado. Con un degradé nuevo en cada mancha, el
  // tramado de cada uno cae en las mismas filas y al sumarse cientos la franja sale rayada
  const sello = {}, mancha = (x, y, r, rgb, a) => {
    let e = sello[rgb];
    if (!e) {
      e = sello[rgb] = document.createElement('canvas'); e.width = e.height = 128;
      const q = e.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = g; q.fillRect(0, 0, 128, 128);
    }
    ambos(x, r, x => { c.globalAlpha = a; c.drawImage(e, x - r, y - r, 2 * r, 2 * r); });
  };
  const punto = (x, y, t, a) => ambos(x, 2, x => { c.globalAlpha = a; c.fillRect(x | 0, y | 0, t, t); });
  c.fillStyle = '#060912'; c.fillRect(0, 0, W, H);   // liso: un degradé de arriba abajo también sale en rayas finas
  for (let i = 0; i < 400; i++) { const x = rnd() * W; mancha(x, medio(x) + gau() * ancho(x) * .7, 50 + rnd() * 120, '110,135,190', .012 + rnd() * .025); }   // resplandor de la franja
  const grumos = Array.from({ length: 700 }, () => { const x = rnd() * W; return [x, medio(x) + gau() * ancho(x) * .55, 6 + rnd() * 36]; });
  for (const [x, y, r] of grumos) mancha(x, y, r * 2.2, '150,175,230', .02 + rnd() * .04);
  c.fillStyle = '#dfe7ff';
  for (const [x, y, r] of grumos) for (let j = 10 + rnd() * 60 | 0; j--;) punto(x + gau() * r, y + gau() * r, rnd() < .9 ? 1 : 2, .25 + rnd() * .6);   // en grumos
  for (let i = 0; i < 14000; i++) { const x = rnd() * W; punto(x, medio(x) + gau() * ancho(x), 1, .08 + rnd() * .4); }   // sueltas en la franja
  for (let i = 0; i < 160; i++) { const x = rnd() * W; mancha(x, medio(x) + gau() * ancho(x) * .35, 20 + rnd() * 70, '3,5,10', .2 + rnd() * .3); }   // polvo oscuro: la corta en grumos
  for (let i = 0; i < 4500; i++) punto(rnd() * W, rnd() * H, rnd() < .93 ? 1 : 2, .1 + rnd() * .5);   // en todo el cielo
  c.fillStyle = '#fff';
  for (let i = 0; i < 140; i++) { const x = rnd() * W, y = rnd() * H; mancha(x, y, 3 + rnd() * 5, '190,210,255', .2 + rnd() * .3); punto(x, y, 2, .9); }   // medianas, con un halo chico
  // las brillantes titilan: se pintan en cada cuadro, algunas con destellos en cruz
  const brillo = cruz => {
    const e = document.createElement('canvas'); e.width = e.height = 64;
    const q = e.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, '#fff'); g.addColorStop(.06, 'rgba(235,242,255,.9)'); g.addColorStop(.2, 'rgba(165,190,255,.22)'); g.addColorStop(1, 'rgba(150,180,255,0)');
    q.fillStyle = g; q.fillRect(0, 0, 64, 64);
    if (cruz) for (const v of [0, 1]) {
      const l = v ? q.createLinearGradient(32, 0, 32, 64) : q.createLinearGradient(0, 32, 64, 32);
      l.addColorStop(0, 'rgba(210,225,255,0)'); l.addColorStop(.5, 'rgba(240,245,255,.85)'); l.addColorStop(1, 'rgba(210,225,255,0)');
      q.fillStyle = l; if (v) q.fillRect(31.25, 0, 1.5, 64); else q.fillRect(0, 31.25, 64, 1.5);
    }
    return e;
  };
  const B = [brillo(false), brillo(true)];
  const brillan = Array.from({ length: 56 }, () => ({ x: rnd() * W, y: rnd() * H, r: 7 + rnd() * 13, a: .45 + rnd() * .55, v: .5 + rnd() * 1.5, f: rnd() * 7, b: B[rnd() < .25 ? 1 : 0] }));
  const ctx = cv.getContext('2d'), sombra = 1 - (o.brillo ?? 1);
  function cuadro(ms) {
    const t = ms / 1000, d = t % VUELTA / VUELTA * W;
    ctx.globalAlpha = 1;
    ctx.drawImage(f, -d, 0); if (d > W - 1920) ctx.drawImage(f, W - d, 0);
    for (const e of brillan) {
      let x = e.x - d; if (x < -e.r) x += W;
      if (x > 1920 + e.r) continue;
      ctx.globalAlpha = e.a * (.55 + .45 * Math.sin(t * e.v + e.f));
      ctx.drawImage(e.b, x - e.r, e.y - e.r, 2 * e.r, 2 * e.r);
    }
    ctx.globalAlpha = 1;
    if (sombra > 0) { ctx.fillStyle = `rgba(0,0,0,${sombra})`; ctx.fillRect(0, 0, 1920, 1080); }
    for (const h of o.huecos || []) ctx.clearRect(...h);
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
}
