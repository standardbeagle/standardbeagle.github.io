import type { ImageMetadata } from 'astro';
// Screenshots live in src/assets/screens/ so astro:assets resizes them and emits WebP with dimensions.
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/screens/*.{png,jpg,jpeg,webp,gif}', { eager: true });
const byName = new Map(Object.entries(files).map(([p, m]) => [p.split('/').pop()!, m.default]));
export function screenshot(file: string): ImageMetadata | undefined {
  return byName.get(file.split('/').pop()!);
}
