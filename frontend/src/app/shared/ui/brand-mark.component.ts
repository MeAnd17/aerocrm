import { Component, Input } from '@angular/core';

/**
 * Marca de Expertia Travel (TS-008 / Figma).
 * Muestra "expertia" en azul marino bold + "travel." en rojo regular.
 * onDark no afecta los colores (el diseño Figma usa los mismos en fondo claro y oscuro).
 */
@Component({
  selector: 'app-brand-mark',
  standalone: true,
  template: `
    <span class="inline-flex items-baseline gap-[3px] leading-none shrink-0" [style.fontSize.px]="logoSize" aria-label="Expertia Travel">
      <span [style.fontSize.px]="primarySize" style="font-weight:700; color:#1E3A5F; line-height:1; font-family:Inter,sans-serif;">expertia</span>
      <span [style.fontSize.px]="secondarySize" style="font-weight:400; color:#C0392B; line-height:1; font-family:Inter,sans-serif;">travel.</span>
    </span>
  `,
  host: { class: 'inline-flex items-center' },
})
export class BrandMarkComponent {
  @Input() size: 'md' | 'lg' = 'md';
  /** Kept for backwards-compat; has no visual effect in the new text logo. */
  @Input() onDark = false;

  get primarySize(): number {
    // Figma: 28px for "expertia" (lg), 22px (md)
    return this.size === 'lg' ? 28 : 22;
  }
  get secondarySize(): number {
    // Figma: 22px for "travel." (lg), 17px (md)
    return this.size === 'lg' ? 22 : 17;
  }
  get logoSize(): number {
    return this.primarySize;
  }
}
