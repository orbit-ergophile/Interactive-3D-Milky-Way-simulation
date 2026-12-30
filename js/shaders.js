'use strict';

// =========================================================================
// GLSL VERTEX & FRAGMENT SHADERS (WEBGL 1.0)
// =========================================================================
// A. Milky Way Star Shader (with 4-point diffraction spikes on bright stars!)
const GALAXY_VS = `
  precision highp float;
  attribute vec4 a_polar;
  attribute vec4 a_color;
  attribute vec3 a_meta;
  uniform mat4 u_mvp;
  uniform float u_time;
  uniform float u_pixelRatio;
  uniform float u_camDist;
  uniform float u_globalAlpha;
  varying vec3 v_color;
  varying float v_alpha;
  varying float v_softness;
  varying float v_spike;
  const float OMEGA_P = ${OMEGA_PATTERN.toFixed(6)};
  const float ARM_LIFE = ${ARM_LIFECYCLE.toFixed(2)};
  void main() {
    float r = a_polar.x, theta0 = a_polar.y, y = a_polar.z, omega = a_polar.w;
    float stype = a_meta.y, phase = a_meta.z;
    float theta = theta0, alphaMod = 1.0;
    if (stype < 0.5) {
      theta = theta0 + mix(OMEGA_P, omega * 0.55, smoothstep(7.0, 1.5, r) * 0.55) * u_time;
    } else if (stype < 1.5) {
      theta = theta0 + omega * u_time;
    } else if (stype < 2.5) {
      float frac = fract(phase + u_time / ARM_LIFE);
      theta = theta0 + OMEGA_P * u_time + (omega - OMEGA_P) * (frac * ARM_LIFE - 0.5 * ARM_LIFE);
      alphaMod = smoothstep(0.0, 0.22, frac) * smoothstep(1.0, 0.78, frac);
    } else {
      theta = theta0 + omega * u_time;
    }
    vec4 clipPos = u_mvp * vec4(-r * sin(theta), y, r * cos(theta), 1.0);
    gl_Position = clipPos;
    gl_PointSize = clamp(a_meta.x * (125.0 / max(clipPos.w, 1.5)) * u_pixelRatio, 1.0 * u_pixelRatio, 30.0 * u_pixelRatio);
    v_color = a_color.rgb;
    v_alpha = a_color.a * alphaMod * mix(1.0, 0.78, smoothstep(12.0, 110.0, u_camDist)) * u_globalAlpha;
    v_softness = a_meta.x > 2.4 ? 1.0 : 0.0;
    v_spike = (a_meta.x > 1.45 && a_meta.x <= 2.4) ? 1.0 : 0.0;
  }
`;

const GALAXY_FS = `
  precision mediump float;
  varying vec3 v_color;
  varying float v_alpha;
  varying float v_softness;
  varying float v_spike;
  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float d2 = dot(p, p);
    if (d2 > 0.25) discard;
    float d = sqrt(d2) * 2.0;
    float starGlow = exp(-d * d * 5.2) + 0.35 * exp(-d * 3.0);
    // Subtle 4-point diffraction spikes on bright OB supergiants
    float sp = (exp(-abs(p.x) * 28.0) * exp(-abs(p.y) * 5.0) + exp(-abs(p.y) * 28.0) * exp(-abs(p.x) * 5.0)) * 0.45 * v_spike;
    float nebGlow = pow(max(0.0, 1.0 - d), 2.1) * 0.78;
    vec3 col = mix(v_color, vec3(1.0, 0.99, 0.97), exp(-d * d * 14.0) * (1.0 - v_softness) * 0.45);
    gl_FragColor = vec4(col, v_alpha * (mix(starGlow, nebGlow, v_softness) + sp));
  }
`;

// B. Dark Dust Lane Shader (alpha-blended absorption along inner edges of spiral arms)
const DUST_VS = `
  precision highp float;
  attribute vec4 a_polar;
  attribute float a_size;
  uniform mat4 u_mvp;
  uniform float u_time;
  uniform float u_pixelRatio;
  uniform float u_globalAlpha;
  varying float v_alpha;
  const float OMEGA_P = ${OMEGA_PATTERN.toFixed(6)};
  void main() {
    float r = a_polar.x, th = a_polar.y + OMEGA_P * u_time, y = a_polar.z;
    vec4 clipPos = u_mvp * vec4(-r * sin(th), y, r * cos(th), 1.0);
    gl_Position = clipPos;
    gl_PointSize = clamp(a_size * (115.0 / max(clipPos.w, 2.0)) * u_pixelRatio, 2.0 * u_pixelRatio, 38.0 * u_pixelRatio);
    v_alpha = a_polar.w * u_globalAlpha;
  }
`;
const DUST_FS = `
  precision mediump float;
  varying float v_alpha;
  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float d2 = dot(p, p);
    if (d2 > 0.25) discard;
    float g = pow(max(0.0, 1.0 - sqrt(d2) * 2.0), 1.8);
    gl_FragColor = vec4(0.035, 0.022, 0.018, v_alpha * g);
  }
`;

// C. Background Starfield + Tilted Milky Way Sky Band + Satellite Galaxies (LMC, SMC, Andromeda)
const BG_VS = `
  precision mediump float;
  attribute vec3 a_pos;
  attribute vec4 a_col;
  attribute float a_size;
  attribute float a_band;
  uniform mat4 u_mvp;
  uniform float u_pixelRatio;
  uniform float u_bandAlpha;
  varying vec4 v_col;
  void main() {
    gl_Position = u_mvp * vec4(a_pos, 1.0);
    gl_PointSize = a_size * u_pixelRatio;
    v_col = vec4(a_col.rgb, a_col.a * mix(1.0, u_bandAlpha, a_band));
  }
`;
const BG_FS = `
  precision mediump float;
  varying vec4 v_col;
  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float d2 = dot(p, p);
    if (d2 > 0.25) discard;
    gl_FragColor = vec4(v_col.rgb, v_col.a * exp(-d2 * 18.0));
  }
`;

// D. Upgraded Photorealistic Planet Shader (Bump Mapping + Real-Time Solar/Lunar Eclipses!)
const PLANET_VS = `
  precision highp float;
  attribute vec3 a_pos;
  attribute vec3 a_norm;
  uniform mat4 u_mvp;
  uniform mat4 u_model;
  varying vec3 v_localPos;
  varying vec3 v_worldPos;
  varying vec3 v_worldNorm;
  void main() {
    v_localPos = a_pos;
    vec4 wp = u_model * vec4(a_pos, 1.0);
    v_worldPos = wp.xyz;
    v_worldNorm = normalize((u_model * vec4(a_norm, 0.0)).xyz);
    gl_Position = u_mvp * wp;
  }
`;

const PLANET_FS = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  uniform float u_bodyType;
  uniform float u_time;
  uniform vec3 u_camPos;
  uniform vec3 u_tint;
  uniform float u_alpha;
  uniform vec3 u_eclipseCasterPos;
  uniform float u_eclipseCasterR;

  varying vec3 v_localPos;
  varying vec3 v_worldPos;
  varying vec3 v_worldNorm;

  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i), hash31(i+vec3(1,0,0)), f.x), mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x), mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }
  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise3(p); p = p * 2.07 + vec3(13.1, 7.7, 5.3); a *= 0.5; }
    return v;
  }

  // Procedural bump normal perturbation for rocky worlds
  vec3 bumpNormal(vec3 N, vec3 P, float freq, float strength) {
    float e = 0.018;
    float h0 = fbm(P * freq);
    float hx = fbm((P + vec3(e, 0.0, 0.0)) * freq) - h0;
    float hy = fbm((P + vec3(0.0, e, 0.0)) * freq) - h0;
    float hz = fbm((P + vec3(0.0, 0.0, e)) * freq) - h0;
    return normalize(N - vec3(hx, hy, hz) * strength);
  }

  void main() {
    vec3 N = normalize(v_worldNorm);
    vec3 V = normalize(u_camPos - v_worldPos);
    vec3 P = normalize(v_localPos);
    float lat = P.y, lon = atan(P.z, P.x);

    // 0: THE SUN (convective granulation, dark sunspots, bright limb darkening)
    if (u_bodyType < 0.5) {
      float gran = fbm(P * 7.5 + vec3(u_time * 0.14, -u_time * 0.09, u_time * 0.11));
      float fine = fbm(P * 18.0 - vec3(u_time * 0.24, u_time * 0.17, 0.0));
      float spots = smoothstep(0.73, 0.84, fbm(P * 4.5 + vec3(0.0, 2.3, 1.1))) * smoothstep(0.55, 0.15, abs(lat));
      float hot = clamp(gran * 0.62 + fine * 0.45 - spots * 0.55, 0.0, 1.0);
      vec3 col = mix(vec3(0.42, 0.09, 0.01), vec3(0.96, 0.36, 0.04), smoothstep(0.05, 0.28, hot));
      col = mix(col, vec3(1.0, 0.80, 0.26), smoothstep(0.28, 0.68, hot));
      col = mix(col, vec3(1.0, 0.99, 0.90), smoothstep(0.68, 0.96, hot));
      col *= mix(0.48, 1.24, pow(clamp(dot(N, V), 0.0, 1.0), 0.44));
      gl_FragColor = vec4(col, u_alpha);
      return;
    }

    // 16: Spacecraft (ISS / JWST / Voyager / New Horizons metallic gold beacon)
    if (u_bodyType > 15.5) {
      float sh = 0.78 + 0.22 * sin(u_time * 3.2);
      vec3 col = mix(vec3(0.95, 0.83, 0.44), vec3(1.0, 0.99, 0.94), pow(max(dot(N, V), 0.0), 1.8));
      gl_FragColor = vec4(col * sh, u_alpha);
      return;
    }

    // Apply procedural normal bump mapping to rocky cratered worlds
    if (u_bodyType < 1.5 || (u_bodyType > 3.5 && u_bodyType < 5.5) || (u_bodyType > 10.5 && u_bodyType < 11.5)) {
      N = bumpNormal(N, P, 10.5, 2.2);
    }

    vec3 L = normalize(-v_worldPos);
    float ndotl = dot(N, L);
    float diff = smoothstep(-0.08, 0.12, ndotl) * max(ndotl, 0.0);

    // Real-time Solar/Lunar Eclipse Shadow (Moon on Earth, or Earth on Moon)
    vec3 eclipseTint = vec3(1.0);
    if (u_eclipseCasterR > 0.001) {
      vec3 oc = u_eclipseCasterPos - v_worldPos;
      float proj = dot(oc, L);
      if (proj > 0.0) {
        float perp = sqrt(max(0.0, dot(oc, oc) - proj * proj));
        float sh = smoothstep(u_eclipseCasterR * 0.72, u_eclipseCasterR * 1.18, perp);
        // Lunar eclipse casts a coppery-red tint; solar eclipse casts a dark umbra
        vec3 shadowCol = (u_bodyType > 3.5 && u_bodyType < 4.5) ? vec3(0.42, 0.12, 0.05) : vec3(0.08, 0.08, 0.10);
        eclipseTint = mix(shadowCol, vec3(1.0), sh);
      }
    }

    vec3 H = normalize(L + V);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 albedo = vec3(0.7), atmoCol = vec3(0.0), nightEmissive = vec3(0.0);
    float specStrength = 0.0, specPower = 24.0, atmoAmt = 0.0;

    if (u_bodyType < 1.5) {
      float base = fbm(P * 5.2), c = abs(noise3(P * 18.5) - 0.5) * 2.0;
      albedo = mix(vec3(0.35, 0.33, 0.32), vec3(0.66, 0.62, 0.58), base) + vec3(smoothstep(0.18, 0.02, c) * 0.24);
    } else if (u_bodyType < 2.5) {
      float swirl = fbm(vec3(P.x * 2.5, lat * 6.5, P.z * 2.5) + vec3(0.0, 0.0, u_time * 0.05));
      albedo = mix(vec3(0.74, 0.56, 0.32), vec3(0.96, 0.89, 0.68), (0.5 + 0.5 * sin(lat * 10.0 + swirl * 5.2)) * 0.65 + swirl * 0.35);
      atmoCol = vec3(1.0, 0.85, 0.52); atmoAmt = 0.58;
    } else if (u_bodyType < 3.5) {
      float cont = fbm(P * 3.1 + vec3(1.4, -0.5, 2.2)), detail = fbm(P * 9.5);
      float isLand = smoothstep(0.50, 0.545, cont), polar = smoothstep(0.76, 0.88, abs(lat) + (detail - 0.5) * 0.14);
      vec3 ocean = mix(vec3(0.025, 0.13, 0.37), vec3(0.06, 0.29, 0.60), detail);
      vec3 land = mix(vec3(0.11, 0.34, 0.14), vec3(0.64, 0.53, 0.34), smoothstep(0.34, 0.68, detail) * (1.0 - abs(lat) * 0.7));
      albedo = mix(mix(ocean, land, isLand), vec3(0.93, 0.96, 0.99), polar);
      float cloudMask = smoothstep(0.53, 0.76, fbm(P * 4.5 + vec3(u_time * 0.032, 0.0, -u_time * 0.022)));
      albedo = mix(albedo, vec3(0.97, 0.985, 1.0), cloudMask * 0.84);
      specStrength = (1.0 - isLand) * (1.0 - cloudMask) * (1.0 - polar) * 0.68; specPower = 44.0;
      atmoCol = vec3(0.30, 0.68, 1.0); atmoAmt = 0.78;
      float nightMask = smoothstep(0.06, -0.22, ndotl);
      float cities = smoothstep(0.72, 0.86, noise3(P * 26.0)) * isLand * (1.0 - polar) * (1.0 - cloudMask * 0.7);
      float auroraRing = exp(-pow((abs(lat) - 0.84) * 14.0, 2.0)) * (0.5 + 0.5 * sin(lon * 6.0 + u_time * 2.2));
      nightEmissive = vec3(1.0, 0.76, 0.36) * cities * nightMask * 0.58 + vec3(0.22, 0.95, 0.62) * auroraRing * nightMask * 0.45;
    } else if (u_bodyType < 4.5) {
      float maria = fbm(P * 2.8 + vec3(0.5, 1.2, -0.8)), micro = fbm(P * 15.0);
      albedo = mix(vec3(0.30, 0.31, 0.34), vec3(0.77, 0.78, 0.80), smoothstep(0.38, 0.62, maria)) * (0.85 + 0.30 * micro);
    } else if (u_bodyType < 5.5) {
      float terr = fbm(P * 4.0 + vec3(2.1, 0.4, -1.2)), fine = fbm(P * 12.5);
      albedo = mix(vec3(0.40, 0.20, 0.13), mix(vec3(0.79, 0.35, 0.18), vec3(0.89, 0.53, 0.30), fine), smoothstep(0.34, 0.64, terr));
      // Valles Marineris dark equatorial scar + Olympus Mons bright volcanic shield
      float canyon = smoothstep(0.10, 0.02, abs(lat + 0.18)) * smoothstep(0.6, 0.1, abs(lon - 0.5));
      albedo = mix(albedo, vec3(0.28, 0.12, 0.08), canyon * 0.55);
      albedo = mix(albedo, vec3(0.95, 0.94, 0.92), smoothstep(0.84, 0.92, abs(lat) + (fine - 0.5) * 0.08));
      atmoCol = vec3(0.95, 0.58, 0.38); atmoAmt = 0.30;
    } else if (u_bodyType < 6.5) {
      float turb = fbm(vec3(P.x * 4.8, lat * 11.0, P.z * 4.8)), yWarp = lat * 16.5 + (turb - 0.5) * 2.8;
      albedo = mix(vec3(0.70, 0.42, 0.25), vec3(0.94, 0.88, 0.77), smoothstep(0.24, 0.78, 0.5 + 0.5 * sin(yWarp)));
      albedo = mix(albedo, vec3(0.48, 0.30, 0.20), smoothstep(0.72, 0.95, 0.5 + 0.5 * sin(yWarp * 2.15 + 1.2)) * 0.58);
      albedo = mix(albedo, vec3(0.86, 0.29, 0.16), smoothstep(0.21, 0.06, length(vec2((lon - 0.6) * 0.54, (lat + 0.34) * 1.38))) * 0.90);
      atmoCol = vec3(0.95, 0.82, 0.64); atmoAmt = 0.26;
    } else if (u_bodyType < 7.5) {
      float turb = fbm(vec3(P.x * 3.0, lat * 9.0, P.z * 3.0));
      albedo = mix(vec3(0.76, 0.64, 0.44), vec3(0.95, 0.88, 0.68), (0.5 + 0.5 * sin(lat * 18.0 + turb * 1.6)) * 0.75 + turb * 0.25);
      // North Polar Hexagon!
      float hexR = (1.0 - lat) + 0.015 * cos(lon * 6.0);
      albedo = mix(albedo, vec3(0.42, 0.50, 0.54), smoothstep(0.16, 0.09, hexR) * step(0.0, lat) * 0.68);
      atmoCol = vec3(0.96, 0.88, 0.68); atmoAmt = 0.28;
    } else if (u_bodyType < 8.5) {
      albedo = mix(vec3(0.44, 0.82, 0.89), vec3(0.68, 0.93, 0.96), 0.5 + 0.5 * sin(lat * 8.0));
      atmoCol = vec3(0.62, 0.95, 1.0); atmoAmt = 0.48;
    } else if (u_bodyType < 9.5) {
      float turb = fbm(vec3(P.x * 4.0, lat * 10.0, P.z * 4.0));
      albedo = mix(vec3(0.10, 0.23, 0.68), vec3(0.24, 0.47, 0.94), 0.5 + 0.5 * sin(lat * 11.0 + turb * 2.4));
      albedo = mix(albedo, vec3(0.80, 0.90, 1.0), smoothstep(0.68, 0.84, fbm(vec3(P.x * 6.0, lat * 18.0, P.z * 6.0))) * 0.58);
      atmoCol = vec3(0.32, 0.62, 1.0); atmoAmt = 0.55;
    } else if (u_bodyType < 10.5) {
      albedo = u_tint * (0.72 + 0.42 * fbm(P * 7.0));
    } else if (u_bodyType < 11.5) {
      albedo = mix(vec3(0.28, 0.27, 0.26), vec3(0.48, 0.46, 0.44), fbm(P * 6.5)) + vec3(0.55) * smoothstep(0.83, 0.91, noise3(P * 11.0));
    } else if (u_bodyType < 12.5) {
      albedo = mix(vec3(0.82, 0.86, 0.90), vec3(0.95, 0.97, 0.99), fbm(P * 4.5));
      albedo = mix(albedo, vec3(0.66, 0.44, 0.34), smoothstep(0.08, 0.0, abs(fbm(P * 9.5) - 0.5)) * 0.72);
      specStrength = 0.28; specPower = 30.0;
    } else if (u_bodyType < 13.5) {
      albedo = mix(vec3(0.82, 0.56, 0.24), vec3(0.96, 0.76, 0.38), fbm(vec3(P.x * 2.5, lat * 5.0, P.z * 2.5)));
      atmoCol = vec3(1.0, 0.72, 0.30); atmoAmt = 0.75;
    } else if (u_bodyType < 14.5) {
      albedo = mix(vec3(0.48, 0.30, 0.24), vec3(0.84, 0.72, 0.62), fbm(P * 4.2));
      albedo = mix(albedo, vec3(0.96, 0.93, 0.89), smoothstep(0.42, 0.14, length(vec2((lon - 0.3) * 0.8, (lat - 0.05) * 1.1))) * 0.85);
    } else {
      albedo = mix(vec3(0.48, 0.65, 0.78), vec3(0.92, 0.98, 1.0), fbm(P * 9.0));
      nightEmissive = vec3(0.45, 0.82, 1.0) * 0.55; atmoCol = vec3(0.55, 0.90, 1.0); atmoAmt = 0.95;
    }

    float spec = pow(max(dot(N, H), 0.0), specPower) * specStrength * smoothstep(0.0, 0.2, ndotl);
    vec3 lit = albedo * (0.055 + diff * 1.06 * eclipseTint) + vec3(1.0, 0.97, 0.90) * spec * eclipseTint + nightEmissive;
    lit += atmoCol * fresnel * atmoAmt * (0.14 + 0.86 * smoothstep(-0.15, 0.35, ndotl));
    gl_FragColor = vec4(lit, u_alpha);
  }
`;

// E. Planetary Rings (Saturn, Uranus, Jupiter & Haumea) + Heliopause Shell
const RING_VS = `
  precision highp float;
  attribute vec3 a_pos;
  attribute vec2 a_uv;
  uniform mat4 u_mvp;
  uniform mat4 u_model;
  varying vec2 v_uv;
  varying vec3 v_worldPos;
  void main() { v_uv = a_uv; vec4 wp = u_model * vec4(a_pos, 1.0); v_worldPos = wp.xyz; gl_Position = u_mvp * wp; }
`;
const RING_FS = `
  precision highp float;
  uniform vec3 u_planetPos;
  uniform float u_planetRadius;
  uniform float u_ringStyle;
  uniform float u_alpha;
  varying vec2 v_uv;
  varying vec3 v_worldPos;
  void main() {
    float t = v_uv.x; vec3 col; float alpha;
    if (u_ringStyle < 0.5) {
      float fine = 0.80 + 0.20 * sin(t * 95.0) * sin(t * 215.0);
      float cR = smoothstep(0.0, 0.16, t) * 0.48;
      float bR = smoothstep(0.16, 0.24, t) * (1.0 - smoothstep(0.60, 0.64, t));
      float cas = smoothstep(0.60, 0.63, t) * (1.0 - smoothstep(0.69, 0.72, t));
      float aR = smoothstep(0.70, 0.74, t) * (1.0 - smoothstep(0.95, 1.0, t));
      float enk = smoothstep(0.87, 0.885, t) * (1.0 - smoothstep(0.895, 0.91, t));
      alpha = (cR * 0.55 + bR * 0.94 + aR * 0.70) * (1.0 - cas * 0.93) * (1.0 - enk * 0.86) * (0.78 + 0.22 * fine) * (1.0 - smoothstep(0.96, 1.0, t));
      col = mix(vec3(0.68, 0.59, 0.45), vec3(0.95, 0.88, 0.74), bR * 0.7 + fine * 0.3);
    } else if (u_ringStyle < 1.5) {
      alpha = (0.16 + 0.30 * pow(0.5 + 0.5 * sin(t * 42.0), 4.0)) * smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(0.9, 1.0, t));
      col = vec3(0.68, 0.86, 0.95);
    } else {
      alpha = 0.11 * sin(t * 3.14159); col = vec3(0.78, 0.68, 0.55);
    }
    vec3 L = normalize(-v_worldPos), oc = u_planetPos - v_worldPos;
    float proj = dot(oc, L), shadow = 1.0;
    if (proj > 0.0) { float r2 = u_planetRadius * u_planetRadius; shadow = mix(0.10, 1.0, smoothstep(r2 * 0.92, r2 * 1.12, dot(oc, oc) - proj * proj)); }
    gl_FragColor = vec4(col * shadow, alpha * u_alpha);
  }
`;

// F. Translucent Heliopause Bubble & Earth Magnetosphere Fresnel Shell
const SHELL_VS = `
  precision mediump float;
  attribute vec3 a_pos;
  attribute vec3 a_norm;
  uniform mat4 u_mvp;
  uniform mat4 u_model;
  varying vec3 v_wp;
  varying vec3 v_wn;
  void main() {
    vec4 wp = u_model * vec4(a_pos, 1.0);
    v_wp = wp.xyz;
    v_wn = normalize((u_model * vec4(a_norm, 0.0)).xyz);
    gl_Position = u_mvp * wp;
  }
`;
const SHELL_FS = `
  precision mediump float;
  uniform vec3 u_camPos;
  uniform vec4 u_color;
  varying vec3 v_wp;
  varying vec3 v_wn;
  void main() {
    float fr = pow(1.0 - abs(dot(normalize(v_wn), normalize(u_camPos - v_wp))), 2.6);
    gl_FragColor = vec4(u_color.rgb, u_color.a * fr);
  }
`;

// G. Orbit & Grid Lines
const LINE_VS = `precision mediump float; attribute vec3 a_pos; uniform mat4 u_mvp; void main() { gl_Position = u_mvp * vec4(a_pos, 1.0); }`;
const LINE_FS = `precision mediump float; uniform vec4 u_color; void main() { gl_FragColor = u_color; }`;

// H. Sun Corona + Prominence Loops + Subtle Diffraction Lens Flare
const CORONA_VS = `
  precision mediump float;
  attribute vec2 a_quad;
  uniform mat4 u_proj;
  uniform mat4 u_view;
  uniform float u_scale;
  varying vec2 v_uv;
  void main() {
    v_uv = a_quad;
    vec4 vc = u_view * vec4(0.0, 0.0, 0.0, 1.0);
    vc.xy += a_quad * u_scale;
    gl_Position = u_proj * vc;
  }
`;
const CORONA_FS = `
  precision mediump float;
  uniform float u_alpha;
  uniform float u_time;
  varying vec2 v_uv;
  void main() {
    float d = length(v_uv);
    if (d > 1.0) discard;
    float ang = atan(v_uv.y, v_uv.x);
    float rays = 0.85 + 0.15 * sin(ang * 11.0 + u_time * 0.55) * cos(ang * 6.0 - u_time * 0.35);
    // 4-point subtle optical diffraction flare
    float flare = (exp(-abs(v_uv.x) * 24.0) * exp(-abs(v_uv.y) * 2.8) + exp(-abs(v_uv.y) * 24.0) * exp(-abs(v_uv.x) * 2.8)) * 0.35;
    // Animated solar prominence arcs near limb (d ~ 0.30..0.38)
    float prom = exp(-pow((d - 0.33) * 28.0, 2.0)) * smoothstep(0.55, 0.92, sin(ang * 5.0 + u_time * 0.9) * cos(ang * 3.0 - u_time * 0.6)) * 0.75;
    float g = (exp(-d * 3.6) * 0.88 + pow(max(0.0, 1.0 - d), 3.0) * 0.55) * rays + flare + prom;
    vec3 col = mix(vec3(1.0, 0.38, 0.05), vec3(1.0, 0.95, 0.70), exp(-d * 2.5));
    col = mix(col, vec3(1.0, 0.32, 0.12), clamp(prom, 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(g, 0.0, 1.0) * u_alpha);
  }
`;

// I. Belts (Asteroid Belt + Jupiter Trojans + Kuiper Belt)
const BELT_VS = `
  precision highp float;
  attribute vec4 a_ast;
  attribute vec4 a_col;
  uniform mat4 u_mvp;
  uniform float u_days;
  uniform float u_pixelRatio;
  uniform float u_alpha;
  varying vec3 v_col;
  varying float v_alpha;
  void main() {
    float th = a_ast.y + a_ast.w * u_days;
    vec4 cp = u_mvp * vec4(cos(th) * a_ast.x, a_ast.z, -sin(th) * a_ast.x, 1.0);
    gl_Position = cp;
    gl_PointSize = clamp(a_col.a * (74.0 / max(cp.w, 2.0)) * u_pixelRatio, 1.0 * u_pixelRatio, 4.8 * u_pixelRatio);
    v_col = a_col.rgb;
    v_alpha = 0.44 * u_alpha;
  }
`;
const BELT_FS = `precision mediump float; varying vec3 v_col; varying float v_alpha; void main() { vec2 p = gl_PointCoord - 0.5; float d2 = dot(p,p); if (d2 > 0.25) discard; gl_FragColor = vec4(v_col, v_alpha * exp(-d2 * 16.0)); }`;

// J. Solar Wind Particles (streaming outward from Sun, deflecting around Earth!)
const WIND_VS = `
  precision highp float;
  attribute vec4 a_wind; // x: dirX, y: dirY, z: dirZ, w: phase
  uniform mat4 u_mvp;
  uniform vec3 u_earthPos;
  uniform float u_time;
  uniform float u_pixelRatio;
  uniform float u_alpha;
  varying float v_alpha;
  void main() {
    float f = fract(a_wind.w + u_time * 0.16);
    vec3 pos = a_wind.xyz * (5.2 + f * 52.0);
    // Deflect around Earth's magnetosphere bow shock!
    vec3 de = pos - u_earthPos;
    float ed = length(de);
    if (ed < 2.2) pos += normalize(de + vec3(0.001)) * (2.2 - ed);
    vec4 cp = u_mvp * vec4(pos, 1.0);
    gl_Position = cp;
    gl_PointSize = clamp((1.5 + (1.0 - f) * 1.5) * (60.0 / max(cp.w, 2.0)) * u_pixelRatio, 1.0 * u_pixelRatio, 4.5 * u_pixelRatio);
    v_alpha = sin(f * 3.14159) * 0.26 * u_alpha;
  }
`;
const WIND_FS = `precision mediump float; varying float v_alpha; void main() { vec2 p = gl_PointCoord - 0.5; float d2 = dot(p,p); if (d2 > 0.25) discard; gl_FragColor = vec4(1.0, 0.86, 0.56, v_alpha * exp(-d2 * 18.0)); }`;

// K. Halley's Comet Dual Ion + Dust Tail
const COMET_VS = `
  precision highp float;
  attribute vec4 a_tail;
  uniform mat4 u_mvp;
  uniform vec3 u_cometPos;
  uniform vec3 u_velDir;
  uniform float u_time;
  uniform float u_pixelRatio;
  uniform float u_alpha;
  varying vec3 v_col;
  varying float v_alpha;
  void main() {
    vec3 antiSun = normalize(u_cometPos);
    vec3 side = normalize(cross(antiSun, vec3(0.01, 1.0, 0.01)));
    vec3 up = cross(side, antiSun);
    float frac = fract(a_tail.x + u_time * (0.14 + a_tail.w * 0.16));
    float act = clamp(55.0 / max(length(u_cometPos), 8.0), 0.35, 2.4);
    float len = (a_tail.w > 0.5 ? 11.5 : 8.5) * act;
    float sp = 0.12 + frac * (a_tail.w > 0.5 ? 0.9 : 1.7);
    vec3 dir = normalize(mix(antiSun - u_velDir * (0.38 * frac), antiSun, a_tail.w));
    vec4 cp = u_mvp * vec4(u_cometPos + dir * (frac * len) + side * (a_tail.y * sp) + up * (a_tail.z * sp), 1.0);
    gl_Position = cp;
    gl_PointSize = clamp((2.6 + frac * 3.8) * (65.0 / max(cp.w, 1.5)) * u_pixelRatio, 1.5 * u_pixelRatio, 18.0 * u_pixelRatio);
    v_col = a_tail.w > 0.5 ? vec3(0.42, 0.82, 1.0) : vec3(1.0, 0.92, 0.78);
    v_alpha = (1.0 - frac) * (1.0 - frac) * (a_tail.w > 0.5 ? 0.34 : 0.24) * min(act, 1.4) * u_alpha;
  }
`;
const COMET_FS = `precision mediump float; varying vec3 v_col; varying float v_alpha; void main() { vec2 p = gl_PointCoord - 0.5; float d2 = dot(p,p); if (d2 > 0.25) discard; gl_FragColor = vec4(v_col, v_alpha * exp(-d2 * 14.0)); }`;

// L. Real-Time Schwarzschild Geodesic Raymarched 3D Black Hole Shader
// Computes genuine light-bending (a = -1.5 * h^2 * r / |r|^5), event horizon shadow,
// razor-sharp photon ring, Doppler-beamed swirling accretion disk, twin relativistic jets & lensed stars!
const BH_VS = `
  precision highp float;
  attribute vec2 a_quad;
  varying vec2 v_ndc;
  void main() {
    v_ndc = a_quad;
    gl_Position = vec4(a_quad, 0.0, 1.0);
  }
`;

const BH_FS = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  uniform vec2 u_res;
  uniform vec3 u_camPos;
  uniform vec3 u_camRight;
  uniform vec3 u_camUp;
  uniform vec3 u_camFwd;
  uniform float u_time;
  uniform vec3 u_diskColA;
  uniform vec3 u_diskColB;
  uniform float u_diskBright;
  uniform float u_jetPower;
  uniform float u_spinDir;
  uniform float u_alpha;

  varying vec2 v_ndc;

  float bhHash(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float bhNoise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(bhHash(i), bhHash(i+vec3(1,0,0)), f.x), mix(bhHash(i+vec3(0,1,0)), bhHash(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(bhHash(i+vec3(0,0,1)), bhHash(i+vec3(1,0,1)), f.x), mix(bhHash(i+vec3(0,1,1)), bhHash(i+vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float bhFbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * bhNoise(p); p = p * 2.12 + vec3(7.1, 11.3, 5.7); a *= 0.5; }
    return v;
  }

  // Gravitationally lensed deep-space starfield + Milky Way band
  vec3 sampleLensedSky(vec3 d) {
    vec3 col = vec3(0.006, 0.010, 0.022);
    // Faint tilted galactic band
    float band = exp(-pow(d.y * 0.85 + d.x * 0.52, 2.0) * 14.0);
    float dust = bhNoise(d * 6.0);
    col += mix(vec3(0.05, 0.08, 0.16), vec3(0.16, 0.12, 0.08), dust) * band * 0.65;

    // Crisp procedural stars (warped into Einstein rings near photon sphere!)
    vec3 cell = floor(d * 135.0);
    vec3 frac = fract(d * 135.0) - 0.5;
    float h = bhHash(cell);
    if (h > 0.962) {
      float star = exp(-dot(frac, frac) * 34.0) * smoothstep(0.962, 0.998, h);
      vec3 sCol = mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.90, 0.72), fract(h * 73.1));
      col += sCol * star * 1.45;
    }
    return col;
  }

  void main() {
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 uv = vec2(v_ndc.x * aspect, v_ndc.y);
    vec3 dir = normalize(u_camFwd * 1.85 + u_camRight * uv.x + u_camUp * uv.y);
    vec3 pos = u_camPos;

    // Specific angular momentum squared h^2 = |r x v|^2 for Schwarzschild geodesic
    vec3 hVec = cross(pos, dir);
    float h2 = dot(hVec, hVec);

    vec3 accum = vec3(0.0);
    float minR = 1e6;
    bool hitHorizon = false;

    for (int i = 0; i < 64; i++) {
      float r2 = dot(pos, pos);
      float r = sqrt(r2);
      minR = min(minR, r);

      if (r < 1.02) { hitHorizon = true; break; }
      if (r > 34.0 && dot(pos, dir) > 0.0) break;

      // Adaptive step size: tiny near photon sphere (r ~ 1.5), larger far away
      float dt = clamp(r * 0.13, 0.065, 1.15);
      vec3 prevPos = pos;

      // Exact Schwarzschild photon deflection: a = -1.5 * h^2 * pos / r^5
      vec3 acc = -1.5 * h2 * pos / (r2 * r2 * r + 0.0001);
      dir = normalize(dir + acc * dt);
      pos += dir * dt;

      // 1. Check equatorial accretion disk plane crossing (y = 0)
      if ((prevPos.y > 0.0 && pos.y <= 0.0) || (prevPos.y < 0.0 && pos.y >= 0.0)) {
        float frac = abs(prevPos.y) / (abs(prevPos.y) + abs(pos.y) + 1e-5);
        vec3 hit = mix(prevPos, pos, frac);
        float dr = length(hit.xz);
        if (dr > 1.85 && dr < 9.6) {
          float ang = atan(hit.z, hit.x);
          // Differential Keplerian shear: inner plasma spins much faster!
          float shear = ang - u_spinDir * (u_time * (2.6 / pow(dr, 0.85)) + 3.4 / sqrt(dr));
          float rings = 0.55 + 0.45 * sin(dr * 4.8 + bhFbm(vec3(cos(shear) * 2.2, dr * 0.6, sin(shear) * 2.2)) * 5.0);
          float turb = bhFbm(vec3(cos(shear) * dr * 0.55, u_time * 0.25, sin(shear) * dr * 0.55));
          float radialFade = smoothstep(1.85, 2.55, dr) * (1.0 - smoothstep(5.4, 9.6, dr));
          float density = radialFade * (0.35 + 0.85 * rings * turb);

          // Relativistic Doppler beaming: approaching side boosts brightly & shifts hotter!
          vec3 tanVel = normalize(vec3(-hit.z, 0.0, hit.x)) * sign(u_spinDir);
          float doppler = clamp(1.0 + 0.68 * dot(tanVel, -dir) * (2.4 / sqrt(dr)), 0.28, 2.35);

          float temp = clamp((1.0 - (dr - 1.85) / 7.5) * 0.85 + (doppler - 1.0) * 0.45, 0.0, 1.0);
          vec3 dCol = mix(u_diskColA, u_diskColB, smoothstep(0.12, 0.85, temp));
          dCol = mix(dCol, vec3(1.0, 0.99, 0.96), smoothstep(0.75, 1.15, temp) * 0.65);

          accum += dCol * density * doppler * doppler * 0.72 * u_diskBright;
        }
      }

      // 2. Relativistic Polar Jets (for active X-ray binaries Cygnus X-1 & V404 Cygni)
      if (u_jetPower > 0.01 && abs(pos.y) > 1.25 && abs(pos.y) < 16.0) {
        float coneR = 0.14 + abs(pos.y) * 0.065;
        float radial = length(pos.xz);
        if (radial < coneR * 2.4) {
          float jGlow = exp(-pow(radial / coneR, 2.0)) * exp(-abs(pos.y) * 0.14);
          float helix = 0.65 + 0.35 * sin(abs(pos.y) * 2.6 - u_time * 5.5 + atan(pos.z, pos.x) * 2.0);
          vec3 jCol = mix(u_diskColA, vec3(0.82, 0.94, 1.0), 0.6);
          accum += jCol * jGlow * helix * dt * 0.32 * u_jetPower;
        }
      }
    }

    // Razor-sharp Photon Ring glow right around the photon sphere (minR ~ 1.48)
    float photonRing = exp(-pow((minR - 1.48) * 9.5, 2.0)) * (hitHorizon ? 0.45 : 1.0);
    accum += mix(u_diskColB, vec3(1.0, 0.98, 0.92), 0.55) * photonRing * (0.42 + 0.48 * u_diskBright);

    // Background gravitationally lensed sky (blocked if ray fell into Event Horizon!)
    vec3 finalCol = accum + (hitHorizon ? vec3(0.0) : sampleLensedSky(dir));

    // Filmic tone mapping so bright Doppler-beamed plasma looks luminous without clipping harshly
    finalCol = finalCol / (finalCol + vec3(0.85));
    finalCol = pow(finalCol, vec3(0.92));

    gl_FragColor = vec4(finalCol, u_alpha);
  }
`;

// M. Laniakea Supercluster Cosmic Flow Streamline Shader (4,500 flowing galaxy-stream particles)
const FLOW_VS = `
  precision highp float;
  attribute vec3 a_start;
  attribute vec3 a_ctrl;
  attribute vec3 a_end;
  attribute vec3 a_meta; // x: phase [0..1], y: size, z: speed
  uniform mat4 u_mvp;
  uniform float u_time;
  uniform float u_pixelRatio;
  uniform float u_alpha;
  varying vec3 v_col;
  varying float v_alpha;
  void main() {
    float t = fract(a_meta.x + u_time * 0.085 * a_meta.z);
    float it = 1.0 - t;
    // Quadratic Bezier curve along real Laniakea gravitational flow!
    vec3 pos = it * it * a_start + 2.0 * it * t * a_ctrl + t * t * a_end;
    vec4 cp = u_mvp * vec4(pos, 1.0);
    gl_Position = cp;
    gl_PointSize = clamp(a_meta.y * (110.0 / max(cp.w, 2.0)) * u_pixelRatio, 1.2 * u_pixelRatio, 8.0 * u_pixelRatio);
    // Cool blue near Dipole Repeller -> cyan at Local Group -> warm gold/amber at Great Attractor & Shapley!
    vec3 c1 = mix(vec3(0.28, 0.56, 1.0), vec3(0.50, 0.90, 1.0), smoothstep(0.0, 0.45, t));
    v_col = mix(c1, vec3(1.0, 0.72, 0.34), smoothstep(0.45, 0.95, t));
    v_alpha = sin(t * 3.14159) * 0.78 * u_alpha;
  }
`;
const FLOW_FS = `precision mediump float; varying vec3 v_col; varying float v_alpha; void main() { vec2 p = gl_PointCoord - 0.5; float d2 = dot(p,p); if (d2 > 0.25) discard; gl_FragColor = vec4(v_col, v_alpha * exp(-d2 * 16.0)); }`;
