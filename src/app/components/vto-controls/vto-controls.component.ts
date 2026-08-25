import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CatalogService } from '../../core/services/catalog.service';

@Component({
  selector: 'app-vto-controls',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen) {
      <!-- Backdrop overlay -->
      <div 
        (click)="close.emit()" 
        class="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 transition-opacity">
      </div>

      <!-- Drawer Content -->
      <div class="fixed top-0 right-0 h-full w-full max-w-sm bg-slate-900 border-l border-slate-800 shadow-2xl z-50 p-6 overflow-y-auto flex flex-col justify-between">
        
        <div class="space-y-6">
          <!-- Drawer Header -->
          <div class="flex items-center justify-between pb-4 border-b border-slate-800">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/>
                </svg>
              </div>
              <div>
                <h3 class="font-heading font-bold text-lg text-white">Fine-Tune 3D Fit</h3>
                <p class="text-xs text-slate-400">Precision AR alignment controls</p>
              </div>
            </div>
            <button 
              (click)="close.emit()"
              class="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <!-- Fine-Tuning Sliders -->
          <div class="space-y-5">
            
            <!-- Scale Factor Slider -->
            <div>
              <div class="flex justify-between text-xs font-semibold mb-2">
                <span class="text-slate-300">Frame Scale Size</span>
                <span class="text-teal-400 font-mono">{{ (catalogService.settings().scaleMultiplier * 100) | number:'1.0-0' }}%</span>
              </div>
              <input 
                type="range" 
                min="0.7" 
                max="1.4" 
                step="0.02"
                [value]="catalogService.settings().scaleMultiplier"
                (input)="onScaleChange($event)"
                class="w-full accent-teal-400 bg-slate-800 h-2 rounded-lg cursor-pointer">
            </div>

            <!-- Vertical Offset Y Slider -->
            <div>
              <div class="flex justify-between text-xs font-semibold mb-2">
                <span class="text-slate-300">Nose Height Offset (Y)</span>
                <span class="text-teal-400 font-mono">{{ catalogService.settings().offsetY }} px</span>
              </div>
              <input 
                type="range" 
                min="-30" 
                max="30" 
                step="1"
                [value]="catalogService.settings().offsetY"
                (input)="onOffsetYChange($event)"
                class="w-full accent-teal-400 bg-slate-800 h-2 rounded-lg cursor-pointer">
            </div>

            <!-- Horizontal Offset X Slider -->
            <div>
              <div class="flex justify-between text-xs font-semibold mb-2">
                <span class="text-slate-300">Horizontal Alignment (X)</span>
                <span class="text-teal-400 font-mono">{{ catalogService.settings().offsetX }} px</span>
              </div>
              <input 
                type="range" 
                min="-30" 
                max="30" 
                step="1"
                [value]="catalogService.settings().offsetX"
                (input)="onOffsetXChange($event)"
                class="w-full accent-teal-400 bg-slate-800 h-2 rounded-lg cursor-pointer">
            </div>

            <!-- Depth Z Slider -->
            <div>
              <div class="flex justify-between text-xs font-semibold mb-2">
                <span class="text-slate-300">Face Depth Distance (Z)</span>
                <span class="text-teal-400 font-mono">{{ catalogService.settings().offsetZ }} px</span>
              </div>
              <input 
                type="range" 
                min="-50" 
                max="50" 
                step="2"
                [value]="catalogService.settings().offsetZ"
                (input)="onOffsetZChange($event)"
                class="w-full accent-teal-400 bg-slate-800 h-2 rounded-lg cursor-pointer">
            </div>

          </div>

          <!-- Overlay Guides Toggles -->
          <div class="pt-4 border-t border-slate-800 space-y-3">
            <h4 class="text-xs font-heading font-bold text-slate-400 uppercase tracking-wider">HUD Overlays</h4>
            
            <label class="flex items-center justify-between cursor-pointer p-2.5 rounded-xl hover:bg-slate-800/50 transition-colors">
              <span class="text-xs font-medium text-slate-300">Face Positioning Oval</span>
              <input 
                type="checkbox" 
                [checked]="catalogService.settings().showFaceOvalGuide"
                (change)="toggleOvalGuide($event)"
                class="accent-teal-400 w-4 h-4 rounded">
            </label>

            <label class="flex items-center justify-between cursor-pointer p-2.5 rounded-xl hover:bg-slate-800/50 transition-colors">
              <span class="text-xs font-medium text-slate-300">3D Pose Telemetry HUD</span>
              <input 
                type="checkbox" 
                [checked]="catalogService.settings().showMetricsHUD"
                (change)="toggleMetricsHUD($event)"
                class="accent-teal-400 w-4 h-4 rounded">
            </label>
          </div>

        </div>

        <!-- Footer Buttons -->
        <div class="pt-6 border-t border-slate-800 flex items-center gap-3">
          <button 
            (click)="catalogService.resetFineTuning()"
            class="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all">
            Reset Default Fit
          </button>
          <button 
            (click)="close.emit()"
            class="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold transition-all">
            Done
          </button>
        </div>

      </div>
    }
  `
})
export class VtoControlsComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();

  catalogService = inject(CatalogService);

  onScaleChange(event: Event): void {
    const val = parseFloat((event.target as HTMLInputElement).value);
    this.catalogService.updateSettings({ scaleMultiplier: val });
  }

  onOffsetYChange(event: Event): void {
    const val = parseInt((event.target as HTMLInputElement).value, 10);
    this.catalogService.updateSettings({ offsetY: val });
  }

  onOffsetXChange(event: Event): void {
    const val = parseInt((event.target as HTMLInputElement).value, 10);
    this.catalogService.updateSettings({ offsetX: val });
  }

  onOffsetZChange(event: Event): void {
    const val = parseInt((event.target as HTMLInputElement).value, 10);
    this.catalogService.updateSettings({ offsetZ: val });
  }

  toggleOvalGuide(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.catalogService.updateSettings({ showFaceOvalGuide: checked });
  }

  toggleMetricsHUD(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.catalogService.updateSettings({ showMetricsHUD: checked });
  }
}
