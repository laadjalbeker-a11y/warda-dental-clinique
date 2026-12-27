/* Warda Dental Clinique : la dent qui devient la fleur du logo.
   WebGL sans bibliothèque. La forme est calculée à partir du contour exact d'un pétale
   du logo (CHAMP : distance au contour, 64 × 64), pour que les quatre dents retombent
   exactement sur le logo officiel à la fin de la scène. */
(function () {
  'use strict';
  var scene = document.querySelector('[data-scene="fleur"]');
  if (!scene || !window.Immersif) return;
  var canvas = scene.querySelector('.fleur__dent'), place = scene.querySelector('.fleur__place'), voile = scene.querySelector('.fleur__voile');
  var logo = scene.querySelector('.fleur__logo'), entre = Immersif.entre;
  var gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) { scene.classList.add('sans-3d'); return; }

  /* ---------- forme ---------- */
  var CHAMP = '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b21samppaWlpampsbW9wc3Nwb21samppaWlpampsbW9xdHd6fX9/f39/f39/f39/f39/f39/f39/f39/f357eXZ1c3JxcXFxcXFyc3R2eHp6eHZ0c3JxcXFxcXFyc3V2eXt+f39/f39/f39/f39/f39/f39/f39/f39/f39/f39+fHt5eXh4eHh5eXt8fX9/f399fHt5eXh4eHh5eXt8fn9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/fw==';
  var brut = atob(CHAMP), T = 64, champ = new Float32Array(T * T);
  for (var i = 0; i < champ.length; i++) { var o = brut.charCodeAt(i); champ[i] = (o > 127 ? o - 256 : o) / 127 * 0.4; }
  // Adoucir le champ : sans cela, ses arêtes internes laissent des bosses sur l'émail.
  for (var tour = 0; tour < 3; tour++) [1, T].forEach(function (d) {
    var c = champ.slice();
    for (var i = 2 * T; i < champ.length - 2 * T; i++) champ[i] = (c[i - 2 * d] + 4 * c[i - d] + 6 * c[i] + 4 * c[i + d] + c[i + 2 * d]) / 16;
  });
  function contour(x, y) {
    var a = Math.min(T - 1.001, Math.max(0, (x + 0.75) / 1.5 * (T - 1))), b = Math.min(T - 1.001, Math.max(0, (y - 0.1) / 1.5 * (T - 1)));
    var j = a | 0, k = b | 0, u = a - j, v = b - k, n = k * T + j;
    return (champ[n] * (1 - u) + champ[n + 1] * u) * (1 - v) + (champ[n + T] * (1 - u) + champ[n + T + 1] * u) * v;
  }
  function pas(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function volume(x, y, z) {
    var sillon = 0.085 * Math.exp(-(z * z) / 0.014) * pas(0.78, 1, y);   // creux entre les cuspides
    var q = Math.max(0, 1 + contour(x, y + sillon) / 0.2);
    var h = 0.13 + 0.2 * pas(0.42, 0.78, y);                             // racines fines, couronne pleine
    return Math.pow(q, 2.3) + Math.pow(Math.abs(z) / h, 2.3) - 1;
  }
  /* Une molaire : couronne à quatre cuspides, sillons, deux racines légèrement courbes. */
  function unir(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
  function creuser(a, b, k) { return -unir(-a, b, k); }
  function boule(x, y, z, r) { return Math.sqrt(x * x + y * y + z * z) - r; }
  function trait(a, m, b, c) { a = Math.max(0, Math.abs(a) - m); return Math.sqrt(a * a + b * b + c * c); }
  function molaire(x, y, z) {
    var e = 0.8 + 0.2 * pas(0.56, 0.78, y) - 0.1 * pas(0.84, 1.08, y), ar = 0.2;
    var qx = Math.abs(x) - (0.385 * e - ar), qy = Math.abs(y - 0.79) - (0.235 - ar), qz = Math.abs(z) - (0.35 * e - ar);
    var c = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - ar;
    c = unir(c, boule(x - 0.165, y - 0.965, z - 0.13, 0.125), 0.09); c = unir(c, boule(x + 0.16, y - 0.955, z - 0.135, 0.128), 0.09);
    c = unir(c, boule(x - 0.16, y - 0.975, z + 0.13, 0.122), 0.09); c = unir(c, boule(x + 0.17, y - 0.965, z + 0.125, 0.124), 0.09);
    c = creuser(c, boule(x, (y - 1.13) * 1.1, z, 0.155), 0.09);
    c = creuser(c, trait(x, 0.2, y - 1.03, z + 0.012 * Math.sin(x * 22)) - 0.03, 0.05);
    c = creuser(c, trait(z, 0.26, y - 1.03, x - 0.012) - 0.028, 0.05);
    c = creuser(c, trait(y - 1.02, 0.2, Math.abs(z) - 0.385, x - 0.012) - 0.018, 0.09);
    for (var k = -1; k < 2; k += 2) {
      var t = Math.min(1, Math.max(0, (0.64 - y) / 0.6)), cx = k * (0.165 + 0.065 * Math.sin(t * 2.5)) + 0.035 * t;
      c = unir(c, Math.hypot(x - cx, z * (0.68 + 0.2 * t), Math.max(0.09 - y, 0, y - 0.64)) - (0.128 - 0.082 * t), 0.09);
    }
    return c;
  }
  /* Chaque point de la molaire reçoit sa place sur la forme du logo : c'est ce qui permet la métamorphose. */
  function versLogo(m) {
    var n = m.pos.length, P = new Array(n), Q = new Array(n), O = new Array(n / 3), e = 0.004;
    for (var i = 0; i < n; i += 3) {
      var x = m.pos[i], y = m.pos[i + 1], z = m.pos[i + 2];
      O[i / 3] = Math.min(1, Math.max(0, 0.3 + 0.7 * molaire(x + m.nor[i] * 0.09, y + m.nor[i + 1] * 0.09, z + m.nor[i + 2] * 0.09) / 0.09));
      x *= 1.12; z *= 0.7; y = y < 0.6 ? 0.33 + (y - 0.04) * 0.58 : 0.655 + (y - 0.6) * 0.86;
      var gx, gy, gz, l;
      for (var k = 0; k < 9; k++) {
        var f = volume(x, y, z); gx = (volume(x + e, y, z) - f) / e; gy = (volume(x, y + e, z) - f) / e; gz = (volume(x, y, z + e) - f) / e;
        l = gx * gx + gy * gy + gz * gz || 1; var p = f / l, q = Math.abs(p) * Math.sqrt(l); if (q > 0.05) p *= 0.05 / q;
        x -= gx * p; y -= gy * p; z -= gz * p;
      }
      l = Math.sqrt(l); P[i] = x; P[i + 1] = y; P[i + 2] = z; Q[i] = gx / l; Q[i + 1] = gy / l; Q[i + 2] = gz / l;
    }
    m.pos2 = P; m.nor2 = Q; m.ombre = O; return m;
  }
  /* « Surface nets » : une surface lisse à partir du volume. */
  function mailler(f, min, max, n) {
    var X = n[0], Y = n[1], Z = n[2], d = [0, 1, 2].map(function (k) { return (max[k] - min[k]) / (n[k] - 1); });
    var F = new Float32Array(X * Y * Z), id = new Int32Array(X * Y * Z).fill(-1), pos = [], nor = [], ind = [];
    var x, y, z, c = 0;
    for (z = 0; z < Z; z++) for (y = 0; y < Y; y++) for (x = 0; x < X; x++) F[c++] = f(min[0] + x * d[0], min[1] + y * d[1], min[2] + z * d[2]);
    var dy = X, dz = X * Y, coins = [0, 1, dy, dy + 1, dz, dz + 1, dz + dy, dz + dy + 1];
    var aretes = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], e = 0.006;
    for (z = 0; z < Z - 1; z++) for (y = 0; y < Y - 1; y++) for (x = 0; x < X - 1; x++) {
      var g = z * dz + y * dy + x, s = 0, k;
      for (k = 0; k < 8; k++) if (F[g + coins[k]] < 0) s |= 1 << k;
      if (s === 0 || s === 255) continue;
      var a = 0, b = 0, cc = 0, m = 0;
      for (k = 0; k < 12; k++) {
        var p = aretes[k][0], q = aretes[k][1];
        if ((s >> p & 1) === (s >> q & 1)) continue;
        var u = F[g + coins[p]], t = u / (u - F[g + coins[q]]);
        a += (p & 1) + t * ((q & 1) - (p & 1)); b += (p >> 1 & 1) + t * ((q >> 1 & 1) - (p >> 1 & 1)); cc += (p >> 2) + t * ((q >> 2) - (p >> 2)); m++;
      }
      var vx = min[0] + (x + a / m) * d[0], vy = min[1] + (y + b / m) * d[1], vz = min[2] + (z + cc / m) * d[2];
      var nx = f(vx + e, vy, vz) - f(vx - e, vy, vz), ny = f(vx, vy + e, vz) - f(vx, vy - e, vz), nz = f(vx, vy, vz + e) - f(vx, vy, vz - e);
      var l = Math.hypot(nx, ny, nz) || 1;
      id[g] = pos.length / 3; pos.push(vx, vy, vz); nor.push(nx / l, ny / l, nz / l);
    }
    function face(i0, i1, i2, i3, inv) { if (i0 < 0 || i1 < 0 || i2 < 0 || i3 < 0) return; inv ? ind.push(i0, i2, i1, i0, i3, i2) : ind.push(i0, i1, i2, i0, i2, i3); }
    for (z = 1; z < Z - 1; z++) for (y = 1; y < Y - 1; y++) for (x = 1; x < X - 1; x++) {
      var h = z * dz + y * dy + x, dedans = F[h] < 0;
      if (dedans !== (F[h + 1] < 0)) face(id[h], id[h - dy], id[h - dy - dz], id[h - dz], dedans);
      if (dedans !== (F[h + dy] < 0)) face(id[h], id[h - dz], id[h - dz - 1], id[h - 1], dedans);
      if (dedans !== (F[h + dz] < 0)) face(id[h], id[h - 1], id[h - 1 - dy], id[h - dy], dedans);
    }
    return { pos: pos, nor: nor, ind: ind };
  }
  /* Implant : pilier lisse en haut, corps conique fileté en dessous. */
  function visser() {
    var A = 40, H = 190, pos = [], nor = [], ind = [], haut = 0.76, bas = 0.06;
    function r(t, a) {
      var y = haut + (bas - haut) * t;
      if (y > 0.54) return 0.085 + 0.03 * pas(0.54, 0.6, y);
      var k = (0.54 - y) / (0.54 - bas), ph = ((0.54 - y) / 0.043 - a / 6.2832) % 1; if (ph < 0) ph += 1;
      var filet = Math.pow(Math.abs(ph * 2 - 1), 1.6);
      return (0.118 - 0.042 * k) * (1 - pas(0.93, 1, k) * 0.75) - 0.026 * (1 - filet) * pas(0, 0.06, k);
    }
    for (var i = 0; i <= H; i++) for (var j = 0; j <= A; j++) {
      var t = i / H, a = j / A * 6.2832, R = r(t, a), y = haut + (bas - haut) * t;
      var dr = (r(Math.min(1, t + 0.003), a) - r(Math.max(0, t - 0.003), a)) / (0.006 * (bas - haut));
      var l = Math.hypot(1, dr);
      pos.push(Math.cos(a) * R, y, Math.sin(a) * R); nor.push(Math.cos(a) / l, -dr / l, Math.sin(a) / l);
      if (i < H && j < A) { var n = i * (A + 1) + j; ind.push(n, n + 1, n + A + 1, n + 1, n + A + 2, n + A + 1); }
    }
    return { pos: pos, nor: nor, ind: ind };
  }

  /* ---------- WebGL ---------- */
  function shader(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER,
    'attribute vec3 pos, nor, pos2, nor2; attribute float ombre; uniform mat4 M; uniform vec2 ecran; uniform float retrait, gonfle, plat, mue; varying vec3 n, o; varying vec3 l; varying float ao;' +
    'void main(){ l = pos; ao = mix(ombre, 1., mue*.6); vec3 N = normalize(mix(nor, nor2, mue)); vec3 p = mix(pos, pos2, mue) + N*(gonfle - retrait*smoothstep(.58,.68,pos.y)); p.z *= 1.-plat;' +
    ' vec4 w = M*vec4(p,1.); n = mat3(M[0].xyz,M[1].xyz,M[2].xyz)*N; o = vec3(0.,0.,3.732)-w.xyz;' +
    ' float d = 3.732 - w.z; gl_Position = vec4(w.x*3.732/ecran.x, w.y*3.732, (d-2.)/3.*d*2.-d, d); }'));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER,
    'precision highp float; varying vec3 n, o, l; varying float ao; uniform float bas, uni, alpha, metal, blanc, verre, bleu;' +
    'const vec3 COBALT = vec3(0.0084,0.0461,0.5860);' +
    'float boite(vec3 r, vec3 c, vec3 u, vec3 v, float a, float b){ float k = dot(r,c); if(k<=0.) return 0.; vec3 q = r/k-c;' +
    ' return smoothstep(a,a*.72,abs(dot(q,u)))*smoothstep(b,b*.72,abs(dot(q,v))); }' +
    // Studio photo sur fond clair : panneaux sombres sur les côtés, pour que le blanc se détache de l'ivoire.
    'vec3 studio(vec3 r){ vec3 c = mix(vec3(.46,.43,.40), vec3(.92,.93,.95), smoothstep(-.6,.8,r.y));' +
    ' c *= 1.-.72*smoothstep(.45,.95,abs(r.x))*smoothstep(1.,.2,abs(r.y));' +
    ' vec3 k = normalize(vec3(-.55,.75,.75)), u = normalize(cross(vec3(0.,1.,0.),k)), v = cross(k,u);' +
    ' c += vec3(1.,.98,.95)*2.8*boite(r,k,u,v,.4,.28);' +
    ' k = normalize(vec3(.9,.15,.5)); u = normalize(cross(vec3(0.,1.,0.),k)); v = cross(k,u);' +
    ' return c + vec3(.9,.94,1.)*1.3*boite(r,k,u,v,.1,.7); }' +
    'void main(){ float marge = .60 + .03*cos(l.x*8.);' +
    ' if (bas > 0. && l.y < mix(-.05, marge, bas)) discard;' +
    ' vec3 N = normalize(n), V = normalize(o); if (dot(N,V) < 0.) N = -N;' +
    ' float fr = 1.-max(dot(N,V),0.), f = pow(fr, 4.); vec3 R = reflect(-V,N), S = studio(R);' +
    ' if (verre > .5) { float b = pow(fr,1.5); float a = (.12+.6*b)*alpha; vec3 c = mix(vec3(.72,.83,1.), vec3(.22,.38,.82), b) + S*.12;' +
    '  gl_FragColor = vec4(min(c,1.)*a, a); return; }' +
    ' vec3 L = normalize(vec3(-.5,.8,.7)); float d = max((dot(N,L)+.6)/1.6,0.); float cour = smoothstep(marge-.03, marge+.03, l.y);' +
    ' vec3 email = mix(vec3(.95,.90,.79), vec3(.985,.97,.93), smoothstep(.58,.80,l.y)); email = mix(email, vec3(.92,.95,.985), .5*smoothstep(.98,1.08,l.y));' +
    ' vec3 base = mix(mix(vec3(.93,.84,.66), email, cour), vec3(.985,.985,.985), blanc); base = mix(base, COBALT*1.15, bleu);' +
    ' vec3 c = base*(vec3(1.02,1.,.97)*d*.80 + vec3(.86,.88,.93)*(.38+.07*N.y));' +
    ' c *= mix(vec3(.52,.42,.33), vec3(1.), mix(ao, 1., bleu*.5)); c *= 1.-.30*pow(fr,2.6)*(1.-bleu);' +
    ' c += S*mix(.05,.42,f)*mix(ao,1.,.3);' +
    ' vec3 m = vec3(.60,.62,.66)*S*.85 + vec3(.60,.62,.66)*d*.22; c = mix(c,m,metal);' +
    ' c = pow(c/(1.+c*.12), vec3(.4545)); c = mix(c, pow(COBALT, vec3(.4545)), uni); gl_FragColor = vec4(c*alpha, alpha); }'));
  gl.linkProgram(prog); gl.useProgram(prog);
  var U = {};
  ['M', 'ecran', 'retrait', 'gonfle', 'plat', 'bas', 'uni', 'alpha', 'metal', 'blanc', 'verre', 'bleu', 'mue'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
  var ATTR = [['pos', 3, 0], ['nor', 3, 12], ['pos2', 3, 24], ['nor2', 3, 36], ['ombre', 1, 48]].map(function (a) { return [gl.getAttribLocation(prog, a[0]), a[1], a[2]]; });
  function tampon(m) {
    var a = gl.createBuffer(), b = gl.createBuffer(), n = m.pos.length / 3, d = new Float32Array(n * 13), S = [m.pos, m.nor, m.pos2 || m.pos, m.nor2 || m.nor];
    for (var i = 0; i < n; i++) { for (var k = 0; k < 12; k++) d[i * 13 + k] = S[k / 3 | 0][i * 3 + k % 3]; d[i * 13 + 12] = m.ombre ? m.ombre[i] : 1; }
    gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.ind), gl.STATIC_DRAW);
    return { a: a, b: b, n: m.ind.length };
  }
  var petit = innerWidth < 768;
  var dent = tampon(versLogo(mailler(molaire, [-0.47, -0.02, -0.42], [0.47, 1.16, 0.42], petit ? [40, 50, 36] : [66, 82, 58])));
  var petale = tampon(mailler(volume, [-0.5, 0.24, -0.4], [0.5, 1.16, 0.4], petit ? [40, 38, 30] : [58, 54, 44]));
  var vis = null; // calculée au premier affichage de l'implant
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function dessiner(forme, M, r) {
    gl.bindBuffer(gl.ARRAY_BUFFER, forme.a); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, forme.b);
    ATTR.forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 52, a[2]); });
    gl.uniformMatrix4fv(U.M, false, M);
    ['retrait', 'gonfle', 'plat', 'bas', 'uni', 'metal', 'blanc', 'verre', 'bleu', 'mue'].forEach(function (k) { gl.uniform1f(U[k], r[k] || 0); });
    gl.uniform1f(U.alpha, r.alpha == null ? 1 : r.alpha);
    gl.depthMask(!r.verre);
    gl.drawElements(gl.TRIANGLES, forme.n, gl.UNSIGNED_SHORT, 0);
    gl.depthMask(true);
  }
  /* position · rotation z · échelle · rotation x · rotation y · translation y */
  function matrice(x, y, s, rz, rx, ry, ty) {
    var cz = Math.cos(rz), sz = Math.sin(rz), cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
    var a = [cy, sx * sy, -cx * sy], b = [0, cx, sx], c = [sy, -sx * cy, cx * cy];
    function t(v) { return [s * (cz * v[0] - sz * v[1]), s * (sz * v[0] + cz * v[1]), s * v[2]]; }
    a = t(a); b = t(b); c = t(c);
    return new Float32Array([a[0], a[1], a[2], 0, b[0], b[1], b[2], 0, c[0], c[1], c[2], 0, x + b[0] * ty, y + b[1] * ty, b[2] * ty, 1]);
  }

  /* ---------- mise en page : la 3D suit les cadres de la page (marche aussi en arabe) ---------- */
  var G = { l: 1, u: 1 };
  function mesurer() {
    var c = canvas.getBoundingClientRect(), p = place.getBoundingClientRect(), g = logo.getBoundingClientRect();
    if (!c.height) return;
    var dpr = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 1.75), W = Math.round(c.width * dpr), H = Math.round(c.height * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
    var u = c.height / 2;
    G = {
      l: c.width / c.height, u: u,
      px: (p.left + p.width / 2 - c.left - c.width / 2) / u, py: (c.top + u - p.top - p.height / 2) / u, ph: Math.min(p.height, p.width * 1.25) / u,
      // centre et demi-côté du symbole dans le fichier officiel 753 × 202
      gx: (g.left + g.width * 86.5 / 753 - c.left - c.width / 2) / u, gy: (c.top + u - g.top - g.height * 87.5 / 202) / u, gs: g.width * 87 / 753 / u
    };
    reveiller();
  }

  /* ---------- état ---------- */
  var p = 0, visible = true, temps = 0, avant = 0, tourne = false;
  var poids = { implantologie: 0, zircone: 0, odf: 0 }, souris = { x: 0, y: 0, vx: 0, vy: 0 };
  function mel(a, b, t) { return a + (b - a) * t; }

  function image(t) {
    var dt = Math.min(0.05, (t - avant) / 1000) || 0.016; avant = t;
    var fixe = Immersif.reduit(), k = fixe ? 1 : 1 - Math.exp(-dt * 6), encore = false;
    if (!fixe) temps += dt;
    Object.keys(poids).forEach(function (n) {
      var but = Immersif.etat.soin === n ? 1 : 0;
      poids[n] += (but - poids[n]) * k; if (Math.abs(but - poids[n]) < 0.002) poids[n] = but; else encore = true;
    });
    souris.vx += (souris.x - souris.vx) * k * 0.6; souris.vy += (souris.y - souris.vy) * k * 0.6;

    var centre = entre(p, 0.08, 0.24), eclot = entre(p, 0.36, 0.58), mue = entre(p, 0.28, 0.5), bleu = entre(p, 0.42, 0.6), plat = entre(p, 0.62, 0.72), pose = entre(p, 0.74, 0.87);
    var garde = 1 - entre(p, 0.05, 0.16);           // l'option choisie se referme avant l'éclosion
    var wi = poids.implantologie * garde, wz = poids.zircone * garde, wo = poids.odf * garde;
    var sAccueil = G.ph * 0.86 * (1 - 0.24 * wz - 0.13 * wo - 0.1 * wi), sDent = Math.min(1, G.l * 1.5), sFleur = Math.min(0.62, G.l * 0.82);
    var s = mel(mel(mel(sAccueil, sDent, centre), sFleur, eclot), G.gs, pose);
    var x = mel(mel(G.px, 0, centre), G.gx, pose), y = mel(mel(G.py + G.ph * (0.02 * wi - 0.11 * wz - 0.05 * wo - 0.01), 0.16, centre), G.gy, pose);
    var calme = 1 - entre(p, 0.48, 0.61), tour = entre(p, 0.06, 0.58) * Math.PI * 2;
    var ry = (-0.62 + (fixe ? 0 : Math.sin(temps * 0.55) * 0.22) + souris.vx * 0.35) * calme + tour;
    var rx = (0.36 + souris.vy * 0.16) * calme, ty = -0.57 * (1 - eclot);

    voile.style.opacity = (1 - entre(p, 0.4, 0.58)).toFixed(3);
    voile.style.transform = 'translate(' + (x * G.u).toFixed(1) + 'px,' + (-y * G.u).toFixed(1) + 'px) scale(' + Math.min(0.62, s * 0.66).toFixed(3) + ')';
    gl.uniform2f(U.ecran, G.l, 1);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (var n = 0; n < (eclot > 0 ? 4 : 1); n++) {
      var rz = [-1, 1, -3, 3][n] * Math.PI / 4 * eclot + 0.1 * (1 - eclot) * calme;
      // Une fois la mue finie, on passe au pétale exact du logo : même surface, contour parfait.
      dessiner(mue < 1 ? dent : petale, matrice(x, y, s, rz, rx, ry, ty), { retrait: 0.06 * wz, plat: plat * 0.98, uni: plat, bas: wi, mue: mue, bleu: bleu });
    }
    if (eclot === 0) {
      if (wi > 0.002) {
        vis = vis || tampon(visser());
        dessiner(vis, matrice(x, y, s, 0.1 * calme, rx, ry + wi * 5, ty - 0.55 * (1 - wi)), { metal: 1, alpha: Math.min(1, wi * 2) });
      }
      if (wz > 0.002) dessiner(dent, matrice(x, y, s, 0.1 * calme, rx, ry, ty + 0.3 * wz), { bas: 1, blanc: 1, gonfle: 0.004, alpha: Math.min(1, wz * 3) });
      if (wo > 0.002) dessiner(dent, matrice(x, y, s, 0.1 * calme, rx, ry, ty + 0.13 + 0.3 * (1 - wo)), { bas: 1, gonfle: 0.03, verre: 1, alpha: wo });
    }
    if (visible && !document.hidden && (!fixe || encore)) requestAnimationFrame(image); else tourne = false;
  }
  function reveiller() { if (!tourne) { tourne = true; avant = performance.now(); requestAnimationFrame(image); } }

  Immersif.surScene('fleur', function (v, vu) { if (v === p && vu === visible) return; p = v; visible = vu; if (vu) reveiller(); });
  document.addEventListener('visibilitychange', reveiller);
  if (matchMedia('(hover: hover)').matches) scene.addEventListener('pointermove', function (e) { souris.x = e.clientX / innerWidth * 2 - 1; souris.y = e.clientY / innerHeight * 2 - 1; });
  new ResizeObserver(mesurer).observe(canvas); new ResizeObserver(mesurer).observe(place); addEventListener('load', mesurer);
  mesurer();

  /* ---------- le soin choisi suit jusqu'au formulaire ---------- */
  var choisi = false;
  document.addEventListener('immersif:option', reveiller);
  scene.querySelectorAll('[data-option="soin"]').forEach(function (r) {
    r.addEventListener('change', function () {
      choisi = true;
      var liste = document.getElementById('hero-spec');
      if (liste && liste.value !== r.value) { liste.value = r.value; liste.dispatchEvent(new Event('change')); }
    });
  });
  document.querySelectorAll('a[href="#rendez-vous"]:not([data-service])').forEach(function (a) { a.addEventListener('click', reporter); });
  function reporter() {
    var champ = choisi && document.querySelector('[data-spec-choices] input[value="' + Immersif.etat.soin + '"]');
    if (champ && !champ.checked) champ.click();
  }
})();
