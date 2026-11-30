import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { BrandMarkComponent } from '../../../shared/ui';

interface FooterLink {
  label: string;
  path: string;
}

/**
 * Pie de página común (TS-008), como en la maqueta: marca, enlaces de la plataforma y de la cuenta.
 * No aparece en el panel de administración ni al imprimir.
 */
@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, BrandMarkComponent],
  template: `
    @if (!isAdmin()) {
      <footer class="no-print print:hidden mt-16" style="background-color:#1E3A5F;">
        <div class="mx-auto flex flex-col gap-8 max-w-7xl px-4 py-10 lg:px-10 sm:flex-row sm:items-start sm:justify-between">
          <div class="max-w-xs">
            <app-brand-mark [onDark]="true" />
            <p class="mt-3 text-sm font-bold" style="color:#FFFFFF;">
              expertia travel. · Perú, contigo en cada viaje
            </p>
            <p class="mt-2 text-xs leading-relaxed" style="color:#D1DCE9;">
              Arma tu paquete en un solo flujo: vuelo, hotel, actividades y extras.
              Cada compra suma puntos para tu nivel de membresía.
            </p>
          </div>

          <nav aria-label="Plataforma">
            <p class="text-sm font-bold text-white">Explora</p>
            <ul class="mt-3 space-y-2 text-xs" style="color:#D1DCE9;">
              @for (link of exploreLinks; track link.path) {
                <li><a [routerLink]="link.path" class="hover:text-white transition-colors">{{ link.label }}</a></li>
              }
            </ul>
          </nav>

          <nav aria-label="Tu cuenta">
            <p class="text-sm font-bold text-white">Tu cuenta</p>
            <ul class="mt-3 space-y-2 text-xs" style="color:#D1DCE9;">
              @for (link of accountLinks(); track link.path) {
                <li><a [routerLink]="link.path" class="hover:text-white transition-colors">{{ link.label }}</a></li>
              }
            </ul>
          </nav>
        </div>
        <div style="border-top:1px solid rgba(255,255,255,0.12);">
          <p class="mx-auto max-w-7xl px-4 py-4 text-xs lg:px-10" style="color:#D1DCE9;">
            © {{ year }} Expertia Travel S.A.C.
          </p>
        </div>
      </footer>
    }
  `,
})
export class FooterComponent {
  private readonly auth = inject(AuthService);

  readonly year = new Date().getFullYear();
  readonly isAdmin = computed(() => this.auth.currentUser()?.role === 'ADMIN');

  readonly exploreLinks: FooterLink[] = [
    { label: 'Explorar vuelos', path: '/explore' },
    { label: 'Destinos', path: '/destinations' },
    { label: 'Armar un paquete', path: '/packages/new' },
    { label: 'Contacto y ayuda', path: '/contact' },
  ];

  readonly accountLinks = computed<FooterLink[]>(() =>
    this.auth.currentUser()
      ? [
          { label: 'Mis viajes', path: '/my-trips' },
          { label: 'Mis puntos', path: '/loyalty' },
          { label: 'Perfil', path: '/profile' },
        ]
      : [
          { label: 'Iniciar sesión', path: '/login' },
          { label: 'Crear cuenta', path: '/register' },
        ],
  );
}
