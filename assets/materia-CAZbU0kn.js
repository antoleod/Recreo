import{Oi as e,ji as t,za as n}from"./mando-xLyQM2Xy.js";var r={liso:0,maderaX:1,maderaY:2,maderaZ:3,piedra:4,metal:5,pelo:6,hoja:7,tela:8,acero:9,azulejo:10,comida:11,tronco:12,suelo:13,fuera:14,luz:15},i=(e,t=`liso`,n=.3,i=0,a={})=>({color:e,gloss:n,metal:(r[t]*16+Math.round(i*15))/255,...a}),a=`
attribute vec3 p; attribute vec4 n; attribute vec4 c; attribute vec4 m;
uniform mat4 view; uniform mat4 model; uniform vec3 tint; uniform float time;
varying vec3 at; varying vec4 no; varying vec3 lo; varying vec3 ln; varying vec4 co; varying vec3 ma;
void main() {
  vec4 w = model * vec4(p, 1.0);
  float k = floor((m.w * 255.0 + 0.5) / 16.0);
  if (k == 7.0) w.xz += vec2(sin(time * 1.2 + w.x + w.y * 2.0), cos(time * 0.9 + w.z)) * 0.02 * max(w.y, 0.0);
  at = w.xyz; no = vec4(mat3(model[0].xyz, model[1].xyz, model[2].xyz) * n.xyz, n.w);
  lo = p * vec3(length(model[0].xyz), length(model[1].xyz), length(model[2].xyz)); ln = n.xyz;
  co = vec4(c.rgb * mix(vec3(1.0), tint, m.x), c.a); ma = vec3(m.y, m.z, m.w * 255.0);
  gl_Position = view * w;
}`,o=`
precision highp float;
varying vec3 at; varying vec4 no; varying vec3 lo; varying vec3 ln; varying vec4 co; varying vec3 ma;
uniform mat4 model; uniform vec3 eye; uniform vec3 zenith; uniform vec3 horizon; uniform vec3 ground; uniform vec3 sun; uniform vec3 toSun; uniform float far;
uniform float alpha; uniform float glow; uniform float time; uniform float fino; uniform float sitio; uniform vec4 caja; uniform vec4 foco[4]; uniform vec4 pies[8]; uniform vec3 farol; uniform vec4 dato;
uniform sampler2D mota; uniform sampler2D plano; uniform sampler2D fija; uniform sampler2D viva; uniform mat4 solFija; uniform mat4 solViva;
float hondo(sampler2D s, vec2 q) { return dot(texture2D(s, q), vec4(1.0, 0.00392157, 0.0000153787, 0.0)); }
/** Lo que deja pasar un mapa de sombras, suavizado entre puntos vecinos. */
float claroFijo(vec3 p) {
  vec3 s = (solFija * vec4(p, 1.0)).xyz * 0.5 + 0.5;
  if (s.x < 0.01 || s.y < 0.01 || s.x > 0.99 || s.y > 0.99 || s.z > 1.0) return 1.0;
  float t = 1.0 / 2048.0; float z = s.z - 0.0015;
  vec2 q = s.xy / t - 0.5; vec2 f = fract(q); q = (floor(q) + 0.5) * t;
  float c = step(z, hondo(fija, q - t)) + step(z, hondo(fija, q + 2.0 * t)) + step(z, hondo(fija, q + vec2(2.0, -1.0) * t)) + step(z, hondo(fija, q + vec2(-1.0, 2.0) * t));
  if (fino < 0.5) return c * 0.25;
  if (c < 0.5) return 0.0;
  if (c > 3.5) return 1.0;
  float sum = 0.0;
  for (int j = -1; j < 3; j++) for (int i = -1; i < 3; i++) {
    float k = (i < 0 ? 1.0 - f.x : i > 1 ? f.x : 1.0) * (j < 0 ? 1.0 - f.y : j > 1 ? f.y : 1.0);
    sum += k * step(z, hondo(fija, q + vec2(float(i), float(j)) * t));
  }
  return sum / 9.0;
}
float claroVivo(vec3 p) {
  vec3 s = (solViva * vec4(p, 1.0)).xyz * 0.5 + 0.5;
  if (s.x < 0.01 || s.y < 0.01 || s.x > 0.99 || s.y > 0.99 || s.z > 1.0) return 1.0;
  float t = 1.0 / 1024.0; float z = s.z - 0.002;
  vec2 q = s.xy / t - 0.5; vec2 f = fract(q); q = (floor(q) + 0.5) * t;
  float sum = 0.0;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    vec2 o = vec2(float(i), float(j));
    sum += (i == 0 ? 1.0 - f.x : f.x) * (j == 0 ? 1.0 - f.y : f.y) * step(z, hondo(viva, q + o * t));
  }
  return sum;
}
float azar(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
void veta(float largo, float ancho, float tabla, float cerca, inout vec3 base, inout float gloss, inout vec2 g) {
  float t = floor(ancho / tabla); float f = fract(ancho / tabla); float s = azar(vec2(t, 3.0));
  vec4 a = texture2D(mota, vec2(largo * 0.3 + s * 5.0, ancho * 1.2)); vec4 b = texture2D(mota, vec2(largo * 1.6, ancho * 4.6));
  float corte = smoothstep(0.0, 0.035, f) * smoothstep(1.0, 0.965, f);
  base *= (0.7 + 0.5 * a.a + 0.12 * b.g) * (0.88 + 0.24 * s) * mix(0.42, 1.0, corte);
  g = vec2(0.0, (a.a - 0.5) * 0.5) * cerca; gloss *= 0.55 + 0.6 * a.a;
}
void baldosa(vec2 q, float bisel, inout vec3 base, inout float gloss, inout vec2 g) {
  vec2 c = floor(q); vec2 f = fract(q); vec4 t = texture2D(mota, q * 0.21);
  float junta = smoothstep(0.0, bisel, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
  base *= (0.92 + 0.12 * azar(c)) * (0.93 + 0.14 * t.r); base = mix(vec3(0.42, 0.38, 0.34) * (0.4 + dot(base, vec3(0.33))), base, junta);
  g = vec2(f.x < bisel ? -1.0 : f.x > 1.0 - bisel ? 1.0 : 0.0, f.y < bisel ? -1.0 : f.y > 1.0 - bisel ? 1.0 : 0.0) * 0.5 + (t.rg - 0.5) * 0.12; gloss *= mix(0.2, 1.0, junta);
}
void main() {
  float id = floor((ma.z + 0.5) / 16.0); float metal = clamp((ma.z - id * 16.0) / 15.0, 0.0, 1.0);
  vec3 N = normalize(no.xyz); vec3 V = eye - at; float d = length(V); V /= d;
  vec3 base = co.rgb * co.rgb; float gloss = co.a; float open = no.w; vec3 own = vec3(0.0); float tela = 0.0; float a = alpha * ma.y;
  float cerca = clamp(1.3 - d / 44.0, 0.0, 1.0);
  vec3 k = abs(ln); vec2 q; vec3 U; vec3 W;
  if (k.y >= k.x && k.y >= k.z) { q = lo.xz; U = model[0].xyz; W = model[2].xyz; }
  else if (k.z > k.x) { q = lo.xy; U = model[0].xyz; W = model[1].xyz; }
  else { q = lo.zy; U = model[2].xyz; W = model[1].xyz; }
  vec2 g = vec2(0.0);
  vec2 pq = clamp((at.xz + N.xz * 0.08 - caja.xy) / caja.zw, 0.004, 0.996); vec4 pl = texture2D(plano, pq);
  if (id == 1.0) veta(lo.x, k.y > 0.6 ? lo.z : lo.y, 0.5, cerca, base, gloss, g);
  else if (id == 2.0) veta(lo.y, k.x > k.z ? lo.z : lo.x, 0.5, cerca, base, gloss, g);
  else if (id == 3.0) veta(lo.z, k.y > 0.6 ? lo.x : lo.y, 0.5, cerca, base, gloss, g);
  else if (id == 4.0) { vec4 t = texture2D(mota, q * 0.5); vec4 w = texture2D(mota, q * 2.3); base *= 0.86 + 0.3 * t.r * w.g * 1.7; base = mix(base, base * 0.6, t.b * 0.35); gloss *= 0.8 + 0.3 * t.r; }
  else if (id == 5.0) { gloss *= 0.8 + 0.3 * texture2D(mota, q * 0.9).r; }
  else if (id == 6.0) { vec4 t = texture2D(mota, q * 1.9); base *= 0.84 + 0.3 * t.g; g = (t.rg - 0.5) * 0.7; tela = 0.7; }
  else if (id == 7.0) { vec4 t = texture2D(mota, lo.xz * 1.1 + lo.y); base *= 0.55 + 0.95 * t.g; g = (t.rg - 0.5) * 2.0; tela = 0.5; }
  else if (id == 8.0) { base *= 0.9 + 0.16 * texture2D(mota, q * 5.0).g; tela = 0.45; }
  else if (id == 9.0) {
    // Acero cepillado: rayas finas a lo largo, y huellas que lo apagan aquí y allá.
    float r = texture2D(mota, vec2(q.x * 0.35, q.y * 9.0)).g; float m = texture2D(mota, q * 0.6).r;
    base *= 0.9 + 0.14 * r; gloss *= 0.72 + 0.35 * m; g = vec2(0.0, (r - 0.5) * 0.22) * cerca;
  } else if (id == 10.0) baldosa(q * vec2(4.0), 0.06, base, gloss, g);
  else if (id == 11.0) {
    // Comida: jugosa, con la luz que la atraviesa un poco.
    vec4 t = texture2D(mota, q * 2.2); vec4 w = texture2D(mota, q * 6.0); base *= 0.84 + 0.2 * t.r + 0.14 * w.g; g = (w.rg - 0.5) * 0.35; own += base * 0.1; tela = 0.3;
  } else if (id == 12.0) { veta(lo.x, lo.y + lo.z, 0.33, cerca, base, gloss, g); }
  else if (id == 13.0) {
    vec2 z = at.xz;
    if (sitio < 0.5) { vec2 c = floor(z * 1.0); base *= mod(c.x + c.y, 2.0) > 0.5 ? vec3(1.0) : vec3(0.9, 0.72, 0.56); baldosa(z * 1.0, 0.018, base, gloss, g); }
    else if (sitio < 1.5) veta(z.x, z.y, 0.25, cerca, base, gloss, g);
    else if (sitio < 2.5) { vec2 c = floor(z * 1.0); base = mod(c.x + c.y, 2.0) > 0.5 ? base : vec3(0.075, 0.085, 0.1); baldosa(z * 1.0, 0.014, base, gloss, g); }
    else if (sitio < 3.5) {
      // Chapa de lágrima.
      vec2 c = z * 4.0; vec2 f = fract(c) - 0.5; vec2 r = mod(floor(c.x) + floor(c.y), 2.0) > 0.5 ? vec2(f.x + f.y, f.x - f.y) : vec2(f.x - f.y, f.x + f.y);
      float b = smoothstep(1.0, 0.72, length(r * vec2(1.35, 4.6))); base *= 0.8 + 0.35 * b + 0.2 * (texture2D(mota, z * 0.4).r - 0.5); g = r.yx * b * vec2(0.5, 1.0) * cerca;
    } else {
      veta(z.y, z.x, 0.33, cerca, base, gloss, g);
      // El hielo: azulado, liso y con grietas; el borde se deshace en escarcha.
      vec4 t = texture2D(mota, z * 0.17); vec4 w = texture2D(mota, z * 0.61); float h = smoothstep(0.42, 0.62, pl.g + (w.r - 0.5) * 0.35);
      vec3 col = mix(vec3(0.3, 0.55, 0.7), vec3(0.6, 0.8, 0.9), t.r) + 0.4 * pow(w.b, 3.0) + 0.25 * smoothstep(0.75, 0.5, h);
      base = mix(base, col, h); gloss = mix(gloss, 0.92, h); g = mix(g, (w.rg - 0.5) * 0.12, h);
    }
    for (int i = 0; i < 8; i++) { vec2 v = at.xz - pies[i].xy; open *= 1.0 - pies[i].z * 0.55 * exp(-dot(v, v) * 14.0); }
  } else if (id == 14.0) {
    vec4 t = texture2D(mota, at.xz * 0.21); vec4 w = texture2D(mota, at.xz * 1.3);
    if (sitio < 0.5) { base *= 0.6 + 0.5 * t.r + 0.4 * w.g; g = (w.rg - 0.5) * 1.2; tela = 0.4; }
    else if (sitio < 1.5) {
      // El mar, con su espuma y sus brillos.
      vec2 e = at.xz; float r = 0.012; vec2 o1 = e * 0.09 + vec2(time * 0.012, time * 0.03); vec2 o2 = e.yx * 0.21 - vec2(time * 0.03, 0.0);
      float h1 = texture2D(mota, o1).r; float h2 = texture2D(mota, o2).r;
      vec2 dh = vec2(texture2D(mota, o1 + vec2(r, 0.0)).r - h1, texture2D(mota, o1 + vec2(0.0, r)).r - h1) * 4.0 + vec2(texture2D(mota, o2 + vec2(0.0, r)).r - h2, texture2D(mota, o2 + vec2(r, 0.0)).r - h2) * 3.0;
      N = normalize(vec3(-dh.x, 1.0, -dh.y)); base *= 0.65 + 0.9 * h1; base += vec3(0.55, 0.62, 0.62) * smoothstep(0.64, 0.74, h1 * 0.55 + h2 * 0.5); gloss = 0.9;
    } else if (sitio < 2.5) { vec2 b = at.xz * vec2(1.0, 2.0); b.x += 0.5 * mod(floor(b.y), 2.0); baldosa(b, 0.03, base, gloss, g); base *= 0.75 + 0.5 * t.r; }
    else if (sitio < 3.5) { float charco = smoothstep(0.52, 0.62, texture2D(mota, at.xz * 0.05 + 0.2).r); base *= (0.7 + 0.5 * w.g) * (1.0 - 0.4 * charco); gloss = 0.2 + 0.7 * charco; g = (w.rg - 0.5) * 0.6 * (1.0 - charco); }
    else { base *= 0.93 + 0.1 * t.r; g = (t.rg - 0.5) * 1.3 + (w.rg - 0.5) * 0.25; own += sun * step(0.99, azar(floor(at.xz * 24.0))) * 0.25; tela = 0.25; }
  } else if (id == 15.0) { gl_FragColor = vec4(co.rgb * (1.0 + glow), a); return; }
  N = normalize(N - normalize(U) * g.x * 0.5 - normalize(W) * g.y * 0.5);
  float nv = max(dot(N, V), 0.0);
  // Los rincones: junto a los muebles y cerca del suelo llega menos cielo.
  float bajo = 1.0 - smoothstep(0.0, 0.62, at.y); open *= mix(1.0, pl.r, bajo) * (k.y > 0.6 ? 1.0 : 0.62 + 0.38 * smoothstep(-0.05, 0.4, at.y));
  float ndl = dot(N, toSun); float s = 1.0;
  if (ndl > 0.0) { vec3 p = at + normalize(no.xyz) * 0.025; s = claroFijo(p); if (s > 0.0) s *= claroVivo(p); }
  vec3 luz = mix(ground, zenith * 0.55 + horizon * 0.45, N.y * 0.5 + 0.5) * open + sun * max(ndl, 0.0) * s;
  luz += farol * pl.b * (0.35 + 0.65 * max(N.y, 0.0)) * open;
  for (int i = 0; i < 4; i++) { vec3 v = foco[i].xyz - at; float r = dot(v, v); luz += vec3(2.6, 0.95, 0.25) * foco[i].w * (0.2 + 0.8 * max(dot(N, v) / sqrt(r + 0.01), 0.0)) / (1.0 + r * 2.4); }
  float e = 1.0 - nv; vec3 f0 = mix(vec3(0.045), base, metal);
  vec3 col = base * (1.0 - metal * 0.85) * (luz + tela * e * e * (zenith + sun * 0.3 * s) * open);
  if (gloss > 0.02) {
    // Lo que se refleja: el cielo, dos ventanas altas y las lámparas.
    vec3 R = reflect(-V, N); float suave = 0.03 + (1.0 - gloss) * 0.4;
    vec3 env = mix(ground * 0.6, mix(horizon, zenith, sqrt(max(R.y, 0.0))), smoothstep(-0.25, 0.2, R.y));
    env += (sun * 0.5 + zenith * 0.5) * smoothstep(0.5 - suave, 0.5 + suave, R.y) * smoothstep(suave, -suave, abs(R.x + 0.24) - 0.16) * 1.2;
    env += (zenith * 0.8 + farol * 0.12) * smoothstep(0.3 - suave, 0.3 + suave, R.y) * smoothstep(suave, -suave, abs(R.x - 0.42) - 0.08);
    env += farol * pl.b * 0.5;
    float duro = exp2(gloss * 8.0 + 2.0); vec3 H = normalize(V + toSun);
    float punto = pow(max(dot(N, H), 0.0), duro) * (duro + 8.0) * 0.04 * step(0.0, ndl) * s;
    vec3 f = f0 + (1.0 - f0) * e * e * e * e * e * gloss;
    col += (env * (0.3 + 0.7 * open) * (0.3 + 0.7 * gloss) + sun * punto) * f * mix(gloss * 1.2, 1.0, metal);
  }
  // Lo quemado se tizna y lo que está al rojo brilla.
  col = mix(col, base * 2.0, ma.x) + own * luz + glow * vec3(1.0, 0.94, 0.8) + dato.x * vec3(1.6, 0.35, 0.05);
  float n = d / far; col = mix(col, horizon * horizon, (1.0 - exp(-n * n * 3.0)) * step(12.5, id) * step(id, 14.5) * dato.y);
  col *= sitio > 2.5 && sitio < 3.5 ? 0.95 : 0.62;
  col = col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14);
  if (alpha < 0.995) a *= 0.45 + 0.55 * e;
  gl_FragColor = vec4(sqrt(clamp(col, 0.0, 1.0)), a);
}`,s=`attribute vec3 p; uniform mat4 m; void main() { gl_Position = m * vec4(p, 1.0); }`,c=`precision highp float; void main() { vec3 k = fract(gl_FragCoord.z * vec3(1.0, 255.0, 65025.0)); gl_FragColor = vec4(k.x - k.y / 255.0, k.y - k.z / 255.0, k.z, 1.0); }`,l=256,u=null;function d(){if(u)return u;let e=u=new Uint8Array(l*l*4),t=[0,1,2,3,4,5].map(e=>{let t=4<<e;return Float32Array.from({length:t*t},(n,r)=>{let i=Math.sin(r%t*127.1+Math.floor(r/t)*311.7+e*74.7)*43758.5453;return i-Math.floor(i)})}),n=(e,n,r,i=4<<r)=>{let a=4<<r,[o,s]=[e/l*a,n/l*i],[c,u]=[Math.floor(o),Math.floor(s)],[d,f]=[o-c,s-u],[p,m]=[d*d*(3-2*d),f*f*(3-2*f)],h=(e,n)=>t[r][n%i%a*a+e%a];return(h(c,u)*(1-p)+h(c+1,u)*p)*(1-m)+(h(c,u+1)*(1-p)+h(c+1,u+1)*p)*m};for(let t=0,r=0;t<l;t++)for(let i=0;i<l;i++,r+=4){let a=0;for(let e=0,r=.5;e<5;e++,r/=2)a+=n(i,t,e)*r;e[r]=a*263,e[r+1]=(n(i,t,5)*.6+n(t,i,4)*.4)*255,e[r+2]=Math.max(0,1-Math.abs(n(i,t,1)*.6+n(i,t,3)*.4-.5)*9)*255,e[r+3]=(n(i,t,0,64)*.55+n(i,t,1,128)*.45)*255}return e}var f=new Float32Array(16),p={dato:[0,0,0,0]},m={dato:[0,1,0,0]},h=[0,1,2,3,4,5,6,7,8].map(e=>({dato:[e/8,0,0,0]})),g=class{constructor(e){n(this,`motor`,void 0),n(this,`stuff`,void 0),n(this,`gl`,void 0),n(this,`mota`,void 0),n(this,`plano`,void 0),n(this,`caja`,[0,0,1,1]),n(this,`fija`,void 0),n(this,`viva`,void 0),n(this,`solFija`,f),n(this,`solViva`,f),n(this,`oscuro`,void 0),n(this,`cubo`,[[0,0,0],[1,1,1]]),n(this,`time`,0),n(this,`sitio`,0),n(this,`farol`,[0,0,0]),n(this,`focos`,new Float32Array(16)),n(this,`pies`,new Float32Array(32)),this.motor=e;let t=this.gl=e.gl;this.mota=this.textura(l,!0,d()),this.plano=this.textura(1,!1,new Uint8Array([255,0,0,255])),this.fija=this.mapa(2048),this.viva=this.mapa(1024);let r=t.createProgram();[s,c].forEach((e,n)=>{let i=t.createShader(n?t.FRAGMENT_SHADER:t.VERTEX_SHADER);t.shaderSource(i,e),t.compileShader(i),t.attachShader(r,i)}),t.bindAttribLocation(r,0,`p`),t.linkProgram(r),this.oscuro={p:r,m:t.getUniformLocation(r,`m`)},this.stuff={vertex:a,fragment:o,names:[`time`,`dato`,`caja`,`fino`,`sitio`,`farol`,`foco`,`pies`,`mota`,`plano`,`fija`,`viva`,`solFija`,`solViva`],begin:(t,n)=>{t.uniform1f(n.time,this.time),t.uniform1f(n.sitio,this.sitio),t.uniform1f(n.fino,+!!e.rich),t.uniform3fv(n.farol,this.farol),t.uniform4fv(n.foco,this.focos),t.uniform4fv(n.pies,this.pies),t.uniform4fv(n.caja,this.caja),t.uniformMatrix4fv(n.solFija,!1,this.solFija),t.uniformMatrix4fv(n.solViva,!1,this.solViva),[[`mota`,this.mota],[`plano`,this.plano],[`fija`,this.fija.textura],[`viva`,this.viva.textura]].forEach(([e,r],i)=>{t.activeTexture(t.TEXTURE0+i),t.bindTexture(t.TEXTURE_2D,r),t.uniform1i(n[e],i)}),t.activeTexture(t.TEXTURE0)}},e.ready(this.stuff)}textura(e,t,n){let{gl:r}=this,i=r.createTexture();r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,i),n instanceof HTMLCanvasElement?r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,n):r.texImage2D(r.TEXTURE_2D,0,r.RGBA,e,e,0,r.RGBA,r.UNSIGNED_BYTE,n),t&&r.generateMipmap(r.TEXTURE_2D),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,t?r.LINEAR_MIPMAP_LINEAR:n?r.LINEAR:r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,n?r.LINEAR:r.NEAREST);let a=t?r.REPEAT:r.CLAMP_TO_EDGE;return r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,a),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,a),i}mapa(e){let{gl:t}=this,n=this.textura(e,!1,null),r=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,r),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,n,0);let i=t.createRenderbuffer();return t.bindRenderbuffer(t.RENDERBUFFER,i),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT16,e,e),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,i),t.bindFramebuffer(t.FRAMEBUFFER,null),{marco:r,textura:n,lado:e}}pon(e,t,n){this.gl.deleteTexture(this.plano),this.plano=this.textura(0,!1,e.imagen),this.caja=[e.x,e.z,e.w,e.h],this.cubo=t,this.solFija=this.sombra(this.fija,n)}mueve(e){this.solViva=this.sombra(this.viva,e)}sombra(n,r){let{gl:i,motor:a}=this,[o,s]=this.cubo,c=a.air.toSun,l=e({eye:c,at:[0,0,0]},1,1,2),u=[1e9,1e9,1e9],d=[-1e9,-1e9,-1e9],f=[l.r,l.u,c];for(let e=0;e<8;e++){let t=[e&1?s[0]:o[0],e&2?s[1]:o[1],e&4?s[2]:o[2]];f.forEach((e,n)=>{let r=e[0]*t[0]+e[1]*t[1]+e[2]*t[2];u[n]=Math.min(u[n],r),d[n]=Math.max(d[n],r)})}d[2]+=4;let p=new Float32Array(16);return f.forEach((e,t)=>{let n=(t===2?-2:2)/(d[t]-u[t]);[0,1,2].forEach(r=>p[r*4+t]=e[r]*n),p[12+t]=(t===2?1:-1)*(d[t]+u[t])/(d[t]-u[t])}),p[15]=1,i.bindFramebuffer(i.FRAMEBUFFER,n.marco),i.viewport(0,0,n.lado,n.lado),i.scissor(0,0,n.lado,n.lado),i.clearColor(1,1,1,1),i.clear(i.COLOR_BUFFER_BIT|i.DEPTH_BUFFER_BIT),i.useProgram(this.oscuro.p),i.disable(i.CULL_FACE),r.forEach(({mesh:e,m:n})=>{i.bindBuffer(i.ARRAY_BUFFER,e.buffer),i.vertexAttribPointer(0,3,i.FLOAT,!1,24,0);for(let e=1;e<4;e++)i.vertexAttribPointer(e,4,i.UNSIGNED_BYTE,!0,24,8+e*4);i.uniformMatrix4fv(this.oscuro.m,!1,t(p,n)),e.index?(i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.index),i.drawElements(i.TRIANGLES,e.geo.count,i.UNSIGNED_SHORT,0)):i.drawArrays(i.TRIANGLES,0,e.geo.count)}),i.enable(i.CULL_FACE),i.bindFramebuffer(i.FRAMEBUFFER,null),p}};export{i as a,h as i,p as n,g as r,m as t};