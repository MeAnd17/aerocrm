import { Component, OnInit, computed, signal } from '@angular/core';
import { LabelPipe } from '../../shared/pipes/label.pipe';
import { DurationPipe } from '../../shared/pipes/duration.pipe';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { PackageDraftService } from '../packages/package-draft.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';
import { apiErrorMessage } from '../../core/services/api-error';
import {
  BadgeComponent,
  ButtonComponent,
  CardComponent,
  EmptyStateComponent,
  FormFieldComponent,
  InputDirective,
} from '../../shared/ui';

/** Opciones de filtro de escala. */
type StopsFilter = 'todos' | 'directo' | '1' | '2+';

/** Mapa de ciudad a imagen Unsplash. */
const CITY_IMAGE_MAP: Record<string, string> = {
  // Perú
  'cusco':              'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=600&q=80',
  'machu picchu':       'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=600&q=80',
  'lima':               'https://images.unsplash.com/photo-1531968455001-5c5272a41129?w=600&q=80',
  'arequipa':           'https://images.unsplash.com/photo-1534786891573-c2d685df0f77?w=600&q=80',
  'mancora':            'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
  // Colombia
  'cartagena de indias':'https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?w=600&q=80',
  'bogota':             'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=600&q=80',
  'medellin':           'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
  'barranquilla':       'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
  // Internacional
  'buenos aires':       'https://images.unsplash.com/photo-1612294037637-ec328d0e075e?w=600&q=80',
  'santiago':           'https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=600&q=80',
  'paris':              'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80',
  'roma':               'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80',
  'madrid':             'https://images.unsplash.com/photo-1543783207-ec64e4d95325?w=600&q=80',
  'lisboa':             'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=600&q=80',
  'tokio':              'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80',
  'nueva york':         'https://images.unsplash.com/photo-1546436836-07a91091f160?w=600&q=80',
  'miami':              'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80',
  'cancun':             'https://images.unsplash.com/photo-1512100356356-de1b84283e18?w=600&q=80',
  'oaxaca':             'https://images.unsplash.com/photo-1547637589-f54c34f5d7a4?w=600&q=80',
  'rio de janeiro':     'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=600&q=80',
  'sao paulo':          'https://images.unsplash.com/photo-1543059080-f9b1272213d5?w=600&q=80',
  'ciudad de panama':   'https://images.unsplash.com/photo-1567b3741-4f4c5fd7a9a8?w=600&q=80',
  'sevilla':            'https://images.unsplash.com/photo-1559561853-08451507cbe7?w=600&q=80',
};

/** Fallback por tipo de destino. */
const TYPE_IMAGE_MAP: Record<string, string> = {
  'AVENTURA': 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80',
  'CULTURA':  'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=600&q=80',
  'PLAYA':    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
  'CIUDAD':   'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=600&q=80',
};

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=600&q=80';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, LabelPipe, DurationPipe, BadgeComponent, ButtonComponent, CardComponent, EmptyStateComponent, FormFieldComponent, InputDirective],
  template: `
    <!-- Contenedor que rompe el padding del shell para secciones full-bleed -->
    <div class="-mx-4 lg:-mx-10 -mt-6 lg:-mt-10">

      <!-- ═══════════════════════════════════════════
           HERO — fondo rojo primario
      ═══════════════════════════════════════════ -->
      <section style="background:#C0392B; padding:54px 80px;">
        <div class="flex flex-col lg:flex-row lg:items-center gap-10">

          <!-- Columna izquierda -->
          <div class="flex-1 min-w-0">
            <p style="color:#E7B9A9; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:16px;">
              TU PRÓXIMA HISTORIA EMPIEZA AQUÍ
            </p>
            <h1 style="color:#FFFFFF; font-size:60px; font-weight:700; line-height:1.08; margin-bottom:20px;">
              Arma tu viaje a tu propio ritmo
            </h1>
            <p style="color:#D1DCE9; font-size:18px; line-height:1.6; margin-bottom:12px;">
              Tú eliges el destino. Nosotros conectamos cada detalle.
              Vuelos, hoteles y experiencias, en un solo lugar.
            </p>
            <p style="color:#D1DCE9; font-size:12px;">
              Hecho en Perú, para quienes quieren ir más allá.
            </p>
          </div>

          <!-- Columna derecha: imagen -->
          <div class="lg:w-[42%] shrink-0">
            <img
              src="https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800&q=80"
              alt="Machu Picchu, Cusco, Perú"
              style="width:100%; height:330px; object-fit:cover; border-radius:10px; display:block;"
            />
            <p style="color:#FFFFFF; font-size:10px; margin-top:8px; letter-spacing:0.05em;">
              CUSCO, PERÚ / 13.1631°S, 72.5450°O
            </p>
          </div>
        </div>
      </section>

      <!-- ═══════════════════════════════════════════
           BUSCADOR DE VUELOS — fondo blanco
      ═══════════════════════════════════════════ -->
      <section style="background:#FFFFFF; padding:28px 80px;" aria-label="Buscar vuelos">
        <h2 style="color:#1E3A5F; font-size:24px; font-weight:600; margin-bottom:20px;">
          ¿A dónde te lleva tu próxima aventura?
        </h2>

        <!-- Campos en fila -->
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">

          <!-- Origen -->
          <div>
            <label style="display:block; font-size:11px; color:#64748B; margin-bottom:6px; font-weight:500;">Origen</label>
            <div style="position:relative;">
              <select
                [(ngModel)]="searchForm.origin"
                (ngModelChange)="onRouteChange()"
                style="width:100%; background:#F5F7FA; border:1px solid #E2E8F0; border-radius:8px; padding:12px; font-size:14px; color:#182B43; appearance:none; cursor:pointer; outline:none;"
              >
                <option value="">Selecciona un origen</option>
                @for (orig of origins(); track orig.iataCode) {
                  <option [value]="orig.iataCode">{{ orig.city }} ({{ orig.iataCode }})</option>
                }
              </select>
              <span style="position:absolute; right:12px; top:50%; transform:translateY(-50%); pointer-events:none; color:#64748B;">▾</span>
            </div>
            @if (originDestinationError()) {
              <p style="font-size:11px; color:#C0392B; margin-top:4px;">{{ originDestinationError() }}</p>
            }
          </div>

          <!-- Destino -->
          <div>
            <label style="display:block; font-size:11px; color:#64748B; margin-bottom:6px; font-weight:500;">Destino</label>
            <div style="position:relative;">
              <select
                [(ngModel)]="searchForm.destinationId"
                (ngModelChange)="onRouteChange()"
                style="width:100%; background:#F5F7FA; border:1px solid #E2E8F0; border-radius:8px; padding:12px; font-size:14px; color:#182B43; appearance:none; cursor:pointer; outline:none;"
              >
                <option value="">Selecciona un destino</option>
                @for (dest of destinations(); track dest.id) {
                  <option [value]="dest.id">{{ dest.city }}, {{ dest.country }}</option>
                }
              </select>
              <span style="position:absolute; right:12px; top:50%; transform:translateY(-50%); pointer-events:none; color:#64748B;">▾</span>
            </div>
            @if (originDestinationError()) {
              <p style="font-size:11px; color:#C0392B; margin-top:4px;">{{ originDestinationError() }}</p>
            }
          </div>

          <!-- Fecha de salida -->
          <div>
            <label style="display:block; font-size:11px; color:#64748B; margin-bottom:6px; font-weight:500;">Fecha de salida</label>
            <input
              type="date"
              [(ngModel)]="searchForm.departureDate"
              [min]="today"
              (ngModelChange)="onDateChange()"
              style="width:100%; background:#F5F7FA; border:1px solid #E2E8F0; border-radius:8px; padding:12px; font-size:14px; color:#182B43; outline:none; box-sizing:border-box;"
            />
            @if (dateError()) {
              <p style="font-size:11px; color:#C0392B; margin-top:4px;">{{ dateError() }}</p>
            }
          </div>

          <!-- Pasajeros -->
          <div>
            <label style="display:block; font-size:11px; color:#64748B; margin-bottom:6px; font-weight:500;">Pasajeros</label>
            <input
              type="number"
              [(ngModel)]="searchForm.passengers"
              min="1"
              max="9"
              (ngModelChange)="onPassengersChange()"
              style="width:100%; background:#F5F7FA; border:1px solid #E2E8F0; border-radius:8px; padding:12px; font-size:14px; color:#182B43; outline:none; box-sizing:border-box;"
            />
            @if (passengersError()) {
              <p style="font-size:11px; color:#C0392B; margin-top:4px;">{{ passengersError() }}</p>
            }
          </div>

          <!-- Botón buscar -->
          <div class="flex items-end">
            <button
              type="button"
              (click)="search()"
              [disabled]="loading() || !!originDestinationError()"
              style="width:100%; background:#C0392B; color:#FFFFFF; border:none; border-radius:8px; padding:14px 20px; font-size:14px; font-weight:600; cursor:pointer; transition:background 0.2s;"
              [style.opacity]="(loading() || !!originDestinationError()) ? '0.6' : '1'"
            >
              {{ loading() ? 'Buscando...' : 'Buscar vuelos' }}
            </button>
          </div>
        </div>
      </section>

      <!-- ═══════════════════════════════════════════
           DESTINOS POPULARES — fondo #F5F7FA
           (solo antes de buscar)
      ═══════════════════════════════════════════ -->
      @if (!searched()) {
        <section style="background:#F5F7FA; padding:52px 80px;">
          <p style="color:#C0392B; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:12px;">
            01 / INSPÍRATE
          </p>
          <h2 style="color:#1E3A5F; font-size:34px; font-weight:700; margin-bottom:10px;">
            Muy cerca de tu próximo gran recuerdo
          </h2>
          <p style="color:#64748B; font-size:15px; margin-bottom:36px;">
            Destinos populares para descubrir el Perú a tu manera.
          </p>

          <!-- Recomendaciones si existen -->
          @if (recommendations().length > 0) {
            <div style="margin-bottom:40px;">
              <p style="color:#C0392B; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:12px;">
                RECOMENDADOS PARA TI
              </p>
              <h3 style="color:#1E3A5F; font-size:22px; font-weight:700; margin-bottom:20px;">
                Porque buscaste {{ busquedaTipos() }}
              </h3>
              <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                @for (rec of recommendations(); track rec.destination.id) {
                  <article style="background:#FFFFFF; border-radius:12px; box-shadow:0px 4px 16px rgba(26,51,77,0.06); overflow:hidden;">
                    <img
                      [src]="getDestinationImage(rec.destination)"
                      [alt]="rec.destination.city"
                      style="width:100%; height:212px; object-fit:cover; display:block;"
                    />
                    <div style="padding:20px;">
                      <p style="color:#64748B; font-size:12px; margin-bottom:6px;">
                        {{ rec.destination.country }} · {{ rec.destination.type | label }}
                      </p>
                      <p style="color:#1E3A5F; font-size:24px; font-weight:700; margin-bottom:6px;">
                        {{ rec.destination.city }}
                      </p>
                      <p style="color:#182B43; font-size:13px; font-style:italic; margin-bottom:16px;">
                        {{ rec.reason }}
                      </p>
                      <button
                        type="button"
                        (click)="armarViaje(rec.destination.id)"
                        [disabled]="armando() === rec.destination.id"
                        style="width:100%; background:#C0392B; color:#FFFFFF; border:none; border-radius:8px; padding:12px; font-size:14px; font-weight:600; cursor:pointer;"
                        [style.opacity]="armando() === rec.destination.id ? '0.6' : '1'"
                      >
                        {{ armando() === rec.destination.id ? 'Preparando...' : 'Armar mi viaje' }}
                      </button>
                    </div>
                  </article>
                }
              </div>
            </div>
          }

          <!-- Grilla de destinos populares (primeros 3) -->
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            @for (dest of sortedDestinations().slice(0, 3); track dest.id) {
              <article style="background:#FFFFFF; border-radius:12px; box-shadow:0px 4px 16px rgba(26,51,77,0.06); overflow:hidden;">
                <img
                  [src]="getDestinationImage(dest)"
                  [alt]="dest.city"
                  style="width:100%; height:212px; object-fit:cover; display:block;"
                />
                <div style="padding:20px;">
                  <p style="color:#64748B; font-size:12px; margin-bottom:6px;">
                    {{ dest.country }} · {{ dest.type | label }}
                  </p>
                  <p style="color:#1E3A5F; font-size:24px; font-weight:700; margin-bottom:6px;">
                    {{ dest.city }}
                  </p>
                  @if (dest.minPrice) {
                    <p style="color:#182B43; font-size:14px; margin-bottom:16px;">
                      desde S/ {{ dest.minPrice | number:'1.0-0' }} / persona
                    </p>
                  } @else {
                    <p style="color:#182B43; font-size:14px; margin-bottom:16px;">
                      Consulta disponibilidad
                    </p>
                  }
                  <button
                    type="button"
                    (click)="selectDestination(dest)"
                    style="width:100%; background:#C0392B; color:#FFFFFF; border:none; border-radius:8px; padding:12px; font-size:14px; font-weight:600; cursor:pointer;"
                  >
                    Armar mi viaje
                  </button>
                </div>
              </article>
            }
          </div>
        </section>
      }

      <!-- ═══════════════════════════════════════════
           BANDA DE CARACTERÍSTICAS — fondo #E9EEF4
      ═══════════════════════════════════════════ -->
      @if (!searched()) {
        <section style="background:#E9EEF4; padding:28px 80px;">
          <div class="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <p style="color:#1E3A5F; font-size:18px; font-weight:600; margin-bottom:4px;">A tu medida</p>
              <p style="color:#64748B; font-size:14px;">Elige solo lo que necesitas.</p>
            </div>
            <div>
              <p style="color:#1E3A5F; font-size:18px; font-weight:600; margin-bottom:4px;">Precios en soles</p>
              <p style="color:#64748B; font-size:14px;">Sin sorpresas al confirmar.</p>
            </div>
            <div>
              <p style="color:#1E3A5F; font-size:18px; font-weight:600; margin-bottom:4px;">Cerca de ti</p>
              <p style="color:#64748B; font-size:14px;">Asesoría local en cada paso.</p>
            </div>
          </div>
        </section>
      }

      <!-- ═══════════════════════════════════════════
           RESULTADOS DE BÚSQUEDA
      ═══════════════════════════════════════════ -->
      @if (allFlights().length > 0 || (searched() && !loading())) {
        <section style="background:#F5F7FA; padding:40px 80px;">

          @if (allFlights().length > 0) {
            <div class="flex flex-col gap-5 lg:flex-row">

              <!-- Panel de filtros -->
              <aside class="w-full shrink-0 self-start rounded-2xl border border-slate-900/[0.06] bg-white p-5 shadow-card lg:sticky lg:top-24 lg:w-72">
                <h3 style="color:#1E3A5F; font-size:18px; font-weight:700; margin-bottom:16px;">Filtros</h3>

                <!-- Ordenar por -->
                <div style="margin-bottom:16px;">
                  <label style="display:block; font-size:11px; color:#64748B; font-weight:600; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:6px;">Ordenar por</label>
                  <select
                    [(ngModel)]="filters.sortBy"
                    style="width:100%; background:#F5F7FA; border:1px solid #E2E8F0; border-radius:8px; padding:10px; font-size:14px; color:#182B43; outline:none;"
                  >
                    <option value="cercania">Cercanía a la fecha</option>
                    <option value="precio">Precio</option>
                    <option value="duracion">Duración</option>
                  </select>
                </div>

                <!-- Precio por persona -->
                <div style="margin-bottom:16px;">
                  <p style="font-size:11px; color:#64748B; font-weight:600; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:8px;">Precio por persona</p>
                  <div class="flex gap-2">
                    <input type="number" [(ngModel)]="filters.minPrice" placeholder="Mín" min="0" aria-label="Precio mínimo"
                      style="width:50%; background:#F5F7FA; border:1px solid #E2E8F0; border-radius:8px; padding:10px; font-size:13px; color:#182B43; outline:none;" />
                    <input type="number" [(ngModel)]="filters.maxPrice" placeholder="Máx" min="0" aria-label="Precio máximo"
                      style="width:50%; background:#F5F7FA; border:1px solid #E2E8F0; border-radius:8px; padding:10px; font-size:13px; color:#182B43; outline:none;" />
                  </div>
                </div>

                <!-- Duración máxima -->
                <div style="margin-bottom:16px;">
                  <label for="duracion-max" style="display:block; font-size:11px; color:#64748B; font-weight:600; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:6px;">
                    Duración máxima: <span style="color:#1E3A5F; text-transform:none; font-weight:400;">{{ filters.maxDuration ? (filters.maxDuration | duracion) : 'Cualquiera' }}</span>
                  </label>
                  <input id="duracion-max" type="range" [(ngModel)]="filters.maxDuration"
                    min="0" [max]="maxDurationAvailable()" step="30"
                    class="w-full accent-primary-600" />
                </div>

                <!-- Escalas -->
                <fieldset style="margin-bottom:16px; border:none; padding:0;">
                  <legend style="font-size:11px; color:#64748B; font-weight:600; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:8px;">Escalas</legend>
                  <div class="flex flex-wrap gap-2">
                    @for (opt of stopsOptions; track opt.value) {
                      <label class="cursor-pointer">
                        <input type="radio" name="stops" [value]="opt.value" [(ngModel)]="filters.stops" class="peer sr-only" />
                        <span class="inline-block rounded-full border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 transition peer-checked:border-primary-600 peer-checked:bg-primary-600 peer-checked:text-white">{{ opt.label }}</span>
                      </label>
                    }
                  </div>
                </fieldset>

                <!-- Aerolínea -->
                @if (airlines().length > 1) {
                  <fieldset style="margin-bottom:16px; border:none; padding:0;">
                    <legend style="font-size:11px; color:#64748B; font-weight:600; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:8px;">Aerolínea</legend>
                    <div class="space-y-2">
                      @for (airline of airlines(); track airline) {
                        <label class="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                          <input type="checkbox" [checked]="filters.airlines.includes(airline)"
                            (change)="toggleAirline(airline)"
                            class="h-4 w-4 rounded accent-primary-600" />
                          {{ airline }}
                        </label>
                      }
                    </div>
                  </fieldset>
                }

                <button type="button" (click)="resetFilters()"
                  style="font-size:13px; color:#64748B; background:none; border:none; cursor:pointer; padding:0; text-decoration:underline;">
                  Limpiar filtros
                </button>
              </aside>

              <!-- Lista de resultados -->
              <div class="flex-1 space-y-4">
                <div>
                  <p style="color:#C0392B; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:6px;">PASO 1 · VUELOS DISPONIBLES</p>
                  <h2 style="color:#1E3A5F; font-size:24px; font-weight:700;">
                    {{ filteredFlights().length }} vuelo{{ filteredFlights().length !== 1 ? 's' : '' }} disponible{{ filteredFlights().length !== 1 ? 's' : '' }}
                  </h2>
                </div>

                @if (filteredFlights().length === 0) {
                  <div style="background:#FFFFFF; border-radius:12px; padding:40px; text-align:center;">
                    <p style="font-size:32px; margin-bottom:12px;">✈️</p>
                    <p style="color:#1E3A5F; font-size:18px; font-weight:700; margin-bottom:8px;">Sin vuelos con esos filtros</p>
                    <p style="color:#64748B; font-size:14px;">No encontramos vuelos para esa fecha. Prueba con otra fecha o quita filtros.</p>
                  </div>
                }

                @for (flight of filteredFlights(); track flight.id) {
                  <article style="background:#FFFFFF; border-radius:12px; border:1px solid rgba(0,0,0,0.06); padding:20px; box-shadow:0 4px 12px rgba(10,37,64,0.04); transition:box-shadow 0.2s;">
                    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div class="flex min-w-0 flex-1 gap-4">
                        <span style="display:flex; align-items:center; justify-content:center; width:44px; height:44px; background:#F0F5FA; border-radius:12px; font-size:20px; flex-shrink:0;" aria-hidden="true">✈️</span>
                        <div class="min-w-0">
                          <p style="color:#1E3A5F; font-weight:700; font-size:15px;">{{ flight.airline }} · {{ flight.flightNumber }}</p>
                          <p style="color:#182B43; font-size:14px; margin-top:4px;">
                            {{ flight.origin?.city }} → {{ flight.destination?.city }} ·
                            {{ flight.stops === 0 ? 'Directo' : flight.stops === 1 ? '1 escala' : flight.stops + ' escalas' }}
                          </p>
                          <p style="color:#64748B; font-size:12px; margin-top:4px;">
                            Salida {{ flight.departureDate | date:'dd MMM yyyy, HH:mm':'UTC':'es-PE' }}
                            · Llegada {{ flight.arrivalDate | date:'dd MMM yyyy, HH:mm':'UTC':'es-PE' }}
                            · {{ flight.durationMinutes | duracion }}
                          </p>
                        </div>
                      </div>
                      <div class="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                        <div class="sm:text-right">
                          <p style="color:#1E3A5F; font-size:24px; font-weight:800;">S/. {{ flight.totalPrice | number:'1.2-2' }}</p>
                          <p style="color:#64748B; font-size:12px;">{{ searchForm.passengers }} pax · {{ flight.classType | label }}</p>
                        </div>
                        <button
                          type="button"
                          (click)="selectFlight(flight)"
                          style="background:#C0392B; color:#FFFFFF; border:none; border-radius:8px; padding:10px 20px; font-size:14px; font-weight:600; cursor:pointer; white-space:nowrap;"
                        >
                          Seleccionar
                        </button>
                      </div>
                    </div>
                  </article>
                }
              </div>
            </div>
          }

          @if (searched() && allFlights().length === 0 && !loading()) {
            <div style="background:#FFFFFF; border-radius:12px; padding:60px 40px; text-align:center;">
              <p style="font-size:48px; margin-bottom:16px;">✈️</p>
              <p style="color:#1E3A5F; font-size:22px; font-weight:700; margin-bottom:8px;">No encontramos vuelos</p>
              <p style="color:#64748B; font-size:15px;">No encontramos vuelos para esa fecha. Prueba con otra fecha o quita filtros.</p>
            </div>
          }
        </section>
      }

    </div>
  `,
})
export class SearchComponent implements OnInit {
  /** Ciudades de origen disponibles (desde donde salen vuelos activos). */
  origins = signal<{ iataCode: string; city: string; country: string }[]>([]);
  /** Todos los destinos disponibles. */
  destinations = signal<any[]>([]);
  /** Vuelos que devolvió la última búsqueda (sin filtrar). */
  allFlights = signal<any[]>([]);
  loading = signal(false);
  searched = signal(false);
  dateError = signal('');
  originDestinationError = signal('');
  passengersError = signal('');
  /** Recomendaciones basadas en señales de búsqueda. */
  recommendations = signal<any[]>([]);
  /** ID del destino cuyo quick-package se está preparando. */
  armando = signal<number | null>(null);

  searchForm = { origin: '', destinationId: '', departureDate: '', passengers: 1 };

  /** No se puede buscar hacia atrás en el tiempo. */
  readonly today = new Date().toISOString().slice(0, 10);

  /** Filtros que se aplican sobre allFlights() en el frontend. */
  filters: {
    sortBy: 'cercania' | 'precio' | 'duracion';
    minPrice: number | null;
    maxPrice: number | null;
    maxDuration: number;
    stops: StopsFilter;
    airlines: string[];
  } = {
    sortBy: 'cercania',
    minPrice: null,
    maxPrice: null,
    maxDuration: 0,
    stops: 'todos',
    airlines: [],
  };

  readonly stopsOptions: { value: StopsFilter; label: string }[] = [
    { value: 'todos', label: 'Todos' },
    { value: 'directo', label: 'Directo' },
    { value: '1', label: '1 escala' },
    { value: '2+', label: '2 o más escalas' },
  ];

  /** Lista de aerolíneas únicas en los resultados actuales. */
  readonly airlines = computed(() => {
    const set = new Set<string>(this.allFlights().map((f: any) => f.airline));
    return Array.from(set).sort();
  });

  /** Duración máxima de los vuelos encontrados (para el rango del slider). */
  readonly maxDurationAvailable = computed(() => {
    const flights = this.allFlights();
    if (!flights.length) return 1440;
    return Math.max(...flights.map((f: any) => f.durationMinutes ?? 0));
  });

  /** Vuelos filtrados y ordenados según los controles del panel. */
  readonly filteredFlights = computed(() => {
    const f = this.filters;
    let list: any[] = [...this.allFlights()];

    // Filtro: precio mínimo por persona
    if (f.minPrice != null && f.minPrice > 0) {
      list = list.filter((fl) => Number(fl.pricePerPerson) >= f.minPrice!);
    }
    // Filtro: precio máximo por persona
    if (f.maxPrice != null && f.maxPrice > 0) {
      list = list.filter((fl) => Number(fl.pricePerPerson) <= f.maxPrice!);
    }
    // Filtro: duración máxima
    if (f.maxDuration > 0) {
      list = list.filter((fl) => (fl.durationMinutes ?? 0) <= f.maxDuration);
    }
    // Filtro: escalas
    if (f.stops === 'directo') list = list.filter((fl) => fl.stops === 0);
    else if (f.stops === '1') list = list.filter((fl) => fl.stops === 1);
    else if (f.stops === '2+') list = list.filter((fl) => fl.stops >= 2);

    // Filtro: aerolínea (si hay alguna marcada)
    if (f.airlines.length > 0) {
      list = list.filter((fl) => f.airlines.includes(fl.airline));
    }

    // Ordenación
    if (f.sortBy === 'precio') {
      list.sort((a, b) => Number(a.pricePerPerson) - Number(b.pricePerPerson));
    } else if (f.sortBy === 'duracion') {
      list.sort((a, b) => (a.durationMinutes ?? 0) - (b.durationMinutes ?? 0));
    }
    // 'cercania': ya viene ordenado por el backend; mantener ese orden

    return list;
  });

  /** Destinos ordenados: primero Perú, luego el resto. */
  readonly sortedDestinations = computed(() => {
    const all = this.destinations();
    return [
      ...all.filter((d: any) => d.country === 'Peru' || d.country === 'Perú'),
      ...all.filter((d: any) => d.country !== 'Peru' && d.country !== 'Perú'),
    ];
  });

  constructor(
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private draftService: PackageDraftService,
    private toast: ToastService,
    private auth: AuthService,
  ) {}

  ngOnInit() {
    this.api.get<{ iataCode: string; city: string; country: string }[]>('destinations/origins').subscribe((data) => {
      this.origins.set(data);
      // Pre-seleccionar Lima si no hay origen ya elegido
      if (!this.searchForm.origin && data.some((o) => o.iataCode === 'LIM')) {
        this.searchForm.origin = 'LIM';
        // Recargar destinos filtrados para el origen preseleccionado
        this.api.get<any[]>('destinations', { originIata: 'LIM' }).subscribe((dests) => {
          this.destinations.set(dests);
        });
        return;
      }
    });

    this.api.get<any[]>('destinations').subscribe((data) => {
      this.destinations.set(data);
      // Pre-seleccionar el destino si viene desde la página de detalle (US-006)
      const destId = this.route.snapshot.queryParamMap.get('destinationId');
      if (destId) {
        this.searchForm.destinationId = destId;
        // Recargar orígenes filtrados para el destino preseleccionado
        this.onRouteChange();
      }
    });

    // Cargar recomendaciones si hay señales de búsqueda previas
    const signals = this.draftService.getSearchSignals();
    if (signals.viewedDestinationTypes.length > 0) {
      this.cargarRecomendaciones(signals);
    }
  }

  search() {
    // Validar: origen igual a destino
    const selectedDest = this.destinations().find((d) => String(d.id) === String(this.searchForm.destinationId));
    const selectedOrigin = this.origins().find((o) => o.iataCode === this.searchForm.origin);
    if (this.searchForm.origin && this.searchForm.destinationId && selectedOrigin && selectedDest
        && selectedOrigin.city === selectedDest.city) {
      this.originDestinationError.set('El origen y el destino no pueden ser iguales');
      return;
    }
    this.originDestinationError.set('');

    // Validar pasajeros: mínimo 1, máximo 9
    const pax = Number(this.searchForm.passengers);
    if (!pax || pax < 1) {
      this.passengersError.set('La cantidad de pasajeros debe ser al menos 1');
      return;
    }
    this.passengersError.set('');

    // Validar fecha: debe ser hoy o futura
    if (this.searchForm.departureDate && this.searchForm.departureDate < this.today) {
      this.dateError.set('Elige una fecha a partir de hoy.');
      return;
    }
    this.dateError.set('');

    if (!this.searchForm.destinationId || !this.searchForm.departureDate) return;

    this.loading.set(true);
    this.searched.set(false);
    this.allFlights.set([]);

    // Registrar el tipo del destino seleccionado como señal de búsqueda
    if (selectedDest?.type) {
      this.draftService.recordViewedDestinationType(selectedDest.type);
    }

    this.api
      .get<any[]>(`destinations/${this.searchForm.destinationId}/flights`, {
        origin: this.searchForm.origin,
        departureDate: this.searchForm.departureDate,
        passengers: this.searchForm.passengers,
      })
      .subscribe({
        next: (data) => {
          this.allFlights.set(data);
          this.resetFilters();
          // Inicializar el slider de duración al máximo disponible
          const max = data.length ? Math.max(...data.map((f: any) => f.durationMinutes ?? 0)) : 0;
          this.filters.maxDuration = max;
          this.loading.set(false);
          this.searched.set(true);
          // Actualizar recomendaciones con la nueva señal
          const signals = this.draftService.getSearchSignals();
          if (signals.viewedDestinationTypes.length > 0) {
            this.cargarRecomendaciones(signals);
          }
        },
        error: () => {
          this.loading.set(false);
          this.searched.set(true);
        },
      });
  }

  /** Cuando cambia origen o destino: recarga destinos u orígenes filtrados y recalcula el error de misma ruta. */
  onRouteChange() {
    // Cuando cambia el origen, recargar los destinos válidos para ese origen.
    if (this.searchForm.origin) {
      this.api
        .get<any[]>('destinations', { originIata: this.searchForm.origin })
        .subscribe((data) => {
          this.destinations.set(data);
          // Si el destino actual ya no está disponible desde el nuevo origen, limpiarlo.
          if (
            this.searchForm.destinationId &&
            !data.some((d) => String(d.id) === String(this.searchForm.destinationId))
          ) {
            this.searchForm.destinationId = '';
          }
          this.checkSameRouteError();
        });
    } else {
      // Sin origen seleccionado, mostrar todos los destinos.
      this.api.get<any[]>('destinations').subscribe((data) => {
        this.destinations.set(data);
        this.checkSameRouteError();
      });
    }

    // Cuando cambia el destino, recargar los orígenes válidos para ese destino.
    if (this.searchForm.destinationId) {
      this.api
        .get<{ iataCode: string; city: string; country: string }[]>('destinations/origins', {
          destinationId: this.searchForm.destinationId,
        })
        .subscribe((data) => {
          this.origins.set(data);
          // Si el origen actual ya no es válido para el nuevo destino, limpiarlo.
          if (this.searchForm.origin && !data.some((o) => o.iataCode === this.searchForm.origin)) {
            this.searchForm.origin = '';
          }
          this.checkSameRouteError();
        });
    } else {
      this.api
        .get<{ iataCode: string; city: string; country: string }[]>('destinations/origins')
        .subscribe((data) => {
          this.origins.set(data);
          this.checkSameRouteError();
        });
    }
  }

  /** Verifica si origen y destino apuntan a la misma ciudad. */
  private checkSameRouteError() {
    const selectedDest = this.destinations().find((d) => String(d.id) === String(this.searchForm.destinationId));
    const selectedOrigin = this.origins().find((o) => o.iataCode === this.searchForm.origin);
    if (this.searchForm.origin && this.searchForm.destinationId && selectedOrigin && selectedDest
        && selectedOrigin.city === selectedDest.city) {
      this.originDestinationError.set('El origen y el destino no pueden ser iguales');
    } else {
      this.originDestinationError.set('');
    }
  }

  /** Limpia el error de fecha cuando el usuario cambia la fecha. */
  onDateChange() {
    if (this.searchForm.departureDate && this.searchForm.departureDate < this.today) {
      this.dateError.set('Elige una fecha a partir de hoy.');
    } else {
      this.dateError.set('');
    }
  }

  /** Limpia el error de pasajeros cuando el usuario cambia el valor. */
  onPassengersChange() {
    const pax = Number(this.searchForm.passengers);
    if (!pax || pax < 1) {
      this.passengersError.set('La cantidad de pasajeros debe ser al menos 1');
    } else {
      this.passengersError.set('');
    }
  }

  /** Carga recomendaciones del backend con las señales actuales. */
  private cargarRecomendaciones(signals: { viewedDestinationTypes: string[]; priceRangeFilter: { min: number; max: number } | null }) {
    this.api.post<any[]>('recommendations', { searchSignals: signals }).subscribe({
      next: (data) => this.recommendations.set(data ?? []),
      error: () => {}, // silencioso
    });
  }

  /** Texto que resume los tipos buscados para el encabezado de recomendaciones. */
  busquedaTipos(): string {
    const tipos = this.draftService.getSearchSignals().viewedDestinationTypes;
    const MAP: Record<string, string> = { PLAYA: 'playa', CIUDAD: 'ciudad', AVENTURA: 'aventura', CULTURA: 'cultura' };
    return tipos.map((t) => MAP[t] ?? t.toLowerCase()).join(' y ');
  }

  /** Devuelve la URL de imagen para un destino dado su nombre de ciudad o tipo. */
  getDestinationImage(dest: any): string {
    if (dest.imageUrl) return dest.imageUrl;
    const cityKey = (dest.city ?? '').toLowerCase();
    const cityMatch = CITY_IMAGE_MAP[cityKey];
    if (cityMatch) return cityMatch;
    // Coincidencia parcial
    for (const key of Object.keys(CITY_IMAGE_MAP)) {
      if (cityKey.includes(key) || key.includes(cityKey)) return CITY_IMAGE_MAP[key];
    }
    return TYPE_IMAGE_MAP[dest.type] ?? DEFAULT_IMAGE;
  }

  /** Botón "Armar mi viaje": pide un quick-package y navega al armador. */
  armarViaje(destinationId: number) {
    this.armando.set(destinationId);
    const user = this.auth.currentUser();
    this.api.post<any>('recommendations/quick-package', { destinationId }).subscribe({
      next: (draft) => {
        this.draftService.save({
          ownerId: user?.id ?? null,
          step: 1,
          destinationId: draft.destinationId,
          flightId: draft.flightId,
          returnFlightId: null,
          departureDate: draft.departureDate,
          passengers: 1,
          hotelId: draft.hotelId ?? null,
          checkIn: draft.departureDate,
          checkOut: draft.departureDate,
          activitySelections: (draft.activityIds ?? []).map((id: number) => ({ activityId: id, quantity: 1 })),
          extraIds: [],
          pointsToRedeem: 0,
        });
        this.armando.set(null);
        void this.router.navigate(['/packages/new']);
      },
      error: (err: unknown) => {
        this.armando.set(null);
        this.toast.error(apiErrorMessage(err, 'No pudimos preparar tu viaje'));
      },
    });
  }

  /** Selecciona un destino desde la cuadrícula y registra su tipo como señal. */
  selectDestination(dest: any) {
    this.searchForm.destinationId = dest.id;
    if (dest.type) {
      this.draftService.recordViewedDestinationType(dest.type);
    }
    this.onRouteChange();
    // Hacer scroll al buscador
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  selectFlight(flight: any) {
    // Guardar el flightId en el draft y navegar al armador.
    // El armador (PackageBuilderComponent) llama a state.start() con los query params.
    const salida = new Date(flight.departureDate);
    const fecha = `${salida.getUTCFullYear()}-${String(salida.getUTCMonth() + 1).padStart(2, '0')}-${String(salida.getUTCDate()).padStart(2, '0')}`;
    this.router.navigate(['/packages/new'], {
      queryParams: {
        flightId: flight.id,
        destinationId: this.searchForm.destinationId,
        departureDate: fecha,
        passengers: this.searchForm.passengers,
        flightPrice: flight.pricePerPerson,
      },
    });
  }

  /** Activa o desactiva una aerolínea del filtro de checkboxes. */
  toggleAirline(airline: string) {
    const idx = this.filters.airlines.indexOf(airline);
    if (idx >= 0) {
      this.filters.airlines = this.filters.airlines.filter((a) => a !== airline);
    } else {
      this.filters.airlines = [...this.filters.airlines, airline];
    }
  }

  /** Vuelve todos los filtros a su estado inicial (sin borrar los resultados). */
  resetFilters() {
    const max = this.allFlights().length
      ? Math.max(...this.allFlights().map((f: any) => f.durationMinutes ?? 0))
      : 0;
    this.filters = {
      sortBy: 'cercania',
      minPrice: null,
      maxPrice: null,
      maxDuration: max,
      stops: 'todos',
      airlines: [],
    };
  }
}
