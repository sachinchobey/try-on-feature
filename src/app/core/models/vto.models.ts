export type CameraStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'error';

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface FacePose {
  detected: boolean;
  noseBridge: Point3D;
  leftEye: Point3D;
  rightEye: Point3D;
  noseTip: Point3D;
  leftTemple: Point3D;
  rightTemple: Point3D;
  pdPx: number;
  pdMm: number;
  rotation: {
    yaw: number;   // Turning head left/right
    pitch: number; // Tilting head up/down
    roll: number;  // Tilting head left/right side
  };
  bounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
  };
  confidence: number;
  landmarksCount: number;
}

export interface EyewearColor {
  id: string;
  name: string;
  hex: string;
  metallic: number;
  roughness: number;
}

export interface LensTint {
  id: string;
  name: string;
  colorHex: string;
  opacity: number;
  transmission: number;
}

export interface EyewearItem {
  id: string;
  name: string;
  brand: string;
  style: 'aviator' | 'wayfarer' | 'round' | 'cat_eye' | 'cyberpunk' | 'gltf';
  shape: string;
  price: number;
  rating: number;
  reviewsCount: number;
  tag?: 'Bestseller' | 'Trending' | 'New' | 'AR Exclusive';
  modelUrl?: string; // Optional GLTF / GLB model file URL
  availableColors: EyewearColor[];
  lensTints: LensTint[];
  defaultColorId: string;
  defaultTintId: string;
  recommendedFaceShape: string[];
  description: string;
}

export interface VtoSettings {
  scaleMultiplier: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  selectedColorId: string;
  selectedTintId: string;
  showLandmarksHUD: boolean;
  showFaceOvalGuide: boolean;
  showMetricsHUD: boolean;
  fps: number;
}
