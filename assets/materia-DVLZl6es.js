var e={names:[],begin(){},vertex:`
attribute vec3 p; attribute vec4 n; attribute vec4 c; attribute vec4 m;
uniform mat4 view; uniform mat4 model; uniform vec3 tint;
varying vec3 at; varying vec3 no; varying vec3 co; varying vec4 ma; varying vec3 lo; varying float cl;
void main() {
  vec4 w = model * vec4(p, 1.0);
  at = w.xyz; lo = p; no = mat3(model[0].xyz, model[1].xyz, model[2].xyz) * n.xyz;
  co = c.rgb * mix(vec3(1.0), tint, m.x); cl = floor(m.w * 255.0 / 16.0 + 0.01);
  ma = vec4(c.a, m.y, m.z, 0.55 + 0.45 * n.w);
  gl_Position = view * w;
}`,fragment:`
precision highp float;
varying vec3 at; varying vec3 no; varying vec3 co; varying vec4 ma; varying vec3 lo; varying float cl;
uniform vec3 eye; uniform vec3 zenith; uniform vec3 horizon; uniform vec3 ground; uniform vec3 sun; uniform vec3 toSun;
uniform float far; uniform float alpha; uniform float glow;
float speck(vec2 q) { return fract(sin(dot(floor(q), vec2(12.99, 78.23))) * 4375.5); }
float noise(vec2 q) { vec2 k = fract(q); k = k * k * (3.0 - 2.0 * k);
  return mix(mix(speck(q), speck(q + vec2(1.0, 0.0)), k.x), mix(speck(q + vec2(0.0, 1.0)), speck(q + vec2(1.0, 1.0)), k.x), k.y); }
void main() {
  vec3 to = eye - at; float d = length(to); vec3 V = to / d; vec3 N = normalize(no);
  float pelo = step(5.5, cl) * step(cl, 6.5); float nube = step(13.5, cl) * step(cl, 14.5); float luz = step(14.5, cl);
  float metal = step(4.5, cl) * step(cl, 5.5); float suelo = step(3.5, cl) * step(cl, 4.5) + step(6.5, cl) * step(cl, 7.5);
  vec3 base = co;
  vec2 q = vec2(lo.x + lo.z * 0.7, lo.y + lo.z * 0.4);
  if (pelo > 0.5) base *= 0.86 + 0.28 * (noise(vec2(q.x * 70.0, q.y * 24.0)) * 0.6 + noise(q * 130.0) * 0.4);
  if (suelo > 0.5) base *= 0.82 + 0.24 * noise(q * 3.1) + 0.16 * noise(q * 11.0);
  float wrap = mix(0.25, 0.75, max(nube, pelo * 0.5));
  float day = max((dot(N, toSun) + wrap) / (1.0 + wrap), 0.0); day *= day * 0.5 + 0.5;
  float front = max(dot(N, normalize(vec3(-0.45, 0.55, 0.7))), 0.0);
  vec3 light = mix(ground, zenith * 0.5 + horizon * 0.42, N.y * 0.5 + 0.5) + sun * day * 0.62 + (horizon * 0.42 + 0.16) * front;
  vec3 col = base * light * ma.w;
  float edge = 1.0 - max(dot(N, V), 0.0);
  col += (horizon * 0.5 + sun * 0.18) * edge * edge * edge * (0.28 + pelo * 0.5 + nube * 0.35) * (0.35 + 0.65 * clamp(N.y + 0.5, 0.0, 1.0));
  if (ma.x > 0.0) {
    vec3 R = reflect(-V, N);
    vec3 env = R.y > 0.0 ? mix(horizon, zenith, sqrt(R.y)) : mix(horizon, ground, sqrt(-R.y));
    float s = max(dot(R, normalize(vec3(-0.4, 0.75, 0.55))), 0.0);
    col = mix(col, env * mix(vec3(1.0), base * 1.3, metal), ma.x * (0.08 + 0.42 * metal + 0.5 * edge * edge * edge * edge));
    col += ma.x * (pow(s, 40.0) * 0.45 + pow(s, 300.0) * 0.9) * (horizon * 0.5 + 0.5);
  }
  col = mix(col, base * 1.12, ma.y);
  col += base * glow;
  float f = d / far;
  col = mix(col, horizon, (1.0 - exp(-f * f * 2.6)) * (1.0 - luz * 0.55));
  gl_FragColor = vec4(col, ma.z * alpha);
}`};export{e as t};