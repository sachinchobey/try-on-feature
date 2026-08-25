import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CatalogService } from '../../core/services/catalog.service';

@Component({
  selector: 'app-frame-catalog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="w-full space-y-6">
      
      <!-- Category Filter Tabs & Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-xl font-heading font-extrabold text-white flex items-center gap-2">
            <span>Explore 3D Frame Catalog</span>
            <span class="px-2 py-0.5 text-[10px] font-bold bg-teal-500/10 text-teal-400 border border-teal-500/30 rounded-full">
              {{ catalogService.filteredItems().length }} Styles
            </span>
          </h2>
          <p class="text-xs text-slate-400">Select any frame to instantly try it on in 3D AR</p>
        </div>

        <!-- Filter Pills -->
        <div class="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
          @for (cat of categories; track cat.id) {
            <button 
              (click)="catalogService.selectedCategory.set(cat.id)"
              [class]="'px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ' + 
              (catalogService.selectedCategory() === cat.id ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20' : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800')">
              {{ cat.label }}
            </button>
          }
        </div>
      </div>

      <!-- Glasses Products Carousel / Cards Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        @for (item of catalogService.filteredItems(); track item.id) {
          <div 
            (click)="catalogService.selectItem(item.id)"
            [class]="'group relative cursor-pointer p-4 rounded-2xl transition-all duration-300 border flex flex-col justify-between ' + 
            (catalogService.activeItemId() === item.id ? 'glass-panel border-teal-500/80 shadow-xl shadow-teal-500/15 ring-2 ring-teal-500/30 scale-[1.02]' : 'glass-card hover:scale-[1.01]')">
            
            <!-- Tag & Price Header -->
            <div>
              <div class="flex items-center justify-between mb-3">
                @if (item.tag) {
                  <span class="px-2 py-0.5 text-[10px] font-extrabold tracking-wider uppercase rounded-md bg-gradient-to-r from-teal-500/20 to-cyan-500/20 text-teal-300 border border-teal-500/30">
                    {{ item.tag }}
                  </span>
                } @else {
                  <span></span>
                }
                <span class="text-sm font-heading font-extrabold text-white">₹{{ item.price }}</span>
              </div>

              <!-- Frame Style Visual Icon Badge -->
              <div class="w-full h-24 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-center mb-4 group-hover:border-teal-500/40 transition-colors">
                <svg class="w-16 h-16 text-teal-400/80 group-hover:text-teal-300 transition-all transform group-hover:scale-110 drop-shadow-[0_0_12px_rgba(0,186,198,0.4)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  @if (item.style === 'aviator') {
                    <circle cx="6" cy="13" r="4.5" stroke-width="1.8"/>
                    <circle cx="18" cy="13" r="4.5" stroke-width="1.8"/>
                    <path d="M10.5 11h3M10.5 13h3" stroke-width="1.8"/>
                  } @else if (item.style === 'wayfarer') {
                    <rect x="2" y="8" width="8" height="8" rx="2" stroke-width="1.8"/>
                    <rect x="14" y="8" width="8" height="8" rx="2" stroke-width="1.8"/>
                    <path d="M10 12h4" stroke-width="1.8"/>
                  } @else if (item.style === 'round') {
                    <circle cx="6.5" cy="12" r="4" stroke-width="1.8"/>
                    <circle cx="17.5" cy="12" r="4" stroke-width="1.8"/>
                    <path d="M10.5 12h3" stroke-width="1.8"/>
                  } @else if (item.style === 'cat_eye') {
                    <path d="M2 9c3-3 8-1 8.5 3M22 9c-3-3-8-1-8.5 3" stroke-width="1.8"/>
                    <circle cx="6" cy="13" r="3.5" stroke-width="1.8"/>
                    <circle cx="18" cy="13" r="3.5" stroke-width="1.8"/>
                  } @else {
                    <path d="M3 10c0-2 4-4 9-4s9 2 9 4v4c0 2-4 4-9 4s-9-2-9-4v-4z" stroke-width="1.8"/>
                  }
                </svg>
              </div>

              <!-- Product Details -->
              <h3 class="font-heading font-bold text-sm text-white group-hover:text-teal-300 transition-colors line-clamp-1">
                {{ item.name }}
              </h3>
              <p class="text-[11px] text-slate-400 mb-2">{{ item.brand }} • {{ item.shape }}</p>

              <!-- Star Rating -->
              <div class="flex items-center gap-1 text-[11px] text-slate-300 mb-3">
                <span class="text-amber-400 font-bold">★ {{ item.rating }}</span>
                <span class="text-slate-500">({{ item.reviewsCount }})</span>
              </div>
            </div>

            <!-- Active Checkmark Indicator -->
            @if (catalogService.activeItemId() === item.id) {
              <div class="w-full py-1.5 rounded-xl bg-teal-500/10 border border-teal-500/40 text-teal-300 text-xs font-bold flex items-center justify-center gap-1">
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
                </svg>
                <span>Currently Trying On</span>
              </div>
            } @else {
              <div class="w-full py-1.5 rounded-xl bg-slate-800/60 text-slate-400 text-xs font-semibold flex items-center justify-center group-hover:bg-slate-700 group-hover:text-slate-200 transition-colors">
                <span>Try On Frame</span>
              </div>
            }

          </div>
        }
      </div>

      <!-- Active Frame Customization Bar (Color Swatches & Lens Tints) -->
      @if (catalogService.activeItem(); as active) {
        <div class="glass-panel p-5 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
          
          <!-- Frame Color Swatches -->
          <div>
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 block">
              Frame Finish Color
            </span>
            <div class="flex items-center gap-3">
              @for (col of active.availableColors; track col.id) {
                <button 
                  (click)="catalogService.setColor(col.id)"
                  [title]="col.name"
                  [style.background-color]="col.hex"
                  [class]="'w-8 h-8 rounded-full border-2 transition-all transform active:scale-95 shadow-md flex items-center justify-center ' + 
                  (catalogService.settings().selectedColorId === col.id ? 'border-teal-400 scale-110 ring-4 ring-teal-500/20' : 'border-slate-700 hover:scale-105')">
                  @if (catalogService.settings().selectedColorId === col.id) {
                    <span class="w-2 h-2 rounded-full bg-slate-950"></span>
                  }
                </button>
              }
            </div>
          </div>

          <!-- Lens Tint Pickers -->
          <div>
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 block">
              Lens Protection Tint
            </span>
            <div class="flex items-center gap-2">
              @for (tint of active.lensTints; track tint.id) {
                <button 
                  (click)="catalogService.setTint(tint.id)"
                  [class]="'px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border flex items-center gap-2 ' + 
                  (catalogService.settings().selectedTintId === tint.id ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow-md shadow-cyan-500/10' : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200')">
                  <span class="w-3 h-3 rounded-full" [style.background-color]="tint.colorHex"></span>
                  <span>{{ tint.name }}</span>
                </button>
              }
            </div>
          </div>

          <!-- Face Shape Recommendation Pill -->
          <div class="hidden lg:flex flex-col items-end">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Recommended Face</span>
            <div class="flex items-center gap-1 text-xs text-teal-300 font-medium">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>{{ active.recommendedFaceShape.join(', ') }}</span>
            </div>
          </div>

        </div>
      }

    </div>
  `
})
export class FrameCatalogComponent {
  catalogService = inject(CatalogService);

  categories = [
    { id: 'all', label: 'All Frames' },
    { id: 'aviator', label: 'Aviators' },
    { id: 'wayfarer', label: 'Wayfarer' },
    { id: 'round', label: 'Vintage Round' },
    { id: 'cat_eye', label: 'Cat-Eye' },
    { id: 'cyberpunk', label: 'Cyber Visor' }
  ];
}
