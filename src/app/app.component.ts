import { Component, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './components/header/header.component';
import { VtoViewportComponent } from './components/vto-viewport/vto-viewport.component';
import { FrameCatalogComponent } from './components/frame-catalog/frame-catalog.component';
import { VtoControlsComponent } from './components/vto-controls/vto-controls.component';
import { SnapshotModalComponent } from './components/snapshot-modal/snapshot-modal.component';
import { WebcamService } from './core/services/webcam.service';
import { CatalogService } from './core/services/catalog.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    VtoViewportComponent,
    FrameCatalogComponent,
    VtoControlsComponent,
    SnapshotModalComponent
  ],
  template: `
    <div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative selection:bg-teal-500 selection:text-slate-950">
      
      <!-- Lenskart Studio Header -->
      <app-header 
        (toggleControls)="isControlsOpen = !isControlsOpen"
        (triggerSnapshot)="takeSnapshot()">
      </app-header>

      <!-- Main Application Container -->
      <main class="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 lg:py-8 space-y-8">
        
        <!-- Top Section: VTO Viewport & Active Product Spotlight -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <!-- AR Viewport (Left/Center 7 cols) -->
          <div class="lg:col-span-7 w-full">
            <app-vto-viewport #viewportComp></app-vto-viewport>
          </div>

          <!-- Active Eyewear Spotlight & Feature Specs (Right 5 cols) -->
          <div class="lg:col-span-5 w-full space-y-6">
            @if (catalogService.activeItem(); as active) {
              <div class="glass-panel p-6 rounded-3xl border border-slate-800 space-y-5 shadow-2xl relative overflow-hidden">
                <!-- Background Accent Glow -->
                <div class="absolute -top-24 -right-24 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

                <div class="flex items-center justify-between">
                  <span class="text-xs font-heading font-extrabold uppercase tracking-widest text-teal-400">
                    {{ active.brand }}
                  </span>
                  <span class="text-2xl font-heading font-extrabold text-white">₹{{ active.price }}</span>
                </div>

                <h1 class="text-2xl lg:text-3xl font-heading font-extrabold text-white tracking-tight leading-snug">
                  {{ active.name }}
                </h1>

                <p class="text-xs lg:text-sm text-slate-300 leading-relaxed">
                  {{ active.description }}
                </p>

                <!-- AR Specs Matrix -->
                <div class="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                  <div class="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                    <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">Frame Shape</span>
                    <span class="text-xs font-bold text-slate-200">{{ active.shape }}</span>
                  </div>
                  <div class="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                    <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">AR 3D Tracking</span>
                    <span class="text-xs font-bold text-teal-400 flex items-center gap-1">
                      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                      </svg>
                      60 FPS Locked
                    </span>
                  </div>
                </div>

                <!-- Action Button Bar -->
                <div class="pt-3 flex items-center gap-3">
                  <button 
                    (click)="takeSnapshot()"
                    class="w-full py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-teal-500/20 transition-all active:scale-95">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h0.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
                    </svg>
                    <span>Capture Snapshot</span>
                  </button>
                  
                  <button 
                    (click)="isControlsOpen = true"
                    title="Fine-tune fit"
                    class="p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all active:scale-95">
                    <svg class="w-5 h-5 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/>
                    </svg>
                  </button>
                </div>

              </div>
            }
          </div>

        </div>

        <!-- Frame Catalog Carousel & Customization Bar -->
        <app-frame-catalog></app-frame-catalog>

      </main>

      <!-- Footer -->
      <footer class="w-full bg-slate-950 border-t border-slate-900 py-6 px-4 lg:px-8 text-center text-xs text-slate-500">
        <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-2">
            <span class="font-heading font-extrabold text-slate-300">LENSKART</span>
            <span>• Powered by Angular 19, MediaPipe Face Mesh & Three.js WebGL</span>
          </div>
          <span>60 FPS Real-Time Pupillary Distance & 3D Pose Tracking</span>
        </div>
      </footer>

      <!-- Controls Drawer -->
      <app-vto-controls 
        [isOpen]="isControlsOpen" 
        (close)="isControlsOpen = false">
      </app-vto-controls>

      <!-- Snapshot Modal -->
      <app-snapshot-modal 
        [imageUrl]="snapshotUrl" 
        (close)="snapshotUrl = null">
      </app-snapshot-modal>

    </div>
  `
})
export class AppComponent {
  @ViewChild('viewportComp') viewportComp!: VtoViewportComponent;

  webcamService = inject(WebcamService);
  catalogService = inject(CatalogService);

  isControlsOpen = false;
  snapshotUrl: string | null = null;

  takeSnapshot(): void {
    if (!this.viewportComp) return;
    const video = this.viewportComp.videoRef.nativeElement;
    const canvas = this.viewportComp.canvasRef.nativeElement;
    this.snapshotUrl = this.webcamService.captureCombinedSnapshot(video, canvas);
  }
}
