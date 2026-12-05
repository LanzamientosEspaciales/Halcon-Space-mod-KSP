/* Halcon Space — lo común de cuenta-t.html, pantallas.html y controlador.html: config del controlador (/config), telemetría (/) y la cuenta T-.
   Halcon.cfg = lo que se puso en el controlador · Halcon.t = telemetría (null = nunca llegó) · Halcon.senal() = llegó telemetría hace menos de 6 s
   Halcon.cuenta() = { texto, diff (ms, negativo = antes del despegue), hold, hay } · Halcon.fit(el) = escala el lienzo de 1920×1080 a la ventana */
const BASE = location.protocol === 'file:' ? 'http://localhost:8085' : '';
const Halcon = (() => {
  const H = { cfg: {}, t: null, okAt: Date.now(), vuelo: null };
  const poll = (path, f, ms = 1000) => { const run = () => fetch(BASE + path, { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(f).catch(() => {}); run(); setInterval(run, ms); };
  poll('/config', c => { H.cfg = c; });
  // 4 veces por segundo: después del despegue el reloj muestra la hora del juego tal como llega (H.vuelo = la última en vuelo)
  poll('/', t => { H.t = t; H.okAt = Date.now(); if (t) H.vuelo = t.missionTime > 0 ? { ms: t.missionTime * 1000, at: H.okAt } : null; }, 250);
  H.senal = () => Date.now() - H.okAt < 6000;
  const p2 = n => String(Math.floor(n)).padStart(2, '0');
  H.hms = ms => { const s = Math.floor(Math.abs(ms) / 1000), d = Math.floor(s / 86400); return (d ? d + 'd ' : '') + p2(s % 86400 / 3600) + ':' + p2(s % 3600 / 60) + ':' + p2(s % 60); };
  // T-0: el que se puso a mano en el controlador; si no hay, el de la misión elegida en el juego
  H.t0 = () => { const a = (H.t && H.t.autopilot) || {}, s = H.cfg.t0 || a.t0, ms = s ? Date.parse(s) : NaN; return isFinite(ms) ? ms : null; };
  H.cuenta = () => {
    const c = H.cfg, l = (c.letra || 'T').toUpperCase().slice(0, 2), t0 = H.t0(), v = H.vuelo;
    // antes del despegue, la cuenta desde el T-0. Después, la hora de misión del juego (la del lanzamiento, que da el mod), así coincide
    // con la línea de tiempo y los eventos aunque KSP vaya más lento que el reloj (lag) o acelerado. Sin telemetría (cambio de escena,
    // pausa) queda quieta, como el juego; 2 minutos fuera de vuelo y vuelve la cuenta desde el T-0, para el próximo lanzamiento.
    let diff = c.hold && isFinite(c.holdMs) ? -c.holdMs : v && Date.now() - v.at < 120000 ? v.ms : t0 === null ? null : Date.now() - t0;
    if (diff === null) return { hay: false, texto: l + '- --:--:--', diff: 0, hold: false };
    return { hay: true, texto: l + (diff < 0 ? '- ' : '+ ') + H.hms(diff), diff, hold: !!c.hold };
  };
  H.fit = id => { const f = () => { document.getElementById(id).style.transform = 'scale(' + Math.min(innerWidth / 1920, innerHeight / 1080) + ')'; }; f(); addEventListener('resize', f); };
  return H;
})();
