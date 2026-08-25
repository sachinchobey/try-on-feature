import { Injectable, signal, OnDestroy } from '@angular/core';
import { FacePose, Point3D } from '../models/vto.models';

declare var FaceMesh: any;

@Injectable({
  providedIn: 'root'
})
export class FaceTrackingService implements OnDestroy {
  readonly facePose = signal<FacePose | null>(null);
  readonly isTracking = signal<boolean>(false);
  readonly trackingConfidence = signal<number>(0);
  readonly fps = signal<number>(0);

  private faceMeshEngine: any = null;
  private animFrameId: number | null = null;
  private isInitializing = false;

  private lastFrameTimestamp = performance.now();
  private frameCount = 0;
  private fpsTimer = performance.now();

  constructor() {}

  async initializeFaceMesh(): Promise<boolean> {
    if (this.faceMeshEngine) return true;
    if (this.isInitializing) return false;

    this.isInitializing = true;
    try {
      // Check for globally loaded FaceMesh or import package dynamically
      let FaceMeshClass = (window as any).FaceMesh;

      if (!FaceMeshClass) {
        const mpModule = await import('@mediapipe/face_mesh');
        FaceMeshClass = mpModule.FaceMesh || (window as any).FaceMesh;
      }

      if (!FaceMeshClass) {
        throw new Error('MediaPipe FaceMesh library failed to load.');
      }

      this.faceMeshEngine = new FaceMeshClass({
        locateFile: (file: string) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
        }
      });

      this.faceMeshEngine.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true, // Provides 478 landmarks including iris / pupils
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      this.faceMeshEngine.onResults((results: any) => this.onFaceMeshResults(results));
      this.isInitializing = false;
      return true;
    } catch (error) {
      console.error('Failed to initialize FaceMesh:', error);
      this.isInitializing = false;
      return false;
    }
  }

  startTrackingLoop(videoElement: HTMLVideoElement): void {
    this.stopTrackingLoop();

    const processFrame = async () => {
      if (!videoElement || videoElement.paused || videoElement.ended) {
        this.animFrameId = requestAnimationFrame(processFrame);
        return;
      }

      // Measure FPS
      const now = performance.now();
      this.frameCount++;
      if (now - this.fpsTimer >= 1000) {
        this.fps.set(Math.round((this.frameCount * 1000) / (now - this.fpsTimer)));
        this.frameCount = 0;
        this.fpsTimer = now;
      }

      if (this.faceMeshEngine && videoElement.readyState >= 2) {
        try {
          await this.faceMeshEngine.send({ image: videoElement });
        } catch (err) {
          console.warn('Frame processing glitch:', err);
        }
      }

      this.animFrameId = requestAnimationFrame(processFrame);
    };

    this.animFrameId = requestAnimationFrame(processFrame);
  }

  stopTrackingLoop(): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.isTracking.set(false);
    this.facePose.set(null);
  }

  private onFaceMeshResults(results: any): void {
    if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
      this.isTracking.set(false);
      this.facePose.set(null);
      this.trackingConfidence.set(0);
      return;
    }

    const landmarks = results.multiFaceLandmarks[0];
    if (!landmarks || landmarks.length < 468) {
      this.isTracking.set(false);
      this.facePose.set(null);
      return;
    }

    // Key Landmark Indices in MediaPipe Face Mesh:
    // 6: Nose Bridge top between eyes
    // 1: Nose Tip
    // 468: Left Iris center (refineLandmarks: true) or fallback 33/133
    // 473: Right Iris center or fallback 362/263
    // 234: Left Temple
    // 454: Right Temple

    const getLandmark = (idx: number): Point3D => {
      const lm = landmarks[idx] || landmarks[0];
      return { x: lm.x, y: lm.y, z: lm.z };
    };

    // Stable Eye Midpoints using rigid skeletal eye corners (33 & 133 for left eye, 362 & 263 for right eye)
    const p33 = getLandmark(33);
    const p133 = getLandmark(133);
    const p362 = getLandmark(362);
    const p263 = getLandmark(263);

    // Left Eye center (screen left)
    const leftEye = this.midpoint(p33, p133);
    // Right Eye center (screen right)
    const rightEye = this.midpoint(p362, p263);

    const noseBridge = getLandmark(168) || getLandmark(6);
    const noseTip = getLandmark(1);
    const leftTemple = getLandmark(234);
    const rightTemple = getLandmark(454);

    // Compute Interpupillary Distance (PD) in screen space
    const dx = (rightEye.x - leftEye.x);
    const dy = (rightEye.y - leftEye.y);
    const dz = (rightEye.z - leftEye.z);
    const pdNorm = Math.sqrt(dx * dx + dy * dy + dz * dz);
    
    // Scale normalized to screen & estimated physical mm (typical eye distance ~63mm)
    const pdPx = pdNorm * 1280;
    const pdMm = Math.round(pdNorm * 440);

    // Accurate Head Rotation Telemetry (in radians)
    // Roll: head tilt side-to-side (0 when level)
    const roll = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
    
    // Yaw: head turn left-to-right (0 when facing straight)
    const yaw = Math.atan2(rightEye.z - leftEye.z, rightEye.x - leftEye.x);

    // Pitch: head tilt up-to-down (0 when facing straight)
    const pitch = Math.atan2(noseTip.z - noseBridge.z, noseTip.y - noseBridge.y);

    // Bounding Box
    let minX = 1, minY = 1, maxX = 0, maxY = 0;
    landmarks.forEach((lm: any) => {
      if (lm.x < minX) minX = lm.x;
      if (lm.y < minY) minY = lm.y;
      if (lm.x > maxX) maxX = lm.x;
      if (lm.y > maxY) maxY = lm.y;
    });

    const pose: FacePose = {
      detected: true,
      noseBridge,
      leftEye,
      rightEye,
      noseTip,
      leftTemple,
      rightTemple,
      pdPx,
      pdMm: Math.max(54, Math.min(74, pdMm)), // Clamp to realistic human range (54-74mm)
      rotation: { yaw, pitch, roll },
      bounds: {
        minX,
        minY,
        maxX,
        maxY,
        width: maxX - minX,
        height: maxY - minY
      },
      confidence: 0.95,
      landmarksCount: landmarks.length
    };

    this.facePose.set(pose);
    this.isTracking.set(true);
    this.trackingConfidence.set(0.95);
  }

  private midpoint(p1: Point3D, p2: Point3D): Point3D {
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
      z: (p1.z + p2.z) / 2
    };
  }

  ngOnDestroy(): void {
    this.stopTrackingLoop();
    if (this.faceMeshEngine && typeof this.faceMeshEngine.close === 'function') {
      try {
        this.faceMeshEngine.close();
      } catch (e) {
        console.warn('FaceMesh engine close error:', e);
      }
    }
  }
}
