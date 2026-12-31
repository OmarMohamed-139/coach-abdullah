/* =====================================================================
   THE DARK GYM on the home page: a walk between the racks while the
   lights come on one by one, up to the lit word on the end wall.
   Everything here is built by the code below (no model, no outside
   library) and drawn with WebGL.
   makeGym(canvas, { night, brand, pop, word }) gives { s, draw }:
     s.eye, s.look  camera place and what it looks at (metres)
     s.x, s.up      moves the picture sideways / up (-1..1)
     s.on[i]        how bright ceiling light i is (0..1), s.sign the word
   ===================================================================== */
const GYM_LIGHTS = [1.4, -2, -5.4, -8.8, -12.2, -15.6];   // where each ceiling light hangs, along the walk
async function makeGym(canvas, look) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl');
  const small = innerWidth < 900, SEG = small ? 20 : 30, lin = c => c.map(v => Math.pow(v, 2.2));
  const night = lin(look.night), brand = lin(look.brand), pop = lin(look.pop), white = [1, 1, 1];

  /* ---------- shapes ---------- */
  const chunks = []; let ch, M = [1, 0, 0, 0, 0], mat;                      // M: cos, sin, x, y, z
  const open = z => { ch = { z, p: [], n: [], c: [], m: [], i: [] }; chunks.push(ch); };
  const at = (x, y, z, turn = 0) => { M = [Math.cos(turn), Math.sin(turn), x, y, z]; };
  const paint = (c, rough, metal = 0, glow = 0) => { mat = [c.map(v => Math.round(255 * Math.sqrt(Math.min(1, v)))), [rough * 255, metal * 255, glow * 255, 0]]; };
  const pt = (x, y, z, a, b, c) => { ch.p.push(x * M[0] + z * M[1] + M[2], y + M[3], z * M[0] - x * M[1] + M[4]); ch.n.push((a * M[0] + c * M[1]) * 127, b * 127, (c * M[0] - a * M[1]) * 127, 0); ch.c.push(...mat[0], 255); ch.m.push(...mat[1]); return ch.p.length / 3 - 1; };
  const quad = (a, b, c, d) => ch.i.push(a, b, c, a, c, d);
  /* a box with cut edges, which catch the light */
  function box(cx, cy, cz, w, h, d, e = .008) {
    const H = [w / 2, h / 2, d / 2], C = [cx, cy, cz]; e = Math.min(e, ...H.map(v => v * .9));
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const u = (k + 1) % 3, v = (k + 2) % 3, q = [];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const P = [0, 0, 0], N = [0, 0, 0]; P[k] = s * H[k]; P[u] = a * (H[u] - e); P[v] = b * (H[v] - e); N[k] = s; q.push(pt(P[0] + C[0], P[1] + C[1], P[2] + C[2], ...N)); } quad(...q);
      for (const r of [-1, 1]) { const Q = [], n = [0, 0, 0]; n[k] = s * .707; n[u] = r * .707;       // the cut edge between this side and the next
        for (const [a, b] of [[0, -1], [0, 1], [1, 1], [1, -1]]) { const P = [0, 0, 0]; P[k] = s * (H[k] - (a ? e : 0)); P[u] = r * (H[u] - (a ? 0 : e)); P[v] = b * (H[v] - e); Q.push(pt(P[0] + C[0], P[1] + C[1], P[2] + C[2], ...n)); } quad(...Q); } }
  }
  /* a turned shape: outline [along, radius] spun around an axis ('x', 'y' or 'z') */
  function turn(cx, cy, cz, axis, line, seg = SEG) {
    for (let j = 0; j < line.length - 1; j++) { const [a0, r0] = line[j], [a1, r1] = line[j + 1], len = Math.hypot(a1 - a0, r1 - r0) || 1, na = (r0 - r1) / len, nr = (a1 - a0) / len; let was;
      for (let i = 0; i <= seg; i++) { const t = i / seg * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), pair = [[a0, r0], [a1, r1]].map(([a, r]) => { const P = axis === 'x' ? [a, r * c, r * s] : axis === 'y' ? [r * c, a, r * s] : [r * c, r * s, a], N = axis === 'x' ? [na, nr * c, nr * s] : axis === 'y' ? [nr * c, na, nr * s] : [nr * c, nr * s, na]; return pt(P[0] + cx, P[1] + cy, P[2] + cz, ...N); });
        if (was) quad(was[0], was[1], pair[1], pair[0]); was = pair; } }
  }
  const rod = (cx, cy, cz, axis, len, r, seg = 14) => turn(cx, cy, cz, axis, [[-len / 2, 0], [-len / 2, r * .85], [-len / 2 + r * .15, r], [len / 2 - r * .15, r], [len / 2, r * .85], [len / 2, 0]], seg);
  const steel = () => paint([.72, .75, .8], .2, 1), frame = () => paint([.022, .025, .035], .38), rubber = () => paint([.016, .017, .02], .5), pad = () => paint([.02, .022, .03], .33);

  /* one weight plate standing on a bar that runs along x */
  function plate(x, y, z, r, w, c) {
    paint(c, .42); turn(x, y, z, 'x', [[-w / 2, .03], [-w / 2, r * .3], [-w * .3, r * .36], [-w * .3, r * .74], [-w / 2, r * .8], [-w / 2, r * .96], [-w * .36, r], [w * .36, r], [w / 2, r * .96], [w / 2, r * .8], [w * .3, r * .74], [w * .3, r * .36], [w / 2, r * .3], [w / 2, .03]], small ? 30 : 48);
    steel(); turn(x, y, z, 'x', [[-w / 2 - .003, .026], [-w / 2 - .003, r * .2], [w / 2 + .003, r * .2], [w / 2 + .003, .026]], 24);
  }
  /* bar with plates, along x. set: [radius, width, colour] from the inside out */
  function barbell(y, z, set) {
    steel(); rod(0, y, z, 'x', 1.31, .0145); for (const s of [-1, 1]) { rod(s * .87, y, z, 'x', .42, .025, 18); turn(s * .665, y, z, 'x', [[-.015, .014], [-.015, .04], [.015, .04], [.015, .014]], 20);
      let x = .69; for (const [r, w, c] of set) { plate(s * (x + w / 2), y, z, r, w, c); x += w + .004; } steel(); turn(s * (x + .02), y, z, 'x', [[-.018, .025], [-.018, .043], [.018, .043], [.018, .025]], 20); }
  }
  function rack(x, z, turnBy, set, y = 1.28) {
    at(x, 0, z, turnBy); frame();
    for (const a of [-.56, .56]) { for (const b of [0, -1.15]) { box(a, 1.17, b, .075, 2.34, .075); } box(a, 2.3, -.575, .07, .075, 1.1); box(a, .05, -.45, .075, .08, 1.5); box(a, .95, -.575, .05, .05, 1.08); }
    box(0, 2.3, -1.15, 1.1, .075, .07); box(0, .32, -1.15, 1.1, .06, .06);
    paint(pop, .4); box(0, 2.3, 0, 1.06, .1, .06); steel(); rod(0, 2.18, -.02, 'x', 1.1, .017);
    for (const a of [-.56, .56]) { steel(); for (let i = 0; i < 12; i++) turn(a, .5 + i * .13, .039, 'z', [[0, .013], [.002, .013], [.002, 0]], 8); pad(); box(a, y - .055, .075, .05, .03, .1); box(a, y - .02, .125, .05, .1, .02); }
    barbell(y, .072, set);
  }
  function bench(x, z, turnBy, up = 0) {
    at(x, 0, z, turnBy); pad(); box(0, .45, .1, .3, .085, 1.25, .025); frame(); box(0, .38, .1, .07, .06, 1.1); for (const b of [-.4, .6]) { box(0, .2, b, .07, .36, .07); box(0, .035, b, .5, .06, .07); }
    paint(pop, .5); box(0, .45, -.535, .302, .02, .006, .001);
  }
  /* a dumbbell lying along z on a shelf */
  function dumbbell(x, y, z, r, w) {
    rubber(); for (const s of [-1, 1]) turn(x, y, z + s * (.075 + w / 2), 'z', [[-w / 2, .016], [-w / 2, r * .82], [-w * .34, r], [w * .34, r], [w / 2, r * .82], [w / 2, r * .56]], small ? 16 : 24);
    for (const s of [-1, 1]) { paint(pop, .45); turn(x, y, z + s * (.075 + w + .0005), 'z', s > 0 ? [[-.002, r * .56], [.001, r * .47]] : [[-.001, r * .47], [.002, r * .56]], 24); steel(); turn(x, y, z + s * (.075 + w), 'z', s > 0 ? [[0, r * .47], [.004, r * .43], [.004, 0]] : [[-.004, 0], [-.004, r * .43], [0, r * .47]], 20); }
    steel(); turn(x, y, z, 'z', [[-.08, .014], [-.04, .0165], [.04, .0165], [.08, .014]], 12);
  }
  function shelves(x, z, turnBy, len = 2.7) {
    at(x, 0, z, turnBy); frame(); for (const a of [-len / 2, len / 2]) { box(a, .62, -.1, .07, 1.24, .09); box(a, .04, .02, .08, .07, .72); }
    [[.33, .17, .088, .1], [.72, .05, .076, .085], [1.11, -.07, .062, .07]].forEach(([y, b, r, w], k) => { frame(); for (const c of [-.12, .12]) box(0, y - .01, b + c, len, .035, .06); paint(brand, .4, 0, .9); box(0, y - .012, b + .152, len, .009, .004, .001);
      const n = [11, 13, 15][k]; for (let i = 0; i < n; i++) dumbbell(-len / 2 + .13 + (len - .26) * i / (n - 1), y + r + .008, b, r * (1 - i * .012), w * (1 - i * .02)); });
  }
  function kettlebell(x, y, z, r) {
    rubber(); const L = []; for (let i = 0; i <= 12; i++) { const a = -1.25 + i / 12 * 2.6; L.push([Math.sin(a) * r, Math.cos(a) * r]); } L.unshift([L[0][0], 0]); turn(x, y + r * .95, z, 'y', L, 22);
    paint(pop, .45); turn(x, y + r * 1.95, z, 'y', [[-.01, r * .5], [.012, r * .42]], 18); steel();
    const R = r * .62, q = r * .15; let was; for (let i = 0; i <= 16; i++) { const a = -.45 + i / 16 * (Math.PI + .9), ring = []; for (let j = 0; j <= 8; j++) { const b = j / 8 * 2 * Math.PI, c = Math.cos(b), s = Math.sin(b); ring.push(pt(x + Math.cos(a) * (R + q * c), y + r * 2.05 + Math.sin(a) * (R + q * c), z + q * s, Math.cos(a) * c, Math.sin(a) * c, s)); } if (was) for (let j = 0; j < 8; j++) quad(was[j], ring[j], ring[j + 1], was[j + 1]); was = ring; }
  }
  const big = .225, black = [.02, .021, .026], bone = [.5, .53, .6];
  const heavy = [[big, .07, brand], [big, .055, pop], [big, .035, bone]], hero = [[big, .07, brand], [big, .05, bone], [big, .06, pop]], mid = [[big, .06, black], [big * .86, .045, brand]], light = [[big, .05, pop], [big * .7, .035, black]];

  /* ---------- the room: x across, z along the walk (toward minus) ---------- */
  const Q = Math.PI / 2, W = 3.7, END = -19.6;
  GYM_LIGHTS.forEach((lz, i) => {
    open(lz);
    at(0, 0, 0); paint([.012, .0135, .021], .8); for (const s of [-1, 1]) for (let k = 0; k < 7; k++) box(s * W, 1.9, lz + 1.7 - k * .486 - .24, .1, 3.8, .3, .03);
    paint([.012, .013, .02], .8); box(0, 3.95, lz, 2 * W, .1, 3.4); box(0, 3.72, lz + 1.1, 2 * W, .28, .16); frame(); box(0, 3.33, lz, 3.3, .07, .16); for (const s of [-1.3, 1.3]) box(s, 3.6, lz, .02, .5, .02, .002);
    paint(brand, .4, 0, 1); for (const s of [-1, 1]) box(s * (W - .06), .09, lz, .012, .02, 3.4, .001);
  });
  chunks.forEach((c, i) => { ch = c;                                          // what stands in each part of the room
    if (i === 0) { rack(-1.95, -.15, -Q, hero, 1.22); bench(-1.95, .1, Q); rack(2.3, .3, Q, mid); }
    if (i === 1) { rack(-2.2, -2.9, -Q, light); rack(2.3, -2.6, Q, light); bench(2.2, -2.6, Q); }
    if (i === 2) { shelves(-2.75, -5.6, Q); bench(1.9, -5.2, .5); at(0, 0, 0); [.15, .14, .13, .12, .11].forEach((r, k) => kettlebell(3, 0, -4.2 - k * .55, r)); }
    if (i === 3) { shelves(-2.75, -8.7, Q); rack(2.3, -8.7, Q, heavy); bench(2.2, -8.7, Q); }
    if (i === 4) { shelves(-2.75, -11.8, Q); rack(2.3, -12, Q, mid); }
    if (i === 5) { rack(-2.3, -15, -Q, light); rack(2.3, -15.4, Q, heavy); at(0, 0, 0); barbell(big, -17.3, heavy); [.17, .16, .15].forEach((r, k) => { kettlebell(-2.9 + k * .55, 0, -17.9, r); kettlebell(2.9 - k * .55, 0, -17.9, r); });
      paint([.02, .022, .034], .6); box(0, 1.9, END, 2 * W, 3.8, .1, .01); } });

  /* ---------- to the graphics card ---------- */
  const buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  const parts = chunks.map(c => { if (c.p.length / 3 > 65535) throw new Error('part too big'); return { z: c.z, count: c.i.length, p: buf(gl.ARRAY_BUFFER, new Float32Array(c.p)), n: buf(gl.ARRAY_BUFFER, new Int8Array(c.n)), c: buf(gl.ARRAY_BUFFER, new Uint8Array(c.c)), m: buf(gl.ARRAY_BUFFER, new Uint8Array(c.m)), i: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(c.i)) }; });
  const make = (vs, fs, names, attrs) => { const p = gl.createProgram(); for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const U = { p }; names.forEach(n => U[n] = gl.getUniformLocation(p, n)); return U; };
  const TONE = `vec3 tone(vec3 c){ c *= 1.15; c = c*(2.51*c + .03)/(c*(2.43*c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1./2.2)); }`;
  const solid = make(`attribute vec3 p; attribute vec3 n; attribute vec4 c; attribute vec4 m; uniform mat4 mvp; uniform float mir; varying vec3 P, N, C; varying vec4 S;
    void main(){ P = p; N = n; C = c.rgb*c.rgb; S = m; gl_Position = mvp*vec4(p.x, p.y*mir, p.z, 1.); }`,
  `#define NL ${small ? 2 : 3}
    precision highp float; varying vec3 P, N, C; varying vec4 S; uniform vec3 eye, night, blue, lime, LA[NL], LC[NL]; uniform float floorOn, dim, sign;
    ${TONE}
    float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
    /* a light that is a line from A to B: matte part plus the long streak it leaves on steel */
    vec3 tube(vec3 A, vec3 B, vec3 col, vec3 n, vec3 v, vec3 r, vec3 base, vec3 f0, float ro, float rad){
      vec3 ab = B - A, pa = A - P; float t = clamp(-dot(pa, ab)/dot(ab, ab), 0., 1.); vec3 d = pa + ab*t; float q = dot(d, d); vec3 l = d*inversesqrt(q); float nl = clamp(dot(n, l)*.92 + .08, 0., 1.);
      vec3 sum = base*nl*.32;
      float rab = dot(r, ab), k = clamp((dot(r, pa)*rab - dot(ab, pa))/(dot(ab, ab) - rab*rab + .0001), 0., 1.); vec3 e = pa + ab*k, c = e + r*max(0., dot(e, r)) - e; vec3 off = dot(e, r)*r - e; e += off*clamp(rad/length(off), 0., 1.);
      float eq = dot(e, e); vec3 L = e*inversesqrt(eq), h = normalize(L + v); float a = ro*ro, a2 = a*a, nh = clamp(dot(n, h), 0., 1.), D = a2/(3.1416*pow(nh*nh*(a2 - 1.) + 1., 2.)), as = clamp(a + rad*.5/sqrt(eq), 0., 1.), sn = clamp(dot(n, L), 0., 1.);
      vec3 F = f0 + (1. - f0)*pow(1. - clamp(dot(h, v), 0., 1.), 5.); sum += F*D*(a/as)*sn*.28*(1. - smoothstep(.5, .85, ro)*.9); return sum*col/(q*.55 + .35); }
    void main(){ vec3 n = normalize(N), V = eye - P; float dist = length(V); vec3 v = V/dist, base = C; float ro = max(.12, S.x), me = S.y; float a = 1.;
      if (floorOn > .5) { vec2 g = floor(P.xz*150.), t = abs(fract(P.xz + vec2(.5, 0.)) - .5); float sp = h21(g); base = vec3(.011, .012, .016) + step(.985, sp)*mix(vec3(.05), blue*.25, step(.5, h21(g + 7.)))*smoothstep(9., 2., dist); ro = .36;
        float seam = smoothstep(.496, .4995, max(t.x, t.y)); base *= 1. - .6*seam; float line = smoothstep(.028, .024, abs(abs(P.x) - 1.28)); base = mix(base, lime*.42, line*.9); a = 1. - .5*pow(1. - clamp(v.y, 0., 1.), 2.2)*(1. - line*.5) - .1; }
      if (dot(n, v) < 0. && floorOn < .5) n = -n; vec3 r = reflect(-v, n), f0 = mix(vec3(.045), base, me), df = base*(1. - me);
      vec3 col = df*(night*2.2 + .012)*(.6 + .4*n.y);
      for (int i = 0; i < NL; i++) col += tube(vec3(-1.6, 3.28, LA[i].z), vec3(1.6, 3.28, LA[i].z), LC[i]*(1. - floorOn*.4), n, v, r, df, f0, ro, .05);
      col += tube(vec3(-3.62, .1, 4.), vec3(-3.62, .1, -19.), blue*mix(1.3, .45, me), n, v, r, df, f0, ro, .03) + tube(vec3(3.62, .1, 4.), vec3(3.62, .1, -19.), blue*mix(1.3, .45, me), n, v, r, df, f0, ro, .03);
      col += tube(vec3(-1.5, 2.2, -19.3), vec3(1.5, 2.2, -19.3), lime*sign*9.*step(-19.4, P.z), n, v, r, df, f0, ro, .3);
      float fr = pow(1. - clamp(dot(n, v), 0., 1.), 4.); col += (f0 + fr*.12)*mix(night*1.4, blue*.16, smoothstep(-.2, .8, r.y))*(1.2 + me*1.2) + f0*me*vec3(.10, .115, .15)*smoothstep(-.3, .9, r.y);          /* what steel sees of the dark room */
      col *= mix(1., smoothstep(-.05, .5, P.y)*.5 + .5, step(floorOn, .5)); col += C*S.z*2.2;
      col = mix(night*.5, col, exp(-pow(dist*.06, 1.6)));
      gl_FragColor = vec4(tone(col)*dim, a); }`,
  ['mvp', 'mir', 'eye', 'night', 'blue', 'lime', 'LA', 'LC', 'floorOn', 'dim', 'sign'], ['p', 'n', 'c', 'm']);
  /* light itself: lamps, their beams, the word, dust. Added on top of the picture. */
  const glow = make(`attribute vec3 p; attribute vec2 u; uniform mat4 mvp; uniform float mir; varying vec2 T; varying float D; void main(){ T = u; gl_Position = mvp*vec4(p.x, p.y*mir, p.z, 1.); D = gl_Position.w; }`,
  `precision highp float; varying vec2 T; varying float D; uniform vec3 col; uniform float kind; uniform sampler2D tex; void main(){ float a; vec2 q = T*2. - 1.;
      if (kind < .5) { float x = max(0., abs(q.x) - .5)*2.; a = exp(-(x*x*5. + q.y*q.y*9.))*.5 + exp(-(x*x*60. + q.y*q.y*900.))*3.; a *= smoothstep(1., .8, abs(q.x))*smoothstep(1., .7, abs(q.y)); }
      else if (kind < 1.5) { float w = mix(.62, 1., T.y); a = smoothstep(w, w*.35, abs(q.x))*pow(1. - T.y, 1.7)*.16*smoothstep(.6, 2.6, D); }
      else a = texture2D(tex, T).r;
      gl_FragColor = vec4(col*a, 0.); }`, ['mvp', 'mir', 'col', 'kind', 'tex'], ['p', 'u']);
  const dust = make(`attribute vec3 p; attribute vec2 u; uniform mat4 mvp; uniform float t, px; uniform vec4 L[6]; varying float A; void main(){ vec3 q = p; q.y = mod(p.y + t*.03*u.x, 3.2); q.x += sin(t*.2 + u.y*6.)*.15; gl_Position = mvp*vec4(q, 1.); gl_PointSize = clamp(px*u.x/gl_Position.w, 1., px*.02); float s = 0.; for (int i = 0; i < 6; i++) s += L[i].w*exp(-pow(q.z - L[i].z, 2.)*1.6); A = s*smoothstep(.4, 1.6, gl_Position.w)*smoothstep(14., 5., gl_Position.w); }`,
  `precision mediump float; varying float A; uniform vec3 col; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(col*A*smoothstep(.5, .0, d)*.5, 0.); }`, ['mvp', 't', 'px', 'L', 'col'], ['p', 'u']);
  const strip = pts => buf(gl.ARRAY_BUFFER, new Float32Array(pts)), rect = (x0, y0, x1, y1, z) => [x0, y0, z, 0, 0, x1, y0, z, 1, 0, x0, y1, z, 0, 1, x1, y1, z, 1, 1];
  const lamps = GYM_LIGHTS.map(z => ({ glow: strip(rect(-3.2, 2.45, 3.2, 4.1, z + .02)), beam: strip([-2.6, 3.27, z, 0, 0, 2.6, 3.27, z, 1, 0, -2.9, .02, z, 0, 1, 2.9, .02, z, 1, 1]) }));
  const ground = strip([-W, 0, 5, 0, 0, W, 0, 5, 1, 0, -W, 0, END, 0, 1, W, 0, END, 1, 1]);
  const DN = small ? 160 : 360, motes = strip(Array.from({ length: DN }, () => [(Math.random() - .5) * 5, Math.random() * 3.2, 3 - Math.random() * 20, .5 + Math.random(), Math.random()]).flat());
  /* the lit word on the end wall */
  await Promise.race([Promise.all(['Montserrat', 'Alexandria'].map(f => document.fonts.load(`800 200px ${f}`, look.word))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  const tv = document.createElement('canvas'), tx = tv.getContext('2d'); tv.width = 1024; tv.height = 512; tx.fillStyle = '#000'; tx.fillRect(0, 0, 1024, 512); tx.textAlign = 'center'; tx.textBaseline = 'middle';
  let size = 260; do tx.font = `800 ${size -= 10}px Montserrat, Alexandria, sans-serif`; while (tx.measureText(look.word).width > 720);
  tx.save(); tx.translate(512, 256); tx.scale(2, 1); const halo = tx.createRadialGradient(0, 0, 0, 0, 0, 250); [[0, .3], [.3, .17], [.6, .06], [1, 0]].forEach(([k, a]) => halo.addColorStop(k, `rgba(255,255,255,${a})`)); tx.fillStyle = halo; tx.fillRect(-256, -256, 512, 512); tx.restore();
  tx.fillStyle = tx.shadowColor = '#fff'; tx.shadowBlur = 34; tx.fillText(look.word, 512, 262); tx.shadowBlur = 0; tx.fillText(look.word, 512, 262);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  const flip = look.flip ? -1 : 1, sw = 2.75, word = strip(flip > 0 ? rect(-sw, 3.65, sw, .9, END + .09) : [-sw, 3.65, END + .09, 1, 0, sw, 3.65, END + .09, 0, 0, -sw, .9, END + .09, 1, 1, sw, .9, END + .09, 0, 1]);

  const s = { eye: [0, 1.4, 3], look: [0, 1.2, 0], x: 0, up: 0, zoom: 1.7, on: GYM_LIGHTS.map(() => 0), sign: 0 }; let scale = 1;
  /* camera: where a point of the room lands on the screen */
  function camera(w, h) {
    const n = (a) => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const f = n(s.look.map((v, i) => v - s.eye[i])), r = n(x(f, [0, 1, 0])), u = x(r, f), fx = s.zoom * h / w * flip, fy = s.zoom, near = .12, far = 40, A = (far + near) / (far - near), B = -2 * far * near / (far - near), m = [];
    for (let c = 0; c < 3; c++) m.push(r[c] * fx + f[c] * s.x, u[c] * fy + f[c] * s.up, f[c] * A, f[c]);
    m.push(-dot(r, s.eye) * fx - dot(f, s.eye) * s.x, -dot(u, s.eye) * fy - dot(f, s.eye) * s.up, -dot(f, s.eye) * A + B, -dot(f, s.eye)); return new Float32Array(m);
  }
  const bind = (b, list, stride) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); list.forEach(([i, n, off]) => gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, off)); }, flat = b => bind(b, [[0, 3, 0], [1, 2, 12]], 20);
  const use = n => { for (let i = 0; i < 4; i++) i < n ? gl.enableVertexAttribArray(i) : gl.disableVertexAttribArray(i); };
  function room(mvp, mir) {
    const U = solid; gl.uniform1f(U.mir, mir); gl.uniform1f(U.dim, mir < 0 ? .62 : 1); gl.uniform3f(U.eye, s.eye[0], s.eye[1] * mir, s.eye[2]); gl.uniform1f(U.floorOn, 0);
    for (const c of parts) { if (c.z - 2.2 > s.eye[2] || (mir < 0 && s.eye[2] - c.z > (small ? 5 : 10))) continue; near3(c.z);
      gl.bindBuffer(gl.ARRAY_BUFFER, c.p); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, c.n); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 4, 0); gl.bindBuffer(gl.ARRAY_BUFFER, c.c); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 4, 0); gl.bindBuffer(gl.ARRAY_BUFFER, c.m); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 4, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, c.i); gl.drawElements(gl.TRIANGLES, c.count, gl.UNSIGNED_SHORT, 0); }
  }
  /* each part of the room is lit by the three lamps nearest to it */
  function near3(z) { let k = GYM_LIGHTS.map((v, i) => i).sort((a, b) => Math.abs(GYM_LIGHTS[a] - z) - Math.abs(GYM_LIGHTS[b] - z)).slice(0, small ? 2 : 3);
    gl.uniform3fv(solid.LA, k.flatMap(i => [0, 0, GYM_LIGHTS[i]])); gl.uniform3fv(solid.LC, k.flatMap(i => [8.2, 8.7, 10].map(v => v * s.on[i]))); }
  function lights(mvp, mir, k) {
    gl.useProgram(glow.p); use(2); gl.uniformMatrix4fv(glow.mvp, false, mvp); gl.uniform1f(glow.mir, mir);
    const cool = [.72, .82, 1]; lamps.forEach((l, i) => { const v = s.on[i] * k; if (v < .01 || GYM_LIGHTS[i] > s.eye[2]) return; const far = 1 / (1 + Math.max(0, s.eye[2] - GYM_LIGHTS[i]) * .05); gl.uniform3fv(glow.col, cool.map(c => c * v * far)); gl.uniform1f(glow.kind, 0); flat(l.glow); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (mir > 0) { gl.uniform1f(glow.kind, 1); flat(l.beam); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } });
    if (s.sign > .01) { gl.uniform1f(glow.kind, 2); gl.uniform3fv(glow.col, look.pop.map(c => (c * .92 + .05) * s.sign * k)); flat(word); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  }
  return {
    s, draw(time = 0) {
      const k = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.5) * scale, w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k); if (!w || !h || gl.isContextLost()) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, w, h);
      const mvp = camera(w, h), bg = night.map(v => Math.pow(v * .5, 1 / 2.2)); gl.clearColor(...look.night.map((v, i) => Math.min(v, bg[i] + .01)), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      const U = solid; gl.useProgram(U.p); use(4); gl.uniformMatrix4fv(U.mvp, false, mvp); gl.uniform3fv(U.night, night); gl.uniform3fv(U.blue, brand); gl.uniform3fv(U.lime, pop); gl.uniform1f(U.sign, s.sign);
      room(mvp, -1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); lights(mvp, -1, .8); gl.depthMask(true);
      /* the floor, half see-through, so the room below it reads as a reflection */
      gl.useProgram(U.p); gl.uniform1f(U.mir, 1); gl.uniform1f(U.dim, 1); gl.uniform3fv(U.eye, s.eye); gl.uniform1f(U.floorOn, 1); near3(s.eye[2] - 3.5); use(1); gl.vertexAttrib4f(1, 0, 1, 0, 0); gl.vertexAttrib4f(2, 0, 0, 0, 1); gl.vertexAttrib4f(3, .4, 0, 0, 0);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); bind(ground, [[0, 3, 0]], 20); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
      use(4); room(mvp, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); lights(mvp, 1, 1);
      gl.useProgram(dust.p); use(2); gl.uniformMatrix4fv(dust.mvp, false, mvp); gl.uniform1f(dust.t, time / 1000); gl.uniform1f(dust.px, h * .011); gl.uniform4fv(dust.L, GYM_LIGHTS.flatMap((z, i) => [0, 0, z, s.on[i]])); gl.uniform3f(dust.col, .7, .8, 1); flat(motes); gl.drawArrays(gl.POINTS, 0, DN); gl.depthMask(true);
    },
    /* slow phones: fewer dots per frame instead of a jerky walk. true: still too slow at the lowest quality */
    ease(ms) { if (ms > 26 && scale > .5) scale *= .85; return ms > 40 && scale <= .5; }
  };
}
