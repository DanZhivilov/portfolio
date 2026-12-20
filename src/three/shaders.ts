/**
 * Morph between two formations entirely on the GPU: `position` is the shape we
 * leave, `aTarget` the one we head to, `uMix` the scroll-driven progress.
 * Each particle starts with its own delay, and mid-flight it scatters like
 * noise, so every transition reads as "signals → product".
 */
export const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uMix;
uniform float uChaos;
uniform float uOffsetA;
uniform float uOffsetB;
uniform float uSpinA;
uniform float uSpinB;
uniform sampler2D uTrail;
uniform vec2 uViewport;
uniform float uTrailOn;
uniform float uSize;
uniform float uPixelRatio;
uniform float uCamZ;

attribute vec3 aTarget;
attribute vec4 aRand;

varying float vAccent;
varying float vShade;
varying float vAlpha;

vec3 spinY(vec3 p, float a) {
  if (a == 0.0) return p;
  float c = cos(a);
  float s = sin(a);
  return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
}

void main() {
  float delay = aRand.x * 0.4;
  float t = clamp((uMix - delay) / 0.6, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);

  vec3 a = spinY(position, uSpinA);
  a.y += uOffsetA;
  vec3 b = spinY(aTarget, uSpinB);
  b.y += uOffsetB;
  vec3 p = mix(a, b, t);

  // Scatter mid-flight.
  float flight = sin(3.14159265 * t) * uChaos;
  vec3 wander = vec3(
    sin(aRand.y * 43.0 + uTime * 0.7),
    cos(aRand.z * 37.0 + uTime * 0.6),
    sin(aRand.x * 29.0 + uTime * 0.5)
  );
  p += wander * flight * (36.0 + 120.0 * aRand.z);

  // Always alive: a slow breathing drift.
  p.xy += vec2(sin(uTime * 0.55 + aRand.y * 20.0), cos(uTime * 0.45 + aRand.z * 20.0)) * 1.4;

  // Cursor washes: what lies under a fresh stroke dissolves and slides out of
  // the channel (never ahead of the cursor), then drifts home as the stroke fades.
  float wash = 0.0;
  if (uTrailOn > 0.5) {
    vec2 uv = p.xy / uViewport + 0.5;
    vec3 tr = texture2D(uTrail, uv).rgb;
    float w = smoothstep(0.0, 1.0, tr.b);
    if (w > 0.002) {
      vec2 away = (tr.rg - 0.5) * 2.0;
      float reach = 26.0 + 58.0 * aRand.z;
      p.xy += (away * reach + wander.xy * (10.0 + 22.0 * aRand.y)) * w;
      p.z += (aRand.y - 0.5) * 90.0 * w;
      wash = w;
    }
  }

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float accent = step(0.93, aRand.w);
  float size = uSize * (0.65 + aRand.y * 0.7) * (1.0 + accent * 0.45);
  gl_PointSize = size * uPixelRatio * (uCamZ / -mv.z);

  vAccent = accent;
  vShade = aRand.z;
  // Washed particles fade to a faint dust; a few stay bright at the edge of the stroke.
  vAlpha = (0.55 + 0.45 * aRand.x) * (1.0 - wash * (0.92 - 0.5 * step(0.8, aRand.w)));
}
`

export const particleFragment = /* glsl */ `
uniform float uOpacity;
varying float vAccent;
varying float vShade;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float soft = smoothstep(0.5, 0.15, r);
  vec3 grey = mix(vec3(0.42, 0.44, 0.48), vec3(0.93, 0.94, 0.95), vShade);
  vec3 lime = vec3(0.776, 1.0, 0.227);
  vec3 col = mix(grey, lime, vAccent);
  gl_FragColor = vec4(col, soft * vAlpha * uOpacity);
}
`

/**
 * Signals: thin streaks travelling toward a centre (hero) or away from it (contact).
 * Two vertices per streak: aEnd = 1 is the head, 0 the fading tail.
 */
export const signalVertex = /* glsl */ `
uniform float uTime;
uniform vec2 uCenter;
uniform float uDir;
uniform float uRMin;
uniform float uRMax;
uniform float uOffsetY;
uniform float uPixelRatio;

attribute vec4 aSeed; // angle, speed, phase, length
attribute float aEnd;
attribute float aLime;

varying float vAlpha;
varying float vLime;

void main() {
  float prog = fract(uTime * aSeed.y + aSeed.z);
  float r = uDir < 0.0 ? mix(uRMax, uRMin, prog) : mix(uRMin, uRMax, prog);
  float rr = r - uDir * aSeed.w * (1.0 - aEnd);
  vec2 dir = vec2(cos(aSeed.x), sin(aSeed.x));
  vec3 p = vec3(uCenter + dir * rr, 0.0);
  p.y += uOffsetY;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (aEnd > 0.5 ? 4.5 : 0.0) * uPixelRatio;
  vAlpha = aEnd * sin(prog * 3.14159265);
  vLime = aLime;
}
`

export const signalFragment = /* glsl */ `
uniform float uOpacity;
uniform float uPoints;
varying float vAlpha;
varying float vLime;

void main() {
  if (uPoints > 0.5) {
    vec2 c = gl_PointCoord - 0.5;
    if (length(c) > 0.5) discard;
  }
  vec3 col = mix(vec3(0.55, 0.57, 0.6), vec3(0.776, 1.0, 0.227), vLime);
  float a = vAlpha * uOpacity * (uPoints > 0.5 ? 1.0 : (0.35 + vLime * 0.35));
  gl_FragColor = vec4(col, a);
}
`
