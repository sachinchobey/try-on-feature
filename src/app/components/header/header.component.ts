import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebcamService } from '../../core/services/webcam.service';
import { FaceTrackingService } from '../../core/services/face-tracking.service';
import { CatalogService } from '../../core/services/catalog.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="w-full bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/80 sticky top-0 z-40 px-4 lg:px-8 py-3 transition-all">
      <div class="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        <!-- Brand Logo & Badge -->
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20 ring-1 ring-white/20">
            <svg class="w-6 h-6 text-slate-950 stroke-current stroke-2" fill="none" viewBox="0 0 24 24">
              <circle cx="6" cy="12" r="4"/>
              <circle cx="18" cy="12" r="4"/>
              <path d="M10 12h4" stroke-linecap="round"/>
            </svg>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="font-heading font-extrabold text-xl tracking-tight text-white">LENSKART</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/30">VTO 3D</span>
            </div>
            <p class="text-xs text-slate-400 font-medium">Real-Time AR Glasses Try-On Studio</p>
          </div>
        </div>

        <!-- Live Status Indicators -->
        <div class="hidden md:flex items-center gap-3">
          <!-- Tracking Status -->
          <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/60 border border-slate-700/50 text-xs font-medium">
            <span class="relative flex h-2 w-2">
              <span [class]="trackingService.isTracking() ? 'animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75' : 'hidden'"></span>
              <span [class]="'relative inline-flex rounded-full h-2 w-2 ' + (trackingService.isTracking() ? 'bg-teal-400' : 'bg-amber-400')"></span>
            </span>
            <span [class]="trackingService.isTracking() ? 'text-teal-300' : 'text-amber-300'">
              {{ trackingService.isTracking() ? 'Face Locked' : 'Searching Face' }}
            </span>
          </div>

          <!-- FPS Counter -->
          <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800/60 border border-slate-700/50 text-xs font-semibold text-slate-300">
            <svg class="w-3.5 h-3.5 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
            <span>{{ trackingService.fps() }} FPS</span>
          </div>

          <!-- PD Metric Pill -->
          @if (trackingService.facePose()?.pdMm; as pd) {
            <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-950/40 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
              <span>PD: {{ pd }} mm</span>
            </div>
          }
        </div>

        <!-- Quick Action Buttons -->
        <div class="flex items-center gap-2">
          <!-- Toggle Fine Tuning Drawer -->
          <button 
            (click)="toggleControls.emit()"
            class="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 text-xs font-semibold flex items-center gap-2 transition-all active:scale-95 shadow-sm">
            <svg class="w-4 h-4 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/>
            </svg>
            <span class="hidden sm:inline">Adjust Fit</span>
          </button>

          <!-- Snapshot Capture Button -->
          <button 
            (click)="triggerSnapshot.emit()"
            class="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-teal-500/25 active:scale-95">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 9a2 2 0 012-2h0.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            <span>Snapshot</span>
          </button>
        </div>

      </div>
    </header>
  `
})
export class HeaderComponent {
  webcamService = inject(WebcamService);
  trackingService = inject(FaceTrackingService);
  catalogService = inject(CatalogService);

  @Output() toggleControls = new EventEmitter<void>();
  @Output() triggerSnapshot = new EventEmitter<void>();
}
