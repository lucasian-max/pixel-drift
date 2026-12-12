import * as THREE from 'three';
import { buildCarModel } from './carModel';

/** A still showroom shot of the actual racing model, not separate menu art.
 * Render only on car/size changes; the menu reuses the retained pixel buffer.
 * Nothing here moves the live car or changes the race camera. */
export class MenuCarPreview {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-4, 4, 3, -3, 0.1, 40);
  private model: THREE.Group | null = null;
  private variant = -1;
  private width = 0;
  private height = 0;

  draw(ctx: CanvasRenderingContext2D, variant: number, x: number, y: number, w: number, h: number) {
    if (!this.renderer) {
      this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true });
      this.renderer.setPixelRatio(1);
      this.renderer.setClearColor(0x000000, 0);
      this.scene.add(new THREE.HemisphereLight(0xffffff, 0x6b7b91, 2.2));
      const key = new THREE.DirectionalLight(0xfff1d6, 2.5);
      key.position.set(-3, 8, 5);
      this.scene.add(key);
      this.camera.position.set(6, 5, 8);
      this.camera.lookAt(0, 0.4, 0);
    }
    let dirty = false;
    if (variant !== this.variant) {
      if (this.model) {
        this.scene.remove(this.model);
        const geometries = new Set<THREE.BufferGeometry>();
        const materials = new Set<THREE.Material>();
        this.model.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return;
          geometries.add(o.geometry);
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m);
        });
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
      }
      this.model = buildCarModel(variant);
      this.scene.add(this.model);
      this.variant = variant;
      dirty = true;
    }
    const width = Math.max(1, Math.round(w)), height = Math.max(1, Math.round(h));
    if (width !== this.width || height !== this.height) {
      this.renderer.setSize(width, height, false);
      const view = Math.max(3.8, 6.4 * height / width);
      this.camera.left = -view * width / height / 2;
      this.camera.right = -this.camera.left;
      this.camera.top = view / 2;
      this.camera.bottom = -view / 2;
      this.camera.updateProjectionMatrix();
      this.width = width; this.height = height;
      dirty = true;
    }
    if (dirty) this.renderer.render(this.scene, this.camera);
    ctx.drawImage(this.renderer.domElement, Math.round(x), Math.round(y), width, height);
  }
}
