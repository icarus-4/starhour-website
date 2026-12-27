// Starhour's live dial: engraving, enamel and light, worked out again for every frame. In the app this is one Metal shader; here it is WebGL.
// Without WebGL the finished picture underneath simply stays in view.
(() => {
  const VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
precision highp float;
out vec4 ink;
uniform vec2 uSize, uM, uTo, uB, uTurn; uniform float uDpr, uR, uDeep, uMoon, uNow, uMade, uFlood, uWire, uFill, uShift, uExp, uLift; uniform int uScene, uSegs;
uniform vec3 uGround, uSigma, uSigmaB, uKey, uHigh, uLow; uniform vec4 uCut, uCutB, uSeg[20], uPanel[12];
const float PI = 3.14159265;
const vec3 rose = vec3(.955, .640, .500), gold = vec3(1., .72, .33), steel = vec3(.80, .81, .84);
struct Skin { vec3 F, sigma; vec2 slope; vec3 grain; float rough, deep; int kind; };
float h21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + 1.), f.x), f.y); }
float tri(float x) { return abs(fract(x) * 2. - 1.) * 2. - 1.; }
Skin blank() { return Skin(steel * .97, uSigma, vec2(0.), vec3(0.), .06, 1., 1); }
void wire(inout Skin s, float d, vec2 g, float w, vec3 F) { if (abs(d) < w) { float k = d / w; s = Skin(F, vec3(0.), g * .9 * k / sqrt(max(1. - k * k, .02)), vec3(0.), .10, 1., 0); } }
// Satin on the metal round a dial. Brushed outwards on round dials; brushed in squares round the chart, so its light points at a house.
void burst(inout Skin s, vec2 q) { bool sq = false; float r = max(length(q), 1e-3), t = atan(q.x, -q.y); vec2 way = sq ? q / r : vec2(-q.y, q.x) / r; float a = sq ? noise(vec2(max(abs(q.x), abs(q.y)) * 3.1, 1.5)) - .5 : noise(vec2(t * 170., 1.5)) * .5 + noise(vec2(t * 420., 7.5)) * .5 - .5; s = Skin(steel * .97, uGround * uDeep, way * ((sq ? .225 : -.225) + a * (sq ? .035 : .022)), vec3(way, .24), .07, 1., 1); }
// Engine turning: rays that sway as they leave the middle, each with one long polished side and one short dark one.
vec2 cuts(vec2 q, vec4 c, float turn, out float deep) { float r = max(length(q), 1e-3); vec2 o = q / r, side = vec2(-o.y, o.x); float x = (atan(q.y, q.x) + turn) / (2. * PI) * c.x + c.z * sin(r / c.w * 2. * PI), f = fract(x), d = f < .84 ? 2. / .84 : -2. / .16, k = c.y * .25 * d, lam = 2. * PI * r / c.x, v = f < .84 ? f / .84 * 2. - 1. : 1. - (f - .84) / .16 * 2.; deep = -c.y * lam * .25 * v; return -(side * k + o * k * lam * c.z * 2. * PI / c.w * cos(r / c.w * 2. * PI)); }
Skin today(vec2 p) {
  Skin s = blank(); vec2 q = p - uM; float r = max(length(q), 1e-3), t = atan(q.x, -q.y), w = 13., inn = uR - w; vec2 o = q / r, side = vec2(-o.y, o.x);
  if (r < inn) {
    if (r > inn - 4.4) { s = Skin(steel * .9, vec3(0.), -o * 1.08, vec3(0.), .04, 1., 0); }
    else if (r < uMoon + 12.) { s.sigma *= 1.5; s.slope = side * -.225; s.grain = vec3(side, .10); }
    else { float deep, on = smoothstep(uMoon + 9., uMoon + 15., r) * (1. - smoothstep(inn - 8., inn - 5., r)), turn = fract(t / (2. * PI)), cut = 1. - smoothstep(uMade - .004, uMade + .0001, turn); vec2 c = cuts(q, uCut, 0., deep); s.slope = mix(side * -.225 + side * (noise(vec2(t * 190., 3.)) - .5) * .05, c * on, cut); s.deep = 1. + deep * on * cut; s.rough = .045; s.grain = vec3(side, .16 * (1. - cut)); }
  } else burst(s, q);
  float d = r - (inn + uR) * .5, a = abs(d) - w * .5;
  if (a < .7) {
    float z = -1., bar = 1e3, near = 0.; int at = 0; for (int i = 0; i < uSegs; i++) { vec4 g = uSeg[i]; if (t >= g.x && t < g.y) { z = g.z; at = i; } float b = t - g.x; b = b > PI ? b - 2. * PI : b < -PI ? b + 2. * PI : b; if (abs(b) < abs(bar)) bar = b; }
    float flute = fract(t * uR * .40) < .5 ? -1. : 1.; if (z > .5) s = Skin(float(at) == uNow ? vec3(2.15, 1.50, .74) : vec3(1.02, .66, .29), vec3(0.), side * flute * .27, vec3(0.), .10, 1., 0);
    else s = Skin(z < -.5 ? steel * .9 : gold, z < -.5 ? vec3(2.65, 1.78, 1.06) : vec3(.50, 2.6, 2.1), side * flute * .19, vec3(0.), .10, 1.1, 1);
    wire(s, bar * r, side, .42, rose); wire(s, abs(d) - w * .5, o * sign(d), .60, rose);
  }
  float tick = (fract(t / (2. * PI) * 24. + .5) - .5) / 24. * 2. * PI * r, out0 = r - uR; if (out0 > 5. && out0 < 10.5) wire(s, tick, side, .42, rose);
  if (r < uMoon + 4.4 && r > uMoon) wire(s, r - uMoon - 2.2, o, 2.2, rose); if (r <= uMoon) s = Skin(vec3(.0), vec3(0.), vec2(0.), vec3(0.), .1, 1., 0);
  float R = uR * uFlood * 1.02; if (uFlood < 8. && s.kind == 1 && a >= .7) s.sigma *= 1. - smoothstep(R - 5., R, r);
  return s;
}
float box(vec2 g, vec2 k, float s) { vec2 m = 1. - smoothstep(k - s, k + s, abs(g)); return m.x * m.y; }
vec3 sky(vec2 P, vec3 d, float s) {
  float z = max(d.z, .02); vec2 q = P + d.xy / z * 2000.; float k = length(q - uSize * .5); vec3 c = mix(uLow, uHigh, smoothstep(0., .9, d.z)) + uHigh * 2.1 * smoothstep(900., 1900., k) * (1. - smoothstep(2600., 5200., k));
  vec2 g = q - uM, a = vec2(dot(g, uTo), dot(g, vec2(-uTo.y, uTo.x))); c += uKey * uLift * box(a - vec2(1750., uShift), vec2(210., 230.), 330. + s); c += uKey * .03 * box(a + vec2(1700., 0.), vec2(300.), 300. + s); c += uKey * uFill * box(a - vec2(0., 1900.), vec2(900., 260.), 300. + s); return c;
}
vec3 look(vec2 P) {
  Skin s = today(P); vec3 V = normalize(vec3(P - uSize * .5, -2600.)), N = normalize(vec3(s.slope, 1.)), c = vec3(0.); float sum = 0.; int taps = s.grain.z > .01 ? 7 : 1;
  for (int i = 0; i < 7; i++) { if (i >= taps) break; float t = taps == 1 ? 0. : (float(i) - 3.) / 3. * .85, w = exp(-t * t * 4.46); vec3 n = normalize(N + vec3(s.grain.xy * s.grain.z * t, 0.)); sum += w;
    if (s.kind == 0) { vec3 q = reflect(V, n); q.z = abs(q.z) + .01; float f = pow(1. - max(dot(-V, n), 0.), 5.); c += w * (s.F + (1. - s.F) * f) * sky(P, normalize(q), s.rough * 2600.); }
    else { vec3 i0 = refract(V, vec3(0., 0., 1.), 1. / 1.5), q = reflect(i0, n); if (q.z < .05) { q.z = .05; q = normalize(q); } vec3 e = refract(q, vec3(0., 0., -1.), 1.5), T = s.F * exp(-s.sigma * max(s.deep, .1) * (1. / max(-i0.z, .2) + 1. / max(q.z, .2))); c += w * T * (dot(e, e) > .5 ? sky(P, e, s.rough * 3600.) : uLow * .7); }
  }
  c /= sum; if (s.kind == 1) c += .04 * sky(P, reflect(V, vec3(0., 0., 1.)), 30.); return min(c, 14.);
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y); vec3 c = vec3(0.); c += look((px + vec2(-.125, -.375)) / uDpr); c += look((px + vec2(.375, -.125)) / uDpr); c += look((px + vec2(.125, .375)) / uDpr); c += look((px + vec2(-.375, .125)) / uDpr); c = c * .25 * uExp;
  c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); c = clamp(c, 0., 1.); c = mix(12.92 * c, 1.055 * pow(max(c, vec3(1e-6)), vec3(1. / 2.4)) - .055, step(vec3(.0031308), c)); c += (h21(px) - .5) / 255.; ink = vec4(c, 1.);
}`;

  const peacock = { uSigma: [2.9, .62, .56], uKey: [8.6, 8.1, 7.3], uHigh: [.10, .10, .11], uLow: [.03, .03, .035], uDeep: 1.45, uGround: [2.9, .62, .56] };
  const base = { uScene: 0, uSize: [402, 874], uDpr: 2, uM: [201, 306], uR: 172, uTo: [0, -1], uB: [0, 0], uTurn: [0, 0], uMoon: 61, uNow: -1, uMade: 12, uFlood: 9, uWire: 1, uFill: .10, uShift: 0, uExp: .92, uLift: .80, uSigmaB: [0, 0, 0], uCut: [196, .375, .40, 19], uCutB: [118, .36, .30, 15], uSeg: [], uPanel: [], ...peacock };
  const wholes = new Set(['uScene', 'uSegs']);

  /// Puts a live plate on a canvas. Gives back `set`, which changes anything and draws once; or null when it can't be done.
  window.StarhourDial = (canvas, options) => {
    if (!canvas) return null;
    const state = { ...base, ...options }; let gl, program, where, queued = 0, lost = false;
    const build = () => {
      gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return false;
      canvas.width = state.uSize[0] * state.uDpr; canvas.height = state.uSize[1] * state.uDpr; gl.viewport(0, 0, canvas.width, canvas.height);
      const make = (kind, code) => { const s = gl.createShader(kind); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('plate:', gl.getShaderInfoLog(s)); return null; } return s; };
      const v = make(gl.VERTEX_SHADER, VS), f = make(gl.FRAGMENT_SHADER, FS); if (!v || !f) return false;
      program = gl.createProgram(); gl.attachShader(program, v); gl.attachShader(program, f); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn('plate:', gl.getProgramInfoLog(program)); return false; }
      gl.useProgram(program); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(program, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      where = {}; return true;
    };
    const put = (name, v) => {
      const list = name === 'uSeg' || name === 'uPanel'; if (list && !v.length) return; const at = name in where ? where[name] : (where[name] = gl.getUniformLocation(program, list ? name + '[0]' : name)); if (!at) return;
      if (list) gl.uniform4fv(at, new Float32Array(v.flat())); else if (wholes.has(name)) gl.uniform1i(at, v); else if (typeof v === 'number') gl.uniform1f(at, v); else gl[`uniform${v.length}fv`](at, v);
    };
    const draw = () => { queued = 0; if (lost || !program) return; for (const k in state) put(k, state[k]); put('uSegs', state.uSeg.length); gl.drawArrays(gl.TRIANGLES, 0, 3); if (canvas.style.opacity !== '1') canvas.style.opacity = '1'; };
    const ask = () => { if (!queued) queued = requestAnimationFrame(draw); };
    if (!build()) return null;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; canvas.style.opacity = '0'; });
    canvas.addEventListener('webglcontextrestored', () => { lost = false; if (build()) ask(); });
    ask();
    return { state, set(v) { Object.assign(state, v); ask(); },
      /// The plate can be made finer or coarser while it runs: coarse while the light moves, fine once it rests.
      size(box, dpr) { const w = Math.round(box[0] * dpr), h = Math.round(box[1] * dpr); state.uSize = box; state.uDpr = dpr; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); draw(); } else ask(); } };
  };
})();
