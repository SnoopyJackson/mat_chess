// Materials for the bodies: flat print colours, patterned kit, hatched shadows and ink outlines.
import * as THREE from 'three';
import { Body } from './body.js';
import { patternTexture } from './patterns.js';

const color = h => new THREE.Color(h);
const HEADER = /* glsl */`
  varying vec4 vInfo;`;

const COLORS = /* glsl */`
  uniform vec3 uTop, uTop2, uShorts, uShorts2, uTrim, uSkin, uHair, uBelt; uniform sampler2D uPattern; uniform float uBald, uBeard, uGi;
  float inkLine = 0.0;
  float bandAt(float x, float a, float b) { return step(a, x) * step(x, b); }
  vec3 kit() {
    int part = int(vInfo.x + 0.5); float t = vInfo.y; vec2 uv = vInfo.zw;
    vec4 pat = texture2D(uPattern, uv);
    if (uGi > 0.5) { // dressed in a kimono: see src/gi/kimono.js for the part numbers
      if (part >= 9) {
        if (part == 12) return uBelt;
        if (part == 13) { float e = fract(uv.x); inkLine = 0.55 * step(0.42, fract(uv.y * 2.0)) * step(abs(e - 0.25), 0.02); return mix(uTop, uTop2, 0.75); }
        if (part == 14) return mix(uTop, vec3(0.95, 0.9, 0.78), 0.25 + 0.55 * step(0.82, abs(sin(uv.x * 6.28318)))); // pulled-out lapel: pale edge so its path can be followed
        if (part == 11) return mix(uShorts, uShorts2, texture2D(uPattern, uv).r * 0.5);
        if (part == 9) { // bare chest between the lapels
          float a = (0.25 - uv.x) * 6.28318, open = t > 0.52 ? 0.62 * smoothstep(0.52, 0.86, t) + 0.6 * smoothstep(0.84, 0.95, t) : -1.0;
          if (abs(a) < open) return uSkin; return mix(uTop, uTop2, texture2D(uPattern, uv * vec2(9.0, 8.0)).r);
        }
        return mix(uTop, uTop2, pat.r);
      }
      if (part == 0) { float a = (0.25 - uv.x / 8.0) * 6.28318; return t < 0.34 ? uShorts : (t < 0.93 && cos(a) < 0.35) ? uTop2 : uSkin; } // hidden parts take the colour of the cloth over them
      if (part == 1) return t < 0.8 ? uTop2 : uSkin;
      if (part == 2) return t < 0.93 ? uShorts2 : uSkin;
    }

    if (part == 0) { // torso: shorts, ranked waistband, rashguard, skin at the neck
      if (t < 0.27) return uShorts;
      if (t < 0.325) return uBelt;
      if (t > 0.925) return uSkin;
      if (t > 0.9) return uTrim;
      inkLine = pat.g; return mix(uTop, uTop2, pat.r);
    }
    if (part == 1) {
      if (t > 0.9) return uSkin;
      if (t > 0.845) return uBelt;
      inkLine = pat.g; return mix(uTop, uTop2, pat.r);
    }
    if (part == 2) return uSkin;
    if (part == 6) { if (t > 0.72 && t < 0.9) return mix(uShorts, uShorts2, texture2D(uPattern, uv * vec2(1.0, 1.4)).r); return uShorts; }
    if (part == 7) return uHair;
    if (part == 5) { // face, painted like a print: brow, eye, mouth, hairline
      float a = uv.x * 6.28318, side = a - 1.5708; if (side > 3.14159) side -= 6.28318;
      float s = abs(side);
      float hairline = 0.76 - 0.34 * smoothstep(0.75, 1.25, s) - 0.26 * smoothstep(1.5, 2.3, s);
      if (uBald < 0.5 && t > hairline) return uHair;
      if (uBald > 0.5 && t > hairline) return mix(uSkin, uHair, 0.18);
      float eye = (s - 0.40);
      float open = 0.026 * (1.0 - pow(abs(eye) / 0.2, 2.0)), dy = t - 0.503 - eye * 0.05;
      if (abs(eye) < 0.2 && abs(dy) < open) return (length(vec2(eye * 0.085, dy)) < 0.0052 || (dy > open - 0.012)) ? vec3(0.02, 0.012, 0.02) : length(vec2(eye * 0.085, dy)) < 0.0105 ? uHair * 0.6 + 0.03 : vec3(0.86, 0.82, 0.76);
      if (abs(eye) < 0.24 && abs(t - 0.575 - 0.03 * cos(eye * 5.0)) < 0.011) return uHair * 0.7;
      if (s < 0.26 && abs(t - 0.225 + 0.02 * s) < 0.008) return uSkin * vec3(0.45, 0.25, 0.25);
      if (uBeard > 0.0 && t < 0.31 - 0.03 * cos(side * 4.0) && s < 1.45 && !(s < 0.3 && abs(t - 0.225) < 0.024)) return mix(uSkin, uHair, uBeard * 0.85);
      return uSkin;
    }
    return uSkin;
  }`;

const FINISH = /* glsl */`
  { // three flat tones with hatching where the tones meet, tinted toward indigo like a real print
    float base = max(dot(diffuseColor.rgb, vec3(1.0)), 1e-3);
    float lit = dot(reflectedLight.directDiffuse, vec3(1.0)) / base;
    float hatch = sin((gl_FragCoord.x + gl_FragCoord.y) * 0.95) * 0.13;
    float full = smoothstep(0.46, 0.50, lit + hatch * 0.55), half_ = smoothstep(0.10, 0.14, lit + hatch * 0.5);
    vec3 shade = diffuseColor.rgb * vec3(0.40, 0.41, 0.62), mid = diffuseColor.rgb * vec3(0.76, 0.74, 0.84);
    outgoingLight = mix(mix(shade, mid, half_), diffuseColor.rgb * 1.04, full);
    float rim = 1.0 - max(dot(normalize(normal), normalize(vViewPosition)), 0.0);
    outgoingLight += uRim * smoothstep(0.66, 0.8, rim) * 0.32 * half_;
    outgoingLight = mix(outgoingLight, vec3(0.9, 0.25, 0.12), uFlash * 0.4);
  }`;

function kitMaterial(kit, belt) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.uniforms_ = {
    uTop: { value: color(kit.top) }, uTop2: { value: color(kit.top2) }, uShorts: { value: color(kit.shorts) }, uShorts2: { value: color(kit.shorts2) }, uTrim: { value: color(kit.trim) },
    uSkin: { value: color(kit.skin) }, uHair: { value: color(kit.hair) }, uBelt: { value: color(belt) }, uPattern: { value: patternTexture(kit.pattern) },
    uBald: { value: kit.style === 'bald' ? 1 : 0 }, uBeard: { value: kit.beard || 0 }, uGi: { value: kit.gi ? 1 : 0 }, uRim: { value: color('#fff0d0') }, uFlash: { value: 0 },
  };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.uniforms_);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 info;' + HEADER).replace('#include <begin_vertex>', '#include <begin_vertex>\nvInfo = info;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRim; uniform float uFlash;' + HEADER + COLORS)
      .replace('#include <color_fragment>', 'diffuseColor.rgb = kit(); diffuseColor.rgb *= 1.0 - 0.6 * inkLine;')
      .replace('#include <opaque_fragment>', FINISH + '\n#include <opaque_fragment>');
  };
  return m;
}

const outline = (width, ink) => new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { uInk: { value: color(ink) }, uWidth: { value: width } },
  vertexShader: `uniform float uWidth; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); p.xyz += n * uWidth * (0.55 + 0.1 * -p.z); gl_Position = projectionMatrix * p; }`,
  fragmentShader: `uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, 1.0); }`,
});

/** Paper-cut ghost for move previews: dotted fill with a bright edge. */
const ghostMaterial = tint => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { uTint: { value: color(tint) }, uAlpha: { value: 0 } },
  vertexShader: `varying vec3 vN, vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }`,
  fragmentShader: `uniform vec3 uTint; uniform float uAlpha; varying vec3 vN, vV;
    void main() { float rim = 1.0 - abs(dot(normalize(vN), normalize(vV))); vec2 c = mod(gl_FragCoord.xy, 5.0) - 2.5; float dots = 1.0 - smoothstep(1.0, 1.6, length(c));
      float a = max(smoothstep(0.55, 0.8, rim), dots * 0.55); if (a < 0.05) discard; gl_FragColor = vec4(mix(uTint, vec3(1.0), smoothstep(0.6, 0.9, rim) * 0.5), a * uAlpha); }`,
});

export class Fighter {
  constructor(kit, { belt = '#f4f1e6', girth = 1, BodyType = Body } = {}) {
    this.body = new BodyType({ girth, style: kit.style });
    this.material = kitMaterial(kit, belt);
    this.group = new THREE.Group();
    this.mesh = new THREE.Mesh(this.body.geometry, this.material); this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.line = new THREE.Mesh(this.body.geometry, outline(0.0056, '#120d1c'));
    this.mesh.frustumCulled = this.line.frustumCulled = false;
    this.group.add(this.mesh, this.line);
  }
  set flash(v) { this.material.uniforms_.uFlash.value = v; }
  pose(frame, offset, breath = 0) { this.body.breath = breath; this.body.update(frame, offset); }
  dispose() { this.body.dispose(); this.material.dispose(); this.line.material.dispose(); this.group.removeFromParent(); }
}

export class Ghost {
  constructor(tint, girth = 1) {
    this.body = new Body({ girth }); this.mesh = new THREE.Mesh(this.body.geometry, ghostMaterial(tint));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 5; this.group = this.mesh;
  }
  set alpha(v) { this.mesh.material.uniforms.uAlpha.value = v; this.mesh.visible = v > 0.01; }
  pose(frame, offset) { this.body.update(frame, offset); }
  dispose() { this.body.dispose(); this.mesh.material.dispose(); this.mesh.removeFromParent(); }
}
