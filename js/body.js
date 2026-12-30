/* =====================================================================
   THE 3D BODY: bones and muscles, drawn with WebGL, no outside library.
   Used by the home page (moves with the scroll) and the exercise library
   (touch a muscle to open its exercises).
   Shape: "BodyParts3D, (c) The Database Center for Life Science licensed
   under CC Attribution-Share Alike 2.1 Japan", simplified for the web.
   assets/body.bin holds, for each part: points (3 x int16), then triangles.
   ===================================================================== */
const PARTS = [['bone', 29288, 173196], ['chest', 1629, 9576], ['shoulders', 1813, 10791], ['traps', 1337, 7779], ['lats', 2064, 12579], ['lower', 1541, 8979], ['biceps', 1311, 7764], ['triceps', 1312, 7773], ['forearms', 2647, 15513], ['abs', 1209, 7194], ['obliques', 1529, 8994], ['glutes', 1504, 8976], ['quads', 2317, 13770], ['hams', 1924, 11373], ['adductors', 1321, 7764], ['calves', 1745, 10179], ['rest', 4418, 25341]];
const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

/* s (the state) can be changed at any time, then call draw():
   yaw: turn, y: height looked at (-1 feet .. 1 head), dist: distance, x: shift sideways (-1..1),
   scan: muscles are drawn from the head down to this height, glow: { chest: 1 } lights a muscle */
async function makeBody(canvas, look) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) throw new Error('no webgl');
  const buf = await (await fetch('assets/body.bin')).arrayBuffer();
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec3 p; attribute vec3 n; uniform vec4 cam; uniform vec2 rot; uniform vec2 view; varying vec3 N; varying float H;
    void main(){ vec3 q = p * 1.024; vec3 r = vec3(q.x*rot.x + q.z*rot.y, q.y - cam.y, q.z*rot.x - q.x*rot.y); N = vec3(n.x*rot.x + n.z*rot.y, n.y, n.z*rot.x - n.x*rot.y); H = q.y;
      float z = cam.z - r.z; gl_Position = vec4(r.x*view.x + cam.x*z, r.y*view.y + cam.w*z, z*1.25 - 2.25, z); }`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float; varying vec3 N; varying float H; uniform vec3 col, pop, rim; uniform float glow, scan, pick, rimk;
    void main(){ if (H < scan) discard; if (pick > 0.) { gl_FragColor = vec4(pick, 0., 0., 1.); return; }
      vec3 n = normalize(N); float l = dot(n, normalize(vec3(-.45, .55, .75)))*.5 + .5, f = pow(1. - abs(n.z), 2.6);
      vec3 c = mix(col, pop, glow)*mix(.3, 1.06, l*l) + rim*f*rimk*(1. - glow*.6) + pop*f*glow*.35;
      c = mix(c, pop, (1. - smoothstep(0., .035, H - scan))*step(-1.2, scan)); gl_FragColor = vec4(c, 1.); }`));
  gl.linkProgram(pr); gl.useProgram(pr);
  const U = {}; for (const k of ['cam', 'rot', 'view', 'col', 'pop', 'rim', 'glow', 'scan', 'pick', 'rimk']) U[k] = gl.getUniformLocation(pr, k);
  const aP = gl.getAttribLocation(pr, 'p'), aN = gl.getAttribLocation(pr, 'n'); gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aN); gl.enable(gl.DEPTH_TEST);
  const pad = n => n + (-n & 3); let at = 0;
  const parts = PARTS.map(([name, nv, ni]) => {
    const P = new Int16Array(buf, at, nv * 3); at += pad(nv * 6); const I = new Uint16Array(buf, at, ni); at += pad(ni * 2);
    const sum = new Float32Array(nv * 3);                                 // soft shading: each point gets the average direction of its triangles
    for (let i = 0; i < ni; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2],
      x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { sum[k] += x; sum[k + 1] += y; sum[k + 2] += z; } }
    const Nn = new Int8Array(nv * 4); for (let i = 0; i < nv; i++) { const x = sum[i * 3], y = sum[i * 3 + 1], z = sum[i * 3 + 2], d = 127 / (Math.hypot(x, y, z) || 1); Nn[i * 4] = x * d; Nn[i * 4 + 1] = y * d; Nn[i * 4 + 2] = z * d; }
    const mk = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
    return { name, ni, p: mk(gl.ARRAY_BUFFER, P), n: mk(gl.ARRAY_BUFFER, Nn), i: mk(gl.ELEMENT_ARRAY_BUFFER, I) };
  });
  const s = { yaw: 0, y: 0, dist: 4, x: 0, up: 0, scan: -2, glow: {} };
  const paint = pick => {
    const w = canvas.width, h = canvas.height, f = 3.2; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(U.cam, s.x, s.y, s.dist, s.up); gl.uniform2f(U.rot, Math.cos(s.yaw), Math.sin(s.yaw)); gl.uniform2f(U.view, f * h / w, f);
    gl.uniform3fv(U.pop, look.pop); gl.uniform3fv(U.rim, look.rim);
    parts.forEach((b, i) => {
      const bone = b.name === 'bone'; if (!bone && s.scan > 1.05) return;
      gl.uniform1f(U.pick, pick ? (i + 1) / 255 : 0); gl.uniform1f(U.scan, bone ? -2 : s.scan); gl.uniform1f(U.glow, s.glow[b.name] || 0); gl.uniform1f(U.rimk, bone ? look.boneRim : look.muscleRim); gl.uniform3fv(U.col, bone ? look.bone : look.muscle);
      gl.bindBuffer(gl.ARRAY_BUFFER, b.p); gl.vertexAttribPointer(aP, 3, gl.SHORT, true, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b.n); gl.vertexAttribPointer(aN, 3, gl.BYTE, true, 4, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.drawElements(gl.TRIANGLES, b.ni, gl.UNSIGNED_SHORT, 0);
    });
  };
  return {
    s, draw() {
      const k = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 2 : 1.75), w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k); if (!w || !h || gl.isContextLost()) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } paint(false);
    },
    /* which muscle is under this point of the screen, or a finger's width around it? */
    at(cx, cy, ok) {
      const r = canvas.getBoundingClientRect(), k = canvas.width / r.width, n = Math.round(16 * k), size = 2 * n + 1, px = new Uint8Array(size * size * 4); paint(true);
      gl.readPixels(Math.round((cx - r.left) * k) - n, Math.round((r.bottom - cy) * k) - n, size, size, gl.RGBA, gl.UNSIGNED_BYTE, px); paint(false);
      let best = '', d = Infinity;
      for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) { const i = (y * size + x) * 4, v = px[i]; if (px[i - 4] !== v || px[i + 4] !== v || px[i - size * 4] !== v || px[i + size * 4] !== v) continue;   // edges are blended
        const e = (x - n) ** 2 + (y - n) ** 2, name = px[i + 3] === 255 && parts[v - 1]?.name; if (e < d && name && ok(name)) { d = e; best = name; } }
      return best;
    }
  };
}
