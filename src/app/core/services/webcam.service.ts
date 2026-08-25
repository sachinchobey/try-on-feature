import { Injectable, signal, OnDestroy } from '@angular/core';
import { CameraStatus } from '../models/vto.models';

@Injectable({
  providedIn: 'root'
})
export class WebcamService implements OnDestroy {
  readonly status = signal<CameraStatus>('idle');
  readonly errorMessage = signal<string | null>(null);
  readonly availableDevices = signal<MediaDeviceInfo[]>([]);
  readonly currentFacingMode = signal<'user' | 'environment'>('user');

  private currentStream: MediaStream | null = null;

  constructor() {
    this.enumerateDevices();
  }

  async enumerateDevices(): Promise<void> {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter(device => device.kind === 'videoinput');
      this.availableDevices.set(videoInputs);
    } catch (err) {
      console.warn('Could not enumerate media devices:', err);
    }
  }

  async startCamera(videoElement: HTMLVideoElement, facingMode: 'user' | 'environment' = 'user'): Promise<MediaStream | null> {
    this.status.set('requesting');
    this.errorMessage.set(null);
    this.stopCameraStream();

    const constraints: MediaStreamConstraints = {
      audio: false,
      video: {
        facingMode: facingMode,
        width: { ideal: 1280, max: 1920 },
        height: { ideal: 720, max: 1080 },
        frameRate: { ideal: 60, max: 60 }
      }
    };

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Webcam access is not supported by your browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.currentStream = stream;
      this.currentFacingMode.set(facingMode);

      videoElement.srcObject = stream;
      await videoElement.play();

      this.status.set('active');
      await this.enumerateDevices();
      return stream;
    } catch (error: any) {
      console.error('Camera initialization error:', error);
      
      let msg = 'Failed to access camera.';
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        this.status.set('denied');
        msg = 'Camera access was denied. Please grant permission in browser settings.';
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        this.status.set('error');
        msg = 'No camera device found on this device.';
      } else {
        this.status.set('error');
        msg = error.message || 'An error occurred while attempting to open your camera.';
      }
      this.errorMessage.set(msg);
      return null;
    }
  }

  async toggleFacingMode(videoElement: HTMLVideoElement): Promise<MediaStream | null> {
    const nextMode = this.currentFacingMode() === 'user' ? 'environment' : 'user';
    return this.startCamera(videoElement, nextMode);
  }

  stopCameraStream(): void {
    if (this.currentStream) {
      this.currentStream.getTracks().forEach(track => {
        track.stop();
      });
      this.currentStream = null;
    }
  }

  captureCombinedSnapshot(videoElement: HTMLVideoElement, overlayCanvas: HTMLCanvasElement): string | null {
    if (!videoElement || videoElement.readyState < 2) return null;

    const width = videoElement.videoWidth || 1280;
    const height = videoElement.videoHeight || 720;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = width;
    exportCanvas.height = height;

    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return null;

    // Apply horizontal mirror transformation for both video AND 3D canvas overlay
    ctx.save();
    ctx.translate(width, 0);
    ctx.scale(-1, 1);

    // 1. Draw video frame
    ctx.drawImage(videoElement, 0, 0, width, height);

    // 2. Draw 3D Three.js overlay canvas inside the same mirrored coordinate space
    ctx.drawImage(overlayCanvas, 0, 0, width, height);

    ctx.restore();

    // 3. Add Lenskart Branding Watermark (Unmirrored)
    ctx.fillStyle = 'rgba(11, 19, 43, 0.85)';
    ctx.beginPath();
    ctx.roundRect(width - 250, height - 64, 230, 48, 14);
    ctx.fill();

    ctx.fillStyle = '#00BAC6';
    ctx.font = '700 16px Outfit, sans-serif';
    ctx.fillText('LENSKART', width - 235, height - 35);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 13px Outfit, sans-serif';
    ctx.fillText('VTO Studio Try-On', width - 148, height - 35);

    return exportCanvas.toDataURL('image/png');
  }

  ngOnDestroy(): void {
    this.stopCameraStream();
  }
}
