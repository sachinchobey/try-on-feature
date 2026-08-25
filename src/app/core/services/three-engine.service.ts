import { Injectable, OnDestroy, signal } from '@angular/core';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EyewearItem, FacePose, VtoSettings } from '../models/vto.models';

@Injectable({
  providedIn: 'root'
})
export class ThreeEngineService implements OnDestroy {
  readonly isLoaded = signal<boolean>(false);
  readonly loadingProgress = signal<number>(0);
  readonly errorMessage = signal<string | null>(null);

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private glassesGroup: THREE.Group = new THREE.Group();
  
  private currentFrameMesh: THREE.Object3D | null = null;
  private frameMaterials: THREE.MeshStandardMaterial[] = [];
  private lensMaterials: THREE.MeshPhysicalMaterial[] = [];

  private gltfLoader: GLTFLoader = new GLTFLoader();
  private canvasElement!: HTMLCanvasElement;
  private isInitialized = false;

  // Smoothed target variables for Lerp (anti-jitter filter)
  private targetPosition = new THREE.Vector3();
  private targetRotation = new THREE.Euler();
  private targetScale = new THREE.Vector3(1, 1, 1);

  constructor() {}

  initEngine(canvas: HTMLCanvasElement): void {
    this.canvasElement = canvas;

    const width = canvas.clientWidth || 1280;
    const height = canvas.clientHeight || 720;

    // 1. Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvasElement,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    // 2. Scene
    this.scene = new THREE.Scene();

    // 3. Camera (fov 45 matches typical webcams at 1m distance)
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(0, 0, 500);

    // 4. Lighting System
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight.position.set(100, 300, 400);
    this.scene.add(dirLight);

    const fillLight = new THREE.PointLight(0x00BAC6, 1.5, 600);
    fillLight.position.set(-200, -100, 300);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xFFB703, 1.0);
    rimLight.position.set(-300, 200, -100);
    this.scene.add(rimLight);

    // 5. Glasses Group Container
    this.scene.add(this.glassesGroup);
    this.glassesGroup.visible = false;

    this.isInitialized = true;
    this.render();
  }

  resizeViewport(width: number, height: number): void {
    if (!this.isInitialized) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  async loadEyewearModel(item: EyewearItem, settings: VtoSettings): Promise<void> {
    this.isLoaded.set(false);
    this.loadingProgress.set(10);
    this.errorMessage.set(null);

    // Remove existing mesh
    if (this.currentFrameMesh) {
      this.glassesGroup.remove(this.currentFrameMesh);
      this.disposeObject(this.currentFrameMesh);
      this.currentFrameMesh = null;
    }
    this.frameMaterials = [];
    this.lensMaterials = [];

    try {
      if (item.modelUrl && item.style === 'gltf') {
        // Load GLTF / GLB 3D model asset
        await this.loadGLTFModel(item.modelUrl);
      } else {
        // Generate Procedural 3D Eyewear Mesh (Aviator, Wayfarer, Round, CatEye, Cyberpunk)
        this.currentFrameMesh = this.generateProceduralGlasses(item.style);
        this.glassesGroup.add(this.currentFrameMesh);
      }

      // Apply initial colors and lens tints
      this.applyCustomization(item, settings);
      this.isLoaded.set(true);
      this.loadingProgress.set(100);
    } catch (err: any) {
      console.error('Error loading eyewear model:', err);
      // Fallback to Procedural Aviator
      this.currentFrameMesh = this.generateProceduralGlasses('aviator');
      this.glassesGroup.add(this.currentFrameMesh);
      this.applyCustomization(item, settings);
      this.isLoaded.set(true);
      this.loadingProgress.set(100);
    }
  }

  private loadGLTFModel(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        url,
        (gltf) => {
          this.currentFrameMesh = gltf.scene;

          // Traverse model to collect frame & lens materials
          this.currentFrameMesh.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              if (mesh.name.toLowerCase().includes('lens')) {
                this.lensMaterials.push(mesh.material as THREE.MeshPhysicalMaterial);
              } else {
                this.frameMaterials.push(mesh.material as THREE.MeshStandardMaterial);
              }
            }
          });

          this.glassesGroup.add(this.currentFrameMesh);
          resolve();
        },
        (xhr) => {
          if (xhr.lengthComputable) {
            const percent = Math.round((xhr.loaded / xhr.total) * 100);
            this.loadingProgress.set(percent);
          }
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  applyCustomization(item: EyewearItem, settings: VtoSettings): void {
    if (!this.currentFrameMesh) return;

    const selectedColor = item.availableColors.find(c => c.id === settings.selectedColorId) || item.availableColors[0];
    const selectedTint = item.lensTints.find(t => t.id === settings.selectedTintId) || item.lensTints[0];

    // Frame material update
    const frameHex = parseInt((selectedColor?.hex || '#00BAC6').replace('#', '0x'));
    const metallic = selectedColor?.metallic ?? 0.8;
    const roughness = selectedColor?.roughness ?? 0.2;

    this.frameMaterials.forEach(mat => {
      mat.color.setHex(frameHex);
      mat.metalness = metallic;
      mat.roughness = roughness;
      mat.needsUpdate = true;
    });

    // Lens material update
    const lensHex = parseInt((selectedTint?.colorHex || '#00BAC6').replace('#', '0x'));
    const opacity = selectedTint?.opacity ?? 0.4;

    this.lensMaterials.forEach(mat => {
      mat.color.setHex(lensHex);
      mat.opacity = opacity;
      mat.transparent = true;
      if ('transmission' in mat) {
        (mat as THREE.MeshPhysicalMaterial).transmission = selectedTint?.transmission ?? 0.9;
        (mat as THREE.MeshPhysicalMaterial).ior = 1.52; // Crown glass index of refraction
      }
      mat.needsUpdate = true;
    });
  }

  updatePose(pose: FacePose | null, settings: VtoSettings, canvasWidth: number, canvasHeight: number): void {
    if (!pose || !pose.detected || !this.isInitialized) {
      this.glassesGroup.visible = false;
      return;
    }

    this.glassesGroup.visible = true;

    // Helper to convert MediaPipe landmark to Three.js space
    // Canvas has CSS transform scaleX(-1), so Three.js X = (0.5 - x) * canvasWidth
    const toThreePos = (p: { x: number; y: number; z: number }): THREE.Vector3 => {
      return new THREE.Vector3(
        (p.x - 0.5) * canvasWidth,
        (0.5 - p.y) * canvasHeight,
        -p.z * canvasWidth
      );
    };

    const posLeftEye = toThreePos(pose.leftEye);
    const posRightEye = toThreePos(pose.rightEye);
    const posNoseBridge = toThreePos(pose.noseBridge);
    const posLeftTemple = toThreePos(pose.leftTemple);
    const posRightTemple = toThreePos(pose.rightTemple);

    // 1. Position Anchor: Midpoint between eyes
    const eyeCenter = new THREE.Vector3()
      .addVectors(posLeftEye, posRightEye)
      .multiplyScalar(0.5);

    const templeCenter = new THREE.Vector3()
      .addVectors(posLeftTemple, posRightTemple)
      .multiplyScalar(0.5);

    // Position target with fine-tune user offsets
    this.targetPosition.set(
      eyeCenter.x + settings.offsetX,
      eyeCenter.y + settings.offsetY - 2, // sitting right on eye line / nose top
      eyeCenter.z + settings.offsetZ
    );

    // 2. 3D Basis Vectors Matrix Transformation using Eye-to-Ear Vector
    // Vector Right (X): Left Eye -> Right Eye
    const vRight = new THREE.Vector3().subVectors(posRightEye, posLeftEye).normalize();

    // Vector Back (-Z): Eye Center -> Temple Center (points from eyes back to ears)
    const vBack = new THREE.Vector3().subVectors(templeCenter, eyeCenter).normalize();
    // Vector Forward (Z): Points out of face towards camera
    const vForward = vBack.clone().negate();

    // Vector Up (Y): Cross product Forward x Right (points UP along forehead)
    const vUp = new THREE.Vector3().crossVectors(vForward, vRight).normalize();

    // Re-orthogonalize Forward vector for pure 3D basis
    vForward.crossVectors(vRight, vUp).normalize();

    // Construct 3D Rotation Matrix & Target Quaternion
    const rotationMatrix = new THREE.Matrix4();
    rotationMatrix.makeBasis(vRight, vUp, vForward);

    const targetQuaternion = new THREE.Quaternion();
    targetQuaternion.setFromRotationMatrix(rotationMatrix);

    // 3. Scale calculation based on 3D eye distance (pd3D / 64 for fuller face coverage)
    const pd3D = posLeftEye.distanceTo(posRightEye);
    const baseScale = (pd3D / 64) * settings.scaleMultiplier;
    this.targetScale.set(baseScale, baseScale, baseScale);

    // 4. Smooth Liquid Lerp & Quaternion Slerp (Anti-Jitter filter at 60 FPS)
    const lerpFactor = 0.35;
    this.glassesGroup.position.lerp(this.targetPosition, lerpFactor);
    this.glassesGroup.quaternion.slerp(targetQuaternion, lerpFactor);
    this.glassesGroup.scale.lerp(this.targetScale, lerpFactor);
  }

  private render = (): void => {
    if (!this.isInitialized) return;
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.render);
  };

  /**
   * Procedural 3D Eyewear Generator for Instant High-Quality Render
   */
  private generateProceduralGlasses(style: 'aviator' | 'wayfarer' | 'round' | 'cat_eye' | 'cyberpunk' | 'gltf'): THREE.Group {
    const group = new THREE.Group();

    // Standard frame material
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1E293B,
      metalness: 0.85,
      roughness: 0.15
    });
    this.frameMaterials.push(frameMat);

    // Transparent lens material
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x00BAC6,
      transparent: true,
      opacity: 0.35,
      roughness: 0.05,
      metalness: 0.1,
      transmission: 0.9,
      ior: 1.5
    });
    this.lensMaterials.push(lensMat);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xFFB703,
      metalness: 0.95,
      roughness: 0.1
    });

    // Helper for hollow extruded rim geometries
    const createHollowRimGeo = (w: number, h: number, thick: number, radius: number, depth: number) => {
      const shape = new THREE.Shape();
      const hw = w / 2, hh = h / 2, r = radius;

      // Outer rounded rect
      shape.moveTo(-hw + r, -hh);
      shape.lineTo(hw - r, -hh);
      shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
      shape.lineTo(hw, hh - r);
      shape.quadraticCurveTo(hw, hh, hw - r, hh);
      shape.lineTo(-hw + r, hh);
      shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
      shape.lineTo(-hw, -hh + r);
      shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

      // Inner hollow cutout
      const hole = new THREE.Path();
      const iw = hw - thick, ih = hh - thick, ir = Math.max(1, r - thick / 2);
      hole.moveTo(-iw + ir, -ih);
      hole.quadraticCurveTo(-iw, -ih, -iw, -ih + ir);
      hole.lineTo(-iw, ih - ir);
      hole.quadraticCurveTo(-iw, ih, -iw + ir, ih);
      hole.lineTo(iw - ir, ih);
      hole.quadraticCurveTo(iw, ih, iw - ir, ih - ir);
      hole.lineTo(iw, -ih + ir);
      hole.quadraticCurveTo(iw, -ih, iw - ir, -ih);
      hole.lineTo(-iw + ir, -ih);

      shape.holes.push(hole);

      return new THREE.ExtrudeGeometry(shape, {
        depth: depth,
        bevelEnabled: true,
        bevelThickness: 1,
        bevelSize: 1,
        bevelSegments: 2
      });
    };

    if (style === 'aviator') {
      // Classic Teardrop Aviators
      const leftRim = new THREE.Mesh(new THREE.TorusGeometry(32, 2.2, 16, 32), frameMat);
      leftRim.position.set(-42, 0, 0);
      leftRim.scale.set(1.1, 0.95, 1);
      group.add(leftRim);

      const rightRim = new THREE.Mesh(new THREE.TorusGeometry(32, 2.2, 16, 32), frameMat);
      rightRim.position.set(42, 0, 0);
      rightRim.scale.set(1.1, 0.95, 1);
      group.add(rightRim);

      // Lenses
      const leftLens = new THREE.Mesh(new THREE.CircleGeometry(31, 32), lensMat);
      leftLens.position.set(-42, 0, 0.5);
      leftLens.scale.set(1.1, 0.95, 1);
      group.add(leftLens);

      const rightLens = new THREE.Mesh(new THREE.CircleGeometry(31, 32), lensMat);
      rightLens.position.set(42, 0, 0.5);
      rightLens.scale.set(1.1, 0.95, 1);
      group.add(rightLens);

      // Double Bridge
      const topBridge = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 30), goldMat);
      topBridge.rotation.z = Math.PI / 2;
      topBridge.position.set(0, 16, 0);
      group.add(topBridge);

      const botBridge = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 24), goldMat);
      botBridge.rotation.z = Math.PI / 2;
      botBridge.position.set(0, 6, 0);
      group.add(botBridge);

      // Temples extending back along -Z at eye line (y = 0)
      const leftTemple = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.2, 110), frameMat);
      leftTemple.rotation.x = Math.PI / 2;
      leftTemple.position.set(-76, 0, -55);
      group.add(leftTemple);

      const rightTemple = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.2, 110), frameMat);
      rightTemple.rotation.x = Math.PI / 2;
      rightTemple.position.set(76, 0, -55);
      group.add(rightTemple);

    } else if (style === 'wayfarer') {
      // Sleek Hollow Wayfarer Frame
      const rimGeo = createHollowRimGeo(58, 44, 5, 8, 4);

      const leftRim = new THREE.Mesh(rimGeo, frameMat);
      leftRim.position.set(-40, 0, -2);
      group.add(leftRim);

      const rightRim = new THREE.Mesh(rimGeo, frameMat);
      rightRim.position.set(40, 0, -2);
      group.add(rightRim);

      const leftLens = new THREE.Mesh(new THREE.PlaneGeometry(48, 34), lensMat);
      leftLens.position.set(-40, 0, 0.5);
      group.add(leftLens);

      const rightLens = new THREE.Mesh(new THREE.PlaneGeometry(48, 34), lensMat);
      rightLens.position.set(40, 0, 0.5);
      group.add(rightLens);

      const bridge = new THREE.Mesh(new THREE.BoxGeometry(22, 6, 4), frameMat);
      bridge.position.set(0, 10, 0);
      group.add(bridge);

      // Temples extending back along -Z at eye line (y = 0)
      const leftTemple = new THREE.Mesh(new THREE.BoxGeometry(4, 5, 110), frameMat);
      leftTemple.position.set(-72, 0, -55);
      group.add(leftTemple);

      const rightTemple = new THREE.Mesh(new THREE.BoxGeometry(4, 5, 110), frameMat);
      rightTemple.position.set(72, 0, -55);
      group.add(rightTemple);

    } else if (style === 'round') {
      // Retro Round Wireframe (Enlarged for full face fit)
      const leftRim = new THREE.Mesh(new THREE.TorusGeometry(34, 2.8, 16, 32), goldMat);
      leftRim.position.set(-42, 0, 0);
      group.add(leftRim);

      const rightRim = new THREE.Mesh(new THREE.TorusGeometry(34, 2.8, 16, 32), goldMat);
      rightRim.position.set(42, 0, 0);
      group.add(rightRim);

      const leftLens = new THREE.Mesh(new THREE.CircleGeometry(33, 32), lensMat);
      leftLens.position.set(-42, 0, 0.5);
      group.add(leftLens);

      const rightLens = new THREE.Mesh(new THREE.CircleGeometry(33, 32), lensMat);
      rightLens.position.set(42, 0, 0.5);
      group.add(rightLens);

      const bridge = new THREE.Mesh(new THREE.TorusGeometry(16, 2.0, 16, 16, Math.PI), goldMat);
      bridge.rotation.x = Math.PI / 2;
      bridge.position.set(0, 8, 0);
      group.add(bridge);

      // Temples extending back along -Z at eye line (y = 0)
      const leftTemple = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.1, 110), goldMat);
      leftTemple.rotation.x = Math.PI / 2;
      leftTemple.position.set(-76, 0, -55);
      group.add(leftTemple);

      const rightTemple = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.1, 110), goldMat);
      rightTemple.rotation.x = Math.PI / 2;
      rightTemple.position.set(76, 0, -55);
      group.add(rightTemple);

    } else if (style === 'cat_eye') {
      // Glamorous Cat Eye
      const leftRim = new THREE.Mesh(new THREE.TorusGeometry(32, 3.5, 16, 32), frameMat);
      leftRim.position.set(-42, 0, 0);
      leftRim.rotation.z = -Math.PI / 8;
      group.add(leftRim);

      const rightRim = new THREE.Mesh(new THREE.TorusGeometry(32, 3.5, 16, 32), frameMat);
      rightRim.position.set(42, 0, 0);
      rightRim.rotation.z = Math.PI / 8;
      group.add(rightRim);

      const leftLens = new THREE.Mesh(new THREE.CircleGeometry(29, 32), lensMat);
      leftLens.position.set(-42, 0, 0.5);
      leftLens.rotation.z = -Math.PI / 8;
      group.add(leftLens);

      const rightLens = new THREE.Mesh(new THREE.CircleGeometry(29, 32), lensMat);
      rightLens.position.set(42, 0, 0.5);
      rightLens.rotation.z = Math.PI / 8;
      group.add(rightLens);

      const bridge = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 22), frameMat);
      bridge.rotation.z = Math.PI / 2;
      bridge.position.set(0, 12, 0);
      group.add(bridge);

    } else {
      // Cyberpunk Shield Visor
      const visorGeo = new THREE.CylinderGeometry(85, 85, 46, 32, 1, true, -Math.PI / 3, (2 * Math.PI) / 3);
      const visor = new THREE.Mesh(visorGeo, lensMat);
      visor.position.set(0, 0, 0);
      group.add(visor);

      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 160), frameMat);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 24, 5);
      group.add(topBar);
    }

    return group;
  }

  private disposeObject(obj: THREE.Object3D): void {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach(m => m.dispose());
        } else if (mesh.material) {
          mesh.material.dispose();
        }
      }
    });
  }

  dispose(): void {
    this.isInitialized = false;
    if (this.currentFrameMesh) {
      this.disposeObject(this.currentFrameMesh);
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
  }

  ngOnDestroy(): void {
    this.dispose();
  }
}
