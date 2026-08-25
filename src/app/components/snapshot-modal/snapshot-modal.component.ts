import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-snapshot-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (imageUrl) {
      <div class="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        
        <div class="glass-panel w-full max-w-2xl rounded-3xl overflow-hidden border border-slate-800 shadow-2xl p-6 space-y-6 animate-scaleUp">
          
          <!-- Modal Header -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
              </div>
              <div>
                <h3 class="font-heading font-extrabold text-xl text-white">Your 3D Try-On Photo</h3>
                <p class="text-xs text-slate-400">Captured with Lenskart Real-Time AR Engine</p>
              </div>
            </div>

            <button 
              (click)="close.emit()"
              class="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <!-- Image Preview -->
          <div class="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 aspect-[4/3] flex items-center justify-center shadow-inner">
            <img [src]="imageUrl" alt="Lenskart VTO Snapshot" class="w-full h-full object-cover">
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p class="text-xs text-slate-400">
              Share your look with friends or save to your device catalog.
            </p>
            <div class="flex items-center gap-3 w-full sm:w-auto">
              <button 
                (click)="close.emit()"
                class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all">
                Close
              </button>
              <a 
                [href]="imageUrl" 
                download="Lenskart-VTO-TryOn.png"
                class="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-teal-500/25 transition-all">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                </svg>
                <span>Download Photo</span>
              </a>
            </div>
          </div>

        </div>

      </div>
    }
  `
})
export class SnapshotModalComponent {
  @Input() imageUrl: string | null = null;
  @Output() close = new EventEmitter<void>();
}
