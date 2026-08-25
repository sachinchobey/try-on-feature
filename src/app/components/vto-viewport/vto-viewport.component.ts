import { 
  Component, 
  ElementRef, 
  ViewChild, 
  AfterViewInit, 
  OnDestroy, 
  inject, 
  effect,
  HostListener
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebcamService } from '../../core/services/webcam.service';
import { FaceTrackingService } from '../../core/services/face-tracking.service';
import { ThreeEngineService } from '../../core/services/three-engine.service';
import { CatalogService } from '../../core/services/catalog.service';

@Component({
  selector: 'app-vto-viewport',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative w-full aspect-[4/3] md:aspect-[16/9] max-h-[70vh] rounded-3xl overflow-hidden glass-panel border border-slate-800 shadow-2xl flex items-center justify-center bg-slate-950/90 group">
      
      <!-- Video Element (Mirrored) -->
      <video 
        #videoElement 
        playsinline 
        muted 
        class="absolute inset-0 w-full h-full object-cover vto-mirror-layer transition-opacity duration-500"
        [class.opacity-0]="webcamService.status() !== 'active'"
        [class.opacity-100]="webcamService.status() === 'active'">
      </video>

      <!-- Three.js Overlay Canvas (Mirrored matching video) -->
      <canvas 
        #canvasElement 
        class="absolute inset-0 w-full h-full object-cover pointer-events-none vto-mirror-layer z-10">
      </canvas>

      <!-- Glassmorphic Face Oval Guide (Visible when tracking or guiding user position) -->
      @if (webcamService.status() === 'active' && catalogService.settings().showFaceOvalGuide) {
        <div class="absolute inset-0 pointer-events-none z-20 flex items-center justify-center transition-all duration-700">
          <div 
            [class]="'w-56 h-72 md:w-64 md:h-80 rounded-[50%] border-2 transition-all duration-500 flex flex-col items-center justify-between p-4 ' + 
            (trackingService.isTracking() ? 'border-teal-400/40 bg-teal-500/5 shadow-[0_0_30px_rgba(0,186,198,0.15)]' : 'border-amber-400/50 bg-amber-500/5 animate-pulse')">
            <span class="text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur text-slate-300 border border-slate-700/60 mt-2">
              {{ trackingService.isTracking() ? 'Face Aligned' : 'Position Face in Oval' }}
            </span>

            <!-- Crosshair markers -->
            <div class="w-full flex justify-between px-2 text-slate-500 opacity-60 text-xs font-mono">
              <span>+</span>
              <span>+</span>
            </div>

            <span class="text-[10px] text-slate-400 font-mono mb-2">LENSKART AR VTO v19</span>
          </div>
        </div>
      }

      <!-- Real-Time Metrics HUD Overlay -->
      @if (webcamService.status() === 'active' && catalogService.settings().showMetricsHUD && trackingService.facePose(); as pose) {
        <div class="absolute top-4 left-4 z-30 pointer-events-none flex flex-col gap-1.5 p-3 rounded-2xl bg-slate-900/75 backdrop-blur-md border border-slate-800/80 text-[11px] font-mono text-slate-300 shadow-lg">
          <div class="flex items-center justify-between gap-4 font-semibold text-teal-400 border-b border-slate-800 pb-1">
            <span>AR POSE TELEMETRY</span>
            <span class="w-2 h-2 rounded-full bg-teal-400 animate-ping"></span>
          </div>
          <div class="grid grid-cols-2 gap-x-4 gap-y-0.5 pt-0.5">
            <span class="text-slate-400">Yaw:</span>
            <span class="text-right text-cyan-300 font-bold">{{ (pose.rotation.yaw * 57.2958) | number:'1.1-1' }}°</span>
            <span class="text-slate-400">Pitch:</span>
            <span class="text-right text-cyan-300 font-bold">{{ (pose.rotation.pitch * 57.2958) | number:'1.1-1' }}°</span>
            <span class="text-slate-400">Roll:</span>
            <span class="text-right text-cyan-300 font-bold">{{ (pose.rotation.roll * 57.2958) | number:'1.1-1' }}°</span>
            <span class="text-slate-400">PD Est:</span>
            <span class="text-right text-emerald-400 font-bold">{{ pose.pdMm }} mm</span>
          </div>
        </div>
      }

      <!-- Top Right Floating Action Controls -->
      @if (webcamService.status() === 'active') {
        <div class="absolute top-4 right-4 z-30 flex items-center gap-2">
          <!-- Flip Camera Button -->
          <button 
            (click)="toggleCamera()"
            title="Switch Front/Back Camera"
            class="p-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-700/80 backdrop-blur-md transition-all active:scale-95 shadow-lg">
            <svg class="w-4 h-4 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
          </button>
        </div>
      }

      <!-- Camera Loading / Permission Request Overlay -->
      @if (webcamService.status() === 'idle' || webcamService.status() === 'requesting') {
        <div class="absolute inset-0 z-40 bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center">
          <div class="relative w-20 h-20 mb-6 flex items-center justify-center">
            <div class="absolute inset-0 rounded-full border-4 border-teal-500/20 border-t-teal-400 animate-spin"></div>
            <svg class="w-8 h-8 text-teal-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
            </svg>
          </div>
          <h3 class="text-xl font-heading font-bold text-white mb-2">Accessing HD Camera</h3>
          <p class="text-sm text-slate-400 max-w-md mb-6">
            Please allow camera permissions when prompted to enable real-time 3D eyewear fitting.
          </p>
          <button 
            (click)="startCameraStream()"
            class="px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-sm shadow-xl shadow-teal-500/20 transition-all active:scale-95">
            Enable Camera
          </button>
        </div>
      }

      <!-- Camera Denied / Error Fallback Screen -->
      @if (webcamService.status() === 'denied' || webcamService.status() === 'error') {
        <div class="absolute inset-0 z-40 bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center">
          <div class="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-4 shadow-lg shadow-red-500/10">
            <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/>
            </svg>
          </div>
          <h3 class="text-xl font-heading font-bold text-white mb-2">Camera Access Unavailable</h3>
          <p class="text-sm text-slate-400 max-w-md mb-6">
            {{ webcamService.errorMessage() || 'Unable to access your webcam stream. Please check browser permission settings.' }}
          </p>
          <div class="flex items-center gap-3">
            <button 
              (click)="startCameraStream()"
              class="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition-all active:scale-95">
              Retry Camera Permission
            </button>
          </div>
        </div>
      }

      <!-- 3D Glasses Loading Progress Bar -->
      @if (!threeService.isLoaded() && webcamService.status() === 'active') {
        <div class="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full bg-slate-900/90 border border-slate-700/80 backdrop-blur-md flex items-center gap-3 text-xs text-slate-300 shadow-xl">
          <div class="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
          <span>Rendering 3D Eyewear Model...</span>
        </div>
      }

    </div>
  `
})
export class VtoViewportComponent implements AfterViewInit, OnDestroy {
  @ViewChild('videoElement') videoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement') canvasRef!: ElementRef<HTMLCanvasElement>;

  webcamService = inject(WebcamService);
  trackingService = inject(FaceTrackingService);
  threeService = inject(ThreeEngineService);
  catalogService = inject(CatalogService);

  private poseEffect = effect(() => {
    const pose = this.trackingService.facePose();
    const settings = this.catalogService.settings();
    
    if (this.canvasRef?.nativeElement) {
      const canvas = this.canvasRef.nativeElement;
      this.threeService.updatePose(pose, settings, canvas.clientWidth, canvas.clientHeight);
    }
  });

  private catalogEffect = effect(async () => {
    const activeItem = this.catalogService.activeItem();
    const settings = this.catalogService.settings();

    if (activeItem) {
      await this.threeService.loadEyewearModel(activeItem, settings);
    }
  });

  private settingsCustomizationEffect = effect(() => {
    const activeItem = this.catalogService.activeItem();
    const settings = this.catalogService.settings();
    if (activeItem) {
      this.threeService.applyCustomization(activeItem, settings);
    }
  });

  async ngAfterViewInit(): Promise<void> {
    const canvas = this.canvasRef.nativeElement;
    this.threeService.initEngine(canvas);

    // Initialize MediaPipe FaceMesh
    await this.trackingService.initializeFaceMesh();

    // Start Webcam Stream
    await this.startCameraStream();
  }

  async startCameraStream(): Promise<void> {
    const video = this.videoRef.nativeElement;
    const stream = await this.webcamService.startCamera(video, 'user');
    
    if (stream) {
      this.trackingService.startTrackingLoop(video);
    }
  }

  async toggleCamera(): Promise<void> {
    const video = this.videoRef.nativeElement;
    const stream = await this.webcamService.toggleFacingMode(video);
    if (stream) {
      this.trackingService.startTrackingLoop(video);
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.canvasRef?.nativeElement) {
      const canvas = this.canvasRef.nativeElement;
      this.threeService.resizeViewport(canvas.clientWidth, canvas.clientHeight);
    }
  }

  ngOnDestroy(): void {
    this.trackingService.stopTrackingLoop();
    this.webcamService.stopCameraStream();
    this.threeService.dispose();
  }
}
