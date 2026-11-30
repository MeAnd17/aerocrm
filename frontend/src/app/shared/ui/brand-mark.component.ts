import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-brand-mark',
  standalone: true,
  template: `
    <img
      [src]="'assets/images/expertia_logo.png.webp'"
      alt="Expertia Travel"
      [style.height.px]="px"
      class="block shrink-0 object-contain"
    />
  `,
  host: { class: 'inline-flex items-center' },
})
export class BrandMarkComponent {
  @Input() size: 'md' | 'lg' = 'md';
  @Input() onDark = false;
  get px(): number {
    return this.size === 'lg' ? 44 : 36;
  }
}
