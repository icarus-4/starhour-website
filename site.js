// Starhour's home page. Two small things happen here, and neither sends anything anywhere:
// the big dial sets itself to your own clock, and a birthday is added up in front of you.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- The dial ------------------------------------------------------------------------------------------
  const hero = document.getElementById('top'), canvas = document.getElementById('light'), bead = document.getElementById('bead'), now = document.getElementById('now'), face = hero && hero.querySelector('.face'), moon = hero && hero.querySelector('.moon');
  const TAU = Math.PI * 2, rise = 6.6, set = 17.9, noon = (rise + set) / 2;
  const turn = c => { let d = (c - noon) / 24; d -= Math.round(d); return d * TAU; };
  // the seven kinds of hour, in the order they have always come; which one starts the day depends on the weekday
  const kinds = [0, 1, 1, 1, 0, 1, 0], first = [0, 3, 6, 2, 5, 1, 4][new Date().getDay()];   // slow, good, good, good, slow, good, slow
  const ring = () => { const s = []; for (let i = 0; i < 8; i++) s.push([turn(rise + (set - rise) * i / 8), turn(rise + (set - rise) * (i + 1) / 8), kinds[(first + i) % 7], 0]); const n = 24 - set + rise; for (let i = 0; i < 8; i++) { const a = turn(set + n * i / 8), b = turn(set + n * (i + 1) / 8); if (a > b) s.push([a, Math.PI, -1, 0], [-Math.PI, b, -1, 0]); else s.push([a, b, -1, 0]); } return s; };
  const mine = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; };
  const lit = c => { for (let i = 0; i < 8; i++) if (c >= rise + (set - rise) * i / 8 && c < rise + (set - rise) * (i + 1) / 8) return i; return -1; };
  let dial = null, held = false, away = false, clock = mine(), stop = () => {};
  // on a tall screen the dial lies between the headline and the words below it, wherever those happen to be
  const tall = matchMedia('(max-aspect-ratio: 1/1)'), seat = () => {
    if (!tall.matches) return face.style.removeProperty('--fy');
    const top = hero.getBoundingClientRect().top, over = hero.querySelector('h1').getBoundingClientRect().bottom, under = hero.querySelector('h1 + p').getBoundingClientRect().top;
    face.style.setProperty('--fy', (over + under) / 2 - top + 'px');
  };
  const place = () => {
    const box = hero.getBoundingClientRect(), m = moon.getBoundingClientRect(), css = getComputedStyle(hero), r = m.width / .762;
    return { w: box.width, h: box.height, x: m.left - box.left + m.width / 2, y: m.top - box.top + m.height / 2, r };
  };
  const point = c => { clock = c; const g = turn(c); face.style.setProperty('--turn', g + 'rad'); if (dial) dial.set({ uTo: [-Math.cos(g), -Math.sin(g)], uNow: lit(((c % 24) + 24) % 24) }); };
  // the light is told everything in the app's own measure, where the dial's radius is 172, so ring, marks and cuts keep their proportions
  const R = 172, sharp = moving => { if (!dial) return; const p = place(), want = Math.min(devicePixelRatio || 1, 3), most = moving ? 1.1e6 : 5.2e6; const k = p.r / R; dial.size([p.w / k, p.h / k], k * Math.min(want, Math.sqrt(most / (p.w * p.h)))); dial.set({ uM: [p.x / k, p.y / k] }); };
  const go = (from, to, ms) => { stop(); sharp(true); let id = 0, t0 = 0; const step = t => { t0 = t0 || t; const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3.4); point(from + (to - from) * e); if (k < 1) id = requestAnimationFrame(step); else sharp(false); }; id = requestAnimationFrame(step); stop = () => cancelAnimationFrame(id); };
  const said = () => { const t = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); now.textContent = `It’s ${t} where you are. The light is the hand.`; now.hidden = false; };

  if (hero && canvas && window.StarhourDial) {
    seat(); const peacock = [2.9, .62, .56], p = place(), k = p.r / R;
    dial = window.StarhourDial(canvas, { uSize: [p.w / k, p.h / k], uDpr: k, uM: [p.x / k, p.y / k], uR: R, uMoon: R * .355, uSeg: ring(), uShift: 60, uSigma: peacock, uGround: peacock, uCut: [196, .375, .40, 19] });
    if (dial) {
      // the finished picture stays until the live one has been drawn once
      requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('live'))); const start = mine();
      if (calm.matches) { point(start); sharp(false); } else go(start - 9, start, 2800);
      said();
      // the minute hand of this clock is the clock itself
      setInterval(() => { if (!held && !away && !document.hidden) { said(); point(mine()); } }, 20000);
      let late = 0; addEventListener('resize', () => { clearTimeout(late); late = setTimeout(() => { seat(); sharp(false); point(clock); }, 140); });
      if (document.fonts) document.fonts.ready.then(() => { seat(); sharp(false); });
      new IntersectionObserver(e => { away = !e[0].isIntersecting; }).observe(hero);
      // with a mouse, the sun can be taken round the dial
      const by = e => { const b = place(), box = hero.getBoundingClientRect(); return Math.atan2(e.clientX - box.left - b.x, -(e.clientY - box.top - b.y)) / TAU * 24 + noon; };
      const near = e => { const b = place(), box = hero.getBoundingClientRect(), d = Math.hypot(e.clientX - box.left - b.x, e.clientY - box.top - b.y); return d < b.r * 1.12 && d > b.r * .4; };
      hero.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || !near(e)) return; e.preventDefault(); held = true; stop(); sharp(true); hero.setPointerCapture(e.pointerId); point(by(e)); });
      hero.addEventListener('pointermove', e => { if (held) point(by(e)); else if (e.pointerType === 'mouse') hero.style.cursor = near(e) ? 'grab' : ''; });
      const let_go = () => { if (!held) return; held = false; const c = ((clock % 24) + 24) % 24; let to = mine(); if (to - c > 12) to -= 24; if (c - to > 12) to += 24; go(c, to, calm.matches ? 1 : 1100); };
      hero.addEventListener('pointerup', let_go); hero.addEventListener('pointercancel', let_go);
    } else { point(10.15); }
  }

  // ---- The sum -------------------------------------------------------------------------------------------
  const form = document.getElementById('sum'), born = document.getElementById('born'), answer = document.getElementById('answer');
  const words = { 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 11: 'Eleven', 22: 'Twenty-two', 33: 'Thirty-three' };
  const says = { 1: 'You go first, and you don’t wait for permission.', 2: 'You listen, and people grow calm around you.', 3: 'You make things lighter. Words, songs and jokes come easily.', 4: 'You build things that stand up.', 5: 'You need air, change and a good story.', 6: 'You take care of people, and you do it beautifully.', 7: 'You think deeply, and you like your own company.', 8: 'You get things done, and you think on a large scale.', 9: 'You finish things, and you give freely. People bring you their endings.', 11: 'You sense things early, and you make others feel seen.', 22: 'You dream big, and you know how to build it.', 33: 'You lift people up just by caring about them.' };
  const digits = n => String(n).split('').map(Number), add = a => a.reduce((x, y) => x + y, 0), keeps = n => n === 11 || n === 22 || n === 33;
  if (form) {
    form.hidden = false; form.addEventListener('submit', e => e.preventDefault());
    const show = () => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(born.value); answer.textContent = ''; if (!m || +m[1] < 1900 || +m[1] > 2100) return;
      const all = digits(m[3] + m[2] + m[1]).map(Number); let n = add(all), line = `${all.join(' + ')} = ${n}`;
      while (n > 9 && !keeps(n)) { const d = digits(n); n = add(d); line += `, and ${d.join(' + ')} = ${n}`; }
      if (n > 9) line += line.includes(', and') ? ', which stays' : `, and it stays ${n}`;
      for (const [tag, text] of [['b', words[n]], ['span', line], ['span', says[n]]]) { const el = document.createElement(tag); el.textContent = text; answer.append(el); }
    };
    born.addEventListener('input', show); show();
  }
})();
