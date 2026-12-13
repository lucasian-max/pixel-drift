import * as THREE from 'three';

type Lake = { x: number; z: number; rx: number; rz: number };

export const SHORE_ROTATION = 0.35;
export const SWASH_WIDTH = 1.6;

export function waterRadii(lake: Pick<Lake, 'rx' | 'rz'>): [number, number] {
  return [lake.rx - 2, lake.rz - 1.8];
}

export function animateWater(material: THREE.MeshBasicMaterial, mask: HTMLCanvasElement, size: number,
  lakes: Lake[], coast: boolean, boats: readonly THREE.Object3D[]) {
  const texture = new THREE.CanvasTexture(mask);
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  material.addEventListener('dispose', () => texture.dispose());

  const phase = { value: 0 };
  const shores = lakes.map(lake => new THREE.Vector4(lake.x, lake.z, ...waterRadii(lake)));
  const rippleBoats = boats.map(() => new THREE.Vector4());
  const update = (seconds: number) => {
    phase.value = (seconds % 6) * Math.PI / 3;
    for (let i = 0; i < boats.length; i++) {
      const boat = boats[i];
      boat.updateWorldMatrix(true, false);
      const m = boat.matrixWorld.elements;
      const length = Math.hypot(m[8], m[10]) || 1;
      rippleBoats[i].set(m[12], m[14], m[8] / length, m[10] / length);
    }
  };
  update(0);
  material.customProgramCacheKey = () => `water:${lakes.length}:${coast}:${boats.length}`;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      waterMask: { value: texture },
      waterWorldSize: { value: size },
      waterPhase: phase,
      waterShores: { value: shores },
      ...(rippleBoats.length ? { waterBoats: { value: rippleBoats } } : {}),
    });
    shader.fragmentShader = /* glsl */ `
      uniform sampler2D waterMask;
      uniform float waterWorldSize;
      uniform float waterPhase;
      uniform vec4 waterShores[${lakes.length}];
      ${rippleBoats.length ? `uniform vec4 waterBoats[${rippleBoats.length}];` : ''}

      float shoreDistance(vec2 p, vec4 lake) {
        vec2 q = p - lake.xy;
        q = mat2(${Math.cos(SHORE_ROTATION)}, ${-Math.sin(SHORE_ROTATION)},
                 ${Math.sin(SHORE_ROTATION)}, ${Math.cos(SHORE_ROTATION)}) * q / lake.zw;
        return (dot(q, q) - 1.0) / max(0.04, 2.0 * length(q / lake.zw));
      }

      vec3 waterColor(vec3 base, vec2 uv) {
        vec4 mask = texture2D(waterMask, uv);
        if (mask.a < 0.5) return base;
        vec2 p = (vec2(uv.x, 1.0 - uv.y) - 0.5) * waterWorldSize;
        p = floor(p * 5.0) / 5.0;
        float shore = shoreDistance(p, waterShores[0]);
        for (int i = 1; i < ${lakes.length}; ++i) shore = min(shore, shoreDistance(p, waterShores[i]));

        vec3 color = base;
        if (shore <= 0.0 || mask.r < 0.5) {
          float swell = sin(dot(p, vec2(1.03, 0.27)) + 0.7 * sin(p.y * 0.53) + 2.0 * waterPhase);
          float breaks = smoothstep(-0.3, 0.72, sin(p.y * 0.94 + p.x * 0.13 - waterPhase));
          float crest = smoothstep(0.65, 0.95, swell) * breaks;
          float trough = max(-swell, 0.0);
          float strength = mask.r < 0.5 ? 0.47 : ${coast ? '1.0' : '0.67'};
          color = mix(base * (1.0 - 0.23 * trough * strength), vec3(0.29, 0.61, 0.67),
                      strength * (0.10 * max(swell, 0.0) + 0.42 * crest));
          ${rippleBoats.length ? `
          float ripples = 0.0;
          for (int i = 0; i < ${rippleBoats.length}; ++i) {
            vec4 boat = waterBoats[i];
            vec2 d = p - boat.xy;
            if (dot(d, d) > 35.0) continue;
            float r = length(vec2(dot(d, vec2(boat.w, -boat.z)), dot(d, boat.zw) * 0.55));
            float ring = smoothstep(0.78, 0.98, cos(5.6 * r - 2.0 * waterPhase + float(i)));
            float fade = smoothstep(0.48, 0.92, r) * (1.0 - smoothstep(1.7, 3.2, r));
            ripples = max(ripples, ring * fade);
          }
          color = mix(color, vec3(0.43, 0.71, 0.73), 0.45 * ripples);
          ` : ''}
        }
        ${coast ? `
        if (shore > -4.0 && mask.r > 0.5) {
          float along = dot(p, vec2(0.51, 0.99));
          float tide = 0.08 - 1.0 * cos(waterPhase + along * 0.10);
          float wash = shore - tide + 0.12 * sin(along * 1.8);
          float lace = smoothstep(-0.72, 0.56, sin(along * 2.1 + waterPhase) + 0.37 * sin(along * 6.3));
          float foam = (1.0 - smoothstep(0.06, 0.30, abs(wash))) * lace;
          float wet = smoothstep(-0.1, 0.24, shore) * (1.0 - smoothstep(0.06, 0.56, wash));
          float roll = pow(0.5 + 0.5 * sin(-shore * 2.7 + 3.0 * waterPhase + 0.4 * sin(along)), 7.0);
          roll *= (1.0 - smoothstep(2.4, 4.0, -shore)) * smoothstep(0.3, 1.4, -wash) * lace;
          color = mix(color, base * vec3(0.60, 0.75, 0.82), wet * 0.85);
          color = mix(color, vec3(0.72, 0.88, 0.83), max(foam * 0.92, roll * 0.65));
        }
        ` : ''}
        return color;
      }
    ` + shader.fragmentShader.replace('#include <map_fragment>', /* glsl */ `
      #include <map_fragment>
      diffuseColor.rgb = waterColor(diffuseColor.rgb, vMapUv);
    `);
  };

  return update;
}
