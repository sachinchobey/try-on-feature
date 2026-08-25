import { Injectable, signal, computed } from '@angular/core';
import { EyewearItem, VtoSettings } from '../models/vto.models';

@Injectable({
  providedIn: 'root'
})
export class CatalogService {
  readonly items = signal<EyewearItem[]>([
    {
      id: 'lens-aviator-01',
      name: 'Lenskart Air Aviator Pro',
      brand: 'Vincent Chase',
      style: 'aviator',
      shape: 'Teardrop Aviator',
      price: 1999,
      rating: 4.8,
      reviewsCount: 3420,
      tag: 'Bestseller',
      description: 'Ultra-lightweight titanium alloy double-bridge aviator frames built for maximum durability and comfort.',
      recommendedFaceShape: ['Oval', 'Square', 'Heart'],
      availableColors: [
        { id: 'c1', name: 'Monarch Gold', hex: '#FFB703', metallic: 0.95, roughness: 0.1 },
        { id: 'c2', name: 'Matte Jet Black', hex: '#1E293B', metallic: 0.3, roughness: 0.6 },
        { id: 'c3', name: 'Rose Gold Metallic', hex: '#E0A96D', metallic: 0.9, roughness: 0.15 },
        { id: 'c4', name: 'Electric Cyan', hex: '#00BAC6', metallic: 0.8, roughness: 0.2 }
      ],
      lensTints: [
        { id: 't1', name: 'Clear Blue-Cut', colorHex: '#00BAC6', opacity: 0.3, transmission: 0.92 },
        { id: 't2', name: 'Smoke Sun Tint', colorHex: '#0F172A', opacity: 0.75, transmission: 0.25 },
        { id: 't3', name: 'Amber Glow', colorHex: '#F59E0B', opacity: 0.45, transmission: 0.7 },
        { id: 't4', name: 'Mirror Chrome', colorHex: '#64748B', opacity: 0.6, transmission: 0.5 }
      ],
      defaultColorId: 'c1',
      defaultTintId: 't1'
    },
    {
      id: 'lens-wayfarer-02',
      name: 'Lenskart Studio Wayfarer Bold',
      brand: 'John Jacobs',
      style: 'wayfarer',
      shape: 'Square Wayfarer',
      price: 2499,
      rating: 4.9,
      reviewsCount: 1890,
      tag: 'AR Exclusive',
      description: 'Iconic thick-rim acetate wayfarer frame designed with ergonomic temple contouring for daily work & screen wear.',
      recommendedFaceShape: ['Round', 'Oval'],
      availableColors: [
        { id: 'c1', name: 'Obsidian Gloss', hex: '#0F172A', metallic: 0.2, roughness: 0.1 },
        { id: 'c2', name: 'Tortoise Havana', hex: '#78350F', metallic: 0.1, roughness: 0.3 },
        { id: 'c3', name: 'Transparent Crystal', hex: '#E2E8F0', metallic: 0.1, roughness: 0.05 }
      ],
      lensTints: [
        { id: 't1', name: 'Anti-Glare Clear', colorHex: '#38BDF8', opacity: 0.25, transmission: 0.95 },
        { id: 't2', name: 'Midnight Sun Gradient', colorHex: '#1E1B4B', opacity: 0.8, transmission: 0.2 }
      ],
      defaultColorId: 'c1',
      defaultTintId: 't1'
    },
    {
      id: 'lens-round-03',
      name: 'Lenskart Air Vintage Round Wire',
      brand: 'Vincent Chase',
      style: 'round',
      shape: 'Retro Round',
      price: 1799,
      rating: 4.7,
      reviewsCount: 2150,
      tag: 'Trending',
      description: 'Timeless circular wireframe design with flexible nose pads for effortless minimalist aesthetics.',
      recommendedFaceShape: ['Square', 'Heart', 'Diamond'],
      availableColors: [
        { id: 'c1', name: 'Antique Gold', hex: '#D97706', metallic: 0.9, roughness: 0.2 },
        { id: 'c2', name: 'Silver Chrome', hex: '#CBD5E1', metallic: 0.95, roughness: 0.05 },
        { id: 'c3', name: 'Gunmetal Gray', hex: '#475569', metallic: 0.85, roughness: 0.25 }
      ],
      lensTints: [
        { id: 't1', name: 'Clear Blue Light Cut', colorHex: '#00BAC6', opacity: 0.28, transmission: 0.93 },
        { id: 't2', name: 'Retro Sepia', colorHex: '#B45309', opacity: 0.5, transmission: 0.6 }
      ],
      defaultColorId: 'c1',
      defaultTintId: 't1'
    },
    {
      id: 'lens-cateye-04',
      name: 'Lenskart Glamour Cat-Eye',
      brand: 'John Jacobs',
      style: 'cat_eye',
      shape: 'Up-Swept Cat Eye',
      price: 2899,
      rating: 4.8,
      reviewsCount: 940,
      tag: 'New',
      description: 'Sophisticated upswept cat-eye frames featuring jewel-encrusted temple accents for chic fashion statements.',
      recommendedFaceShape: ['Round', 'Square', 'Oval'],
      availableColors: [
        { id: 'c1', name: 'Champagne Gold', hex: '#FDE047', metallic: 0.9, roughness: 0.1 },
        { id: 'c2', name: 'Midnight Onyx', hex: '#0B132B', metallic: 0.4, roughness: 0.2 },
        { id: 'c3', name: 'Ruby Wine', hex: '#991B1B', metallic: 0.7, roughness: 0.2 }
      ],
      lensTints: [
        { id: 't1', name: 'Rose Tint Protection', colorHex: '#F43F5E', opacity: 0.35, transmission: 0.85 },
        { id: 't2', name: 'Deep Smoke', colorHex: '#1E293B', opacity: 0.7, transmission: 0.3 }
      ],
      defaultColorId: 'c1',
      defaultTintId: 't1'
    },
    {
      id: 'lens-cyber-05',
      name: 'Lenskart AR Cyber Shield Visor',
      brand: 'Lenskart AR Lab',
      style: 'cyberpunk',
      shape: 'Futuristic Shield',
      price: 3499,
      rating: 5.0,
      reviewsCount: 620,
      tag: 'AR Exclusive',
      description: 'Futuristic seamless curved shield visor engineered for gaming sessions and high-tech urban streetwear.',
      recommendedFaceShape: ['All Face Shapes'],
      availableColors: [
        { id: 'c1', name: 'Neon Cyber Cyan', hex: '#00BAC6', metallic: 0.9, roughness: 0.1 },
        { id: 'c2', name: 'Electric Violet', hex: 'rgba(139, 92, 246, 1)', metallic: 0.85, roughness: 0.15 },
        { id: 'c3', name: 'Solar Yellow', hex: '#EAB308', metallic: 0.95, roughness: 0.05 }
      ],
      lensTints: [
        { id: 't1', name: 'Holographic Iridescent', colorHex: '#06B6D4', opacity: 0.5, transmission: 0.65 },
        { id: 't2', name: 'Dark Void', colorHex: '#020617', opacity: 0.85, transmission: 0.15 }
      ],
      defaultColorId: 'c1',
      defaultTintId: 't1'
    }
  ]);

  readonly activeItemId = signal<string>('lens-aviator-01');
  readonly selectedCategory = signal<string>('all');

  readonly settings = signal<VtoSettings>({
    scaleMultiplier: 1.0,
    offsetX: 0,
    offsetY: 0,
    offsetZ: 0,
    selectedColorId: 'c1',
    selectedTintId: 't1',
    showLandmarksHUD: false,
    showFaceOvalGuide: true,
    showMetricsHUD: true,
    fps: 60
  });

  readonly activeItem = computed(() => {
    return this.items().find(i => i.id === this.activeItemId()) || this.items()[0];
  });

  readonly filteredItems = computed(() => {
    const cat = this.selectedCategory();
    if (cat === 'all') return this.items();
    return this.items().filter(i => i.style === cat);
  });

  constructor() {}

  selectItem(id: string): void {
    const item = this.items().find(i => i.id === id);
    if (!item) return;

    this.activeItemId.set(id);
    // Reset colors to default for newly selected item
    this.settings.update(s => ({
      ...s,
      selectedColorId: item.defaultColorId,
      selectedTintId: item.defaultTintId
    }));
  }

  setColor(colorId: string): void {
    this.settings.update(s => ({ ...s, selectedColorId: colorId }));
  }

  setTint(tintId: string): void {
    this.settings.update(s => ({ ...s, selectedTintId: tintId }));
  }

  updateSettings(partial: Partial<VtoSettings>): void {
    this.settings.update(s => ({ ...s, ...partial }));
  }

  resetFineTuning(): void {
    this.settings.update(s => ({
      ...s,
      scaleMultiplier: 1.0,
      offsetX: 0,
      offsetY: 0,
      offsetZ: 0
    }));
  }
}
