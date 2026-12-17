// The sun follows you: the sun in the photograph sends its rays through the valley mist toward the visitor's pointer;
// where the light lands on the P spring, the water turns gold and the gold rims catch it.
// One WebGL layer over the photograph. If WebGL is missing, the photograph stays as it is.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) return;
  const img = document.getElementById('plate'), scene = document.getElementById('scene');
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', {alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false});
  if (!gl) return;

  // places in the photograph, as fractions of its width and height
  const SUN = [0.263, 0.366];            // the sun behind her shoulder
  const REST = [0.667, 0.790];           // where the light rests: the stem of the P
  const BOWL_TOP = [0.675, 0.668];       // where the sunrise first touches the P
  const IW = 3840, IH = 2160;

  const vs = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const fs = `
precision highp float;
uniform sampler2D uImg, uMask;
uniform vec2 uRes, uPos, uSun, uC;
uniform float uT, uRise, uDpr, uFade;
const vec2 IMG = vec2(${IW}.0, ${IH}.0);
const float ASP = ${IW}.0 / ${IH}.0;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(hash(vec2(i, 1.7)), hash(vec2(i + 1., 1.7)), f); }
vec3 screen(vec3 a, vec3 b){ return 1. - (1. - a) * (1. - b); }

void main(){
  // object-fit: cover, at the page's object-position
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float s = max(uRes.x / IMG.x, uRes.y / IMG.y);
  vec2 dsz = IMG * s, off = (uRes - dsz) * uPos;
  vec2 uv = (frag - off) / dsz;
  vec3 col = texture2D(uImg, uv).rgb;
  vec3 m = texture2D(uMask, uv).rgb;            // r: water of the P, g: its gold rims, b: her
  float water = m.r, rim = m.g, her = smoothstep(0.06, 0.45, m.b);

  vec2 P = uv * vec2(ASP, 1.), S = uSun * vec2(ASP, 1.), C = uC * vec2(ASP, 1.);
  float lum = dot(col, vec3(.299, .587, .114));
  float sat = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));

  // the rays: a fan from the sun toward the pointer, streaked, seen only in the bright mist
  vec2 dp = P - S, dc = C - S;
  float r = length(dp), rc = length(dc);
  float ang = acos(clamp(dot(dp / max(r, 1e-4), dc / max(rc, 1e-4)), -1., 1.));
  float fan = exp(-pow(ang / 0.105, 2.));
  float a = atan(dp.y, dp.x);
  float streak = 0.45 + 0.55 * n1(a * 140. + uT * 0.08) * n1(a * 37. - uT * 0.05 + 3.1);
  float along = smoothstep(0.03, 0.16, r) * (1. - smoothstep(rc * 1.02, rc * 1.45, r)) * (0.55 + 0.45 * (1. - r / (rc * 1.45)));
  float haze = smoothstep(0.30, 0.78, lum) * (1. - smoothstep(0.10, 0.42, sat));
  float rays = fan * streak * along * (0.30 + 0.70 * haze) * (1. - her) * uRise;
  col = screen(col, vec3(1.0, 0.80, 0.52) * rays * 0.28);

  // the pool of light where it lands, flattened like light lying on the valley floor
  vec2 e = (P - C) / vec2(0.19, 0.085);
  float pool = exp(-dot(e, e) * 1.6) * uRise * (1. - her);
  col += col * pool * vec3(0.30, 0.20, 0.07);

  // the P: water turns to gold under the light, with a slow shimmer moving down the channel
  vec2 ew = (P - C) / vec2(0.24, 0.13);
  float lit = exp(-dot(ew, ew) * 1.3) * uRise;
  vec2 px = uv * IMG;
  float ripple = 0.5 + 0.5 * sin(px.x * 0.021 + px.y * 0.055 - uT * 1.35 + 2.0 * n1(px.y * 0.02 + uT * 0.2));
  // gold that keeps the water's own light and dark, so the ripples of the photograph stay
  vec3 goldWater = vec3(1.0, 0.72, 0.34) * (0.30 + 0.95 * lum) * (0.86 + 0.26 * ripple);
  col = mix(col, goldWater, water * lit * 0.88);
  // small glints on the water, only under the light
  // each glint is a round point about 3 screen pixels across, fixed to the water
  float cs = 3.0 * uDpr / s;
  vec2 g = px / cs, cell = floor(g);
  float h = hash(cell);
  float dot0 = smoothstep(0.5, 0.12, length(fract(g) - 0.5));
  float glint = step(0.972, h) * dot0 * pow(max(0., sin(uT * (1.4 + h * 2.2) + h * 61.)), 14.);
  col = screen(col, vec3(1.0, 0.95, 0.82) * glint * water * lit * 0.75);
  // the gold rims catch it
  col = screen(col, vec3(1.0, 0.78, 0.40) * rim * lit * 0.55);

  // her: a warm edge when the light falls on her side
  float edge = clamp(m.b * (1. - m.b) * 4., 0., 1.) * (1. - smoothstep(0.50, 0.62, uv.y));   // shawl and shoulders only
  col = screen(col, vec3(1.0, 0.72, 0.45) * edge * fan * uRise * 0.35);

  // before sunrise the valley is a touch cooler; it warms as the light arrives
  col = mix(col * vec3(0.90, 0.91, 0.98), col, 0.35 + 0.65 * uRise);
  gl_FragColor = vec4(col * uFade, uFade);
}`;

  function sh(type, src) {
    const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
    return o;
  }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) { console.warn(err); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const u = {img: U('uImg'), mask: U('uMask'), res: U('uRes'), pos: U('uPos'), sun: U('uSun'), c: U('uC'), t: U('uT'), rise: U('uRise'), dpr: U('uDpr'), fade: U('uFade')};

  function tex(unit, source) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
  }
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  // pointer, in photograph fractions
  const phone = () => innerWidth / innerHeight <= 1;
  const objPos = () => phone() ? [0.74, 0.5] : [0.5, 0.4];
  let target = REST.slice(), C = BOWL_TOP.slice(), lastMove = -1e9, control = false;
  function toImage(cx, cy) {
    const r = cv.getBoundingClientRect(), W = cv.clientWidth, H = cv.clientHeight;
    const x = (cx - r.left) / r.width * W, y = (cy - r.top) / r.height * H;
    const s = Math.max(W / IW, H / IH), [px, py] = objPos();
    const ox = (W - IW * s) * px, oy = (H - IH * s) * py;
    return [(x - ox) / (IW * s), (y - oy) / (IH * s)];
  }
  addEventListener('pointermove', e => { if (!control) return; target = toImage(e.clientX, e.clientY); lastMove = performance.now(); }, {passive: true});
  document.addEventListener('pointerleave', () => { lastMove = -1e9; });

  // on the page from the first moment, so it shares the photograph's entrance
  cv.setAttribute('aria-hidden', 'true');
  scene.appendChild(cv);

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
  }

  Promise.all([
    (img.decode ? img.decode() : Promise.resolve()).then(() => load(img.currentSrc || img.src)),
    load('img/source/light-masks.webp')
  ]).then(([photo, masks]) => {
    tex(0, photo); tex(1, masks);
    gl.uniform1i(u.img, 0); gl.uniform1i(u.mask, 1);
    size(); addEventListener('resize', size);
    const t0 = performance.now();
    let prev = t0;
    function frame(now) {
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      const t = (now - t0) / 1000;
      // sunrise: the light reaches the top of the P, then settles into it
      const rise = Math.min(1, Math.max(0, (t - 0.7) / 2.4)), ease = 1 - Math.pow(1 - rise, 3);
      if (t > 3.3) control = matchMedia('(hover: hover)').matches;
      let goal;
      if (t < 3.3) goal = [BOWL_TOP[0] + (REST[0] - BOWL_TOP[0]) * ease, BOWL_TOP[1] + (REST[1] - BOWL_TOP[1]) * ease];
      else if (!control || now - lastMove > 4500) {
        // no pointer: the light wanders slowly over the P
        goal = [REST[0] + 0.045 * Math.sin(t * 0.23), REST[1] + 0.03 * Math.sin(t * 0.31 + 1.2)];
      } else goal = target;
      const k = 1 - Math.exp(-dt * (t < 3.3 ? 12 : 3.2));
      C[0] += (goal[0] - C[0]) * k; C[1] += (goal[1] - C[1]) * k;
      gl.uniform2f(u.res, cv.width, cv.height);
      gl.uniform2fv(u.pos, objPos());
      gl.uniform2fv(u.sun, SUN); gl.uniform2fv(u.c, C);
      gl.uniform1f(u.fade, Math.min(1, t / 0.8));
      gl.uniform1f(u.t, t); gl.uniform1f(u.rise, ease); gl.uniform1f(u.dpr, Math.min(devicePixelRatio || 1, 2));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }).catch(err => console.warn('sunlight off:', err));
})();
