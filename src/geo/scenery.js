import * as THREE from 'three'

// Things that more than one world needs: rock grain, trees, clouds and smoke.

export const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

export const GRAIN = /* glsl */`uniform sampler2D uGrain;
vec3 bumpy(vec3 n, vec3 v, vec2 dh, float k){ vec3 px = dFdx(v), py = dFdy(v), a = cross(py,n), b = cross(n,px); float d = dot(px,a); return normalize(abs(d)*n - k*sign(d)*(dh.x*a+dh.y*b)); }`

export const random = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

export function trees(uniforms) {
  const tree = new THREE.IcosahedronGeometry(1, 0)
  { const p = tree.attributes.position, c = [], v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .22 * Math.sin(v.x * 5.1 + v.z * 3.3) * Math.cos(v.y * 4.7 - v.x * 2.9); const e = .28 + .72 * (v.y * .5 + .5) ** 1.3; c.push(e, e, e); tree.attributes.normal.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, v.x * k, v.y * k * 1.05 + .55, v.z * k) }
    tree.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)) }
  const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })
  treeMat.onBeforeCompile = (s) => { // leaves: the grain breaks up each crown
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (instanceMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt;\n${GRAIN}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat grain = texture2D(uGrain, vAt.xz*2.3+vAt.y*1.7).g*.5+texture2D(uGrain, vAt.zy*3.1).g*.5; diffuseColor.rgb *= .1+1.9*grain*grain*2.;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bumpy(normal, -vViewPosition, vec2(dFdx(grain),dFdy(grain)), .04);')
  }
  return [tree, treeMat]
}

export const puffMaker = ({ scene, uniforms, smoke }) => {
  // ---- smoke, steam and the clouds the block floats on: soft balls that always face us, drawn from back to front
  const puffs = (count, order) => {
    const g = new THREE.InstancedBufferGeometry(); const q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv)
    const a = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)
    a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('a', a); g.setAttribute('b', b); g.instanceCount = 0
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { ...uniforms, uMap: { value: smoke }, uTint: { value: new THREE.Color(1, 1, 1) } },
      vertexShader: `attribute vec4 a, b; varying vec2 vU; varying vec4 vB; varying float vR; void main(){ float k = floor(b.x*3.999); vU = (uv*.98+.01+vec2(mod(k,2.),floor(k/2.)))*.5; vB = b; float t = b.y; vR = t;
        vec4 p = modelViewMatrix*vec4(a.xyz,1.); vec2 o = position.xy*a.w; p.xy += vec2(o.x*cos(t)-o.y*sin(t), o.x*sin(t)+o.y*cos(t)); gl_Position = projectionMatrix*p; }`,
      fragmentShader: `uniform sampler2D uMap; uniform vec3 uTint; uniform float uDark; varying vec2 vU; varying vec4 vB; varying float vR;
        void main(){ vec4 s = texture2D(uMap, vU); float al = s.a*vB.z; if (al < .004) discard;
          float l = s.g*.62*max(cos(vR),.35)+s.r*.18+s.b*.42; vec3 c = uTint*(vec3(.30,.36,.48)*(.5+.5*s.b)+vec3(1.25,1.12,.96)*l*1.35)*(1.-.72*uDark);
          float gl = min(1.,vB.w); c = mix(c, vec3(1.9,.34,.03)*(.25+s.b*1.3), gl); gl_FragColor = vec4(c, al);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; scene.add(m)
    return { m, a: a.array, b: b.array, set(list, cam) {
      for (const s of list) s.d = (s.x - cam.position.x) ** 2 + (s.y - cam.position.y) ** 2 + (s.z - cam.position.z) ** 2
      list.sort((p, r) => r.d - p.d)
      list.forEach((s, i) => { this.a.set([s.x, s.y, s.z, s.size], i * 4); this.b.set([s.kind, s.spin, s.alpha, s.glow || 0], i * 4) })
      g.instanceCount = list.length; a.needsUpdate = b.needsUpdate = true
    } }
  }
  return puffs
}

export const CRYSTALS = /* glsl */`float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
vec3 crystals(vec2 p, float cell){ // nearest crystal: its number, a second number, and how close we are to its edge
  vec2 i = floor(p/cell), f = fract(p/cell); float a = 9., b = 9.; vec2 id = i;
  for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) { vec2 g = vec2(x,y), c = i+g; vec2 o = vec2(hash(c), hash(c+7.3)); float d = length((g+o-f)*vec2(1.,.8+.5*hash(c+3.1))); if (d<a) { b = a; a = d; id = c; } else if (d<b) b = d; }
  return vec3(hash(id+1.7), hash(id+9.2), b-a);
}`
