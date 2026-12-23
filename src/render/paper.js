// The last step of every frame: press the image onto washi paper.
import * as THREE from 'three';

export class Paper {
  constructor(renderer) {
    this.renderer = renderer;
    this.target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.scene = new THREE.Scene(); this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.material = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { tMap: { value: this.target.texture }, uSize: { value: new THREE.Vector2(1, 1) }, uDim: { value: 0 }, uEdge: { value: new THREE.Color('#0d1a30') } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */`
        uniform sampler2D tMap; uniform vec2 uSize; uniform float uDim; uniform vec3 uEdge; varying vec2 vUv;
        float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          vec2 px = vUv * uSize, off = vec2(0.9, -0.6) / uSize; // blocks never line up perfectly
          vec3 c = texture2D(tMap, vUv).rgb; c.r = mix(c.r, texture2D(tMap, vUv + off).r, 0.7); c.b = mix(c.b, texture2D(tMap, vUv - off).b, 0.5);
          c = pow(max(c, 0.0), vec3(0.4545));
          float grain = noise(vec2(px.x * 0.012, px.y * 0.35) + noise(px * 0.01) * 3.0);        // wood grain of the block
          float fibre = noise(px * vec2(0.9, 0.12)) * 0.5 + noise(px * vec2(0.1, 0.8)) * 0.5;     // paper fibre
          float tooth = hash(floor(px));
          c *= 0.95 + 0.055 * grain + 0.05 * (fibre - 0.5); c += (tooth - 0.5) * 0.022;
          c = mix(c, vec3(0.97, 0.93, 0.83), 0.035);
          float v = smoothstep(0.35, 1.0, abs(vUv.y - 0.5) * 2.0) * 0.36 + smoothstep(0.7, 1.05, abs(vUv.x - 0.5) * 2.0) * 0.22;
          c = mix(c, uEdge, clamp(v + uDim, 0.0, 0.92));
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material));
  }
  resize(w, h) { this.target.setSize(w, h); this.material.uniforms.uSize.value.set(w, h); }
  render(scene, camera) {
    const r = this.renderer;
    r.setRenderTarget(this.target); r.clear(); r.render(scene, camera);
    r.setRenderTarget(null); r.clear(); r.render(this.scene, this.camera);
  }
}
