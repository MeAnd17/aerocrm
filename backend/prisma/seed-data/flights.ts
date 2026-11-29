// Vuelos de la carga de arranque (TS-005, TS-014).
// Las fechas se calculan desde la fecha de referencia (SEED_REFERENCE_DATE o el día de ejecución)
// para que siempre existan vuelos futuros, incluido el día de la sustentación.
// Cada vuelo sembrado tiene un número de vuelo único: es su clave para que la carga sea idempotente.
// La generación es determinística: misma fecha de referencia, mismos vuelos.
//
// Densidad: cada ruta tiene 6 salidas DIARIAS durante los ~4 meses siguientes a la referencia,
// repartidas en las cuatro franjas del día (madrugada, mañana, tarde y noche), con 3-4 aerolíneas
// por ruta, mezcla de clases (económica, premium y ejecutiva) y opciones directas y con escala.
// Así la búsqueda por fecha exacta siempre encuentra resultados variados, sin depender de ventanas de ±N días.
// Rutas multi-origen (US-sprint3): vuelos entre ciudades distintas de Lima para enriquecer el buscador.
//
// Numeración: los vuelos sembrados usan el rango 9017+ (por encima del 9001-9016 que reserva el
// historial de compras en seed.ts), así nunca colisionan con esos vuelos de demostración.
import { FlightClass } from '@prisma/client';

export interface FlightSeed {
  flightNumber: string;
  from: string; // IATA
  to: string; // IATA
  airline: string;
  dayOffset: number; // días desde la fecha de referencia (negativo = vuelo pasado)
  departureUtc: string; // HH:MM
  durationMinutes: number;
  stops: number;
  classType: FlightClass;
  pricePerPerson: number; // soles, ida, por persona
  seatsAvailable: number;
}

interface Carrier {
  code: string;
  name: string;
  stops: number;
}

interface Route {
  to: string;
  carriers: Carrier[];
  basePrice: number; // económica en soles, sin escalas o con la escala habitual de la ruta
  directMinutes: number; // duración sin escalas (o con la escala habitual si no hay directo)
}

// ── Aerolíneas reales por tipo de ruta ────────────────────────────────────────
const LATAM = 'LATAM';
const AVIANCA = 'Avianca';
const COPA = 'Copa Airlines';
const AMERICAN = 'American Airlines';
const UNITED = 'United Airlines';
const AIR_FRANCE = 'Air France';
const IBERIA = 'Iberia';
const TAP = 'TAP Air Portugal';
const JAPAN_AIRLINES = 'Japan Airlines';
const SKY = 'Sky Airline';
const VUELING = 'Vueling';
const RYANAIR = 'Ryanair';
const JETSMART = 'JetSmart';
const WINGO = 'Wingo';

/**
 * Rutas desde Lima. Precios económicos en soles, realistas según la duración:
 *   cortas   (< 2 h):  S/180-350  · ejecutiva S/450-800
 *   medianas (2-5 h):  S/350-700  · ejecutiva S/900-1800
 *   largas   (5-10 h): S/900-1600 · ejecutiva S/2500-4500
 *   muy largas (10 h+): S/1400-2200 · ejecutiva S/4000-7000
 * Aerolíneas: Europa → LATAM/Air France/Iberia/TAP · EEUU → LATAM/American/United ·
 * Asia → LATAM/Japan Airlines · Sudamérica → LATAM/Avianca/Copa/Sky/JetSmart.
 * Escalas: las rutas con servicio directo incluyen además una versión con 1 escala (más barata);
 * las rutas que solo se alcanzan con conexión (Cancún, Roma, Sevilla, Tokio, etc.) son todas con escala.
 * Duraciones directas según la realidad: Bogotá 3 h, Buenos Aires 4 h, Miami 7 h, Madrid 12 h,
 * París 13 h, Nueva York 8 h; cada escala suma ~3 h (Miami 10 h, Madrid 15 h, París 16 h, NY 11 h).
 * El orden de las aerolíneas se mantiene: la primera es la que usa el historial de compras (seed.ts).
 */
export const ROUTES: Route[] = [
  // ── Cortas (1-2 h) ────────────────────────────────────────────────────────────
  { to: 'CUZ', basePrice: 280, directMinutes:  95, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'SK', name: SKY, stops: 0 }, { code: 'JS', name: JETSMART, stops: 0 }] },
  // ── Medianas y largas (3-8 h) ─────────────────────────────────────────────────
  { to: 'BOG', basePrice: 550, directMinutes: 180, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  { to: 'SCL', basePrice: 600, directMinutes: 240, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'SK', name: SKY, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }] },
  { to: 'EZE', basePrice: 650, directMinutes: 240, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { to: 'MIA', basePrice: 600, directMinutes: 420, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }] },
  { to: 'CUN', basePrice: 580, directMinutes: 330, carriers: [{ code: 'CM', name: COPA, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { to: 'GRU', basePrice: 620, directMinutes: 300, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { to: 'GIG', basePrice: 680, directMinutes: 330, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }] },
  { to: 'PTY', basePrice: 480, directMinutes: 220, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'WO', name: WINGO, stops: 1 }] },
  { to: 'BAQ', basePrice: 560, directMinutes: 270, carriers: [{ code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { to: 'MDE', basePrice: 520, directMinutes: 230, carriers: [{ code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { to: 'CTG', basePrice: 580, directMinutes: 290, carriers: [{ code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { to: 'OAX', basePrice: 1150, directMinutes: 480, carriers: [{ code: 'CM', name: COPA, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  // ── Intercontinentales Europa (10 h+) ───────────────────────────────────────
  { to: 'MAD', basePrice: 1300, directMinutes: 720, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'AF', name: AIR_FRANCE, stops: 1 }, { code: 'TP', name: TAP, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { to: 'CDG', basePrice: 1350, directMinutes: 780, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }, { code: 'TP', name: TAP, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { to: 'FCO', basePrice: 1300, directMinutes: 840, carriers: [{ code: 'IB', name: IBERIA, stops: 1 }, { code: 'AF', name: AIR_FRANCE, stops: 1 }, { code: 'TP', name: TAP, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { to: 'LIS', basePrice: 1200, directMinutes: 780, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }, { code: 'AF', name: AIR_FRANCE, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { to: 'SVQ', basePrice: 1400, directMinutes: 870, carriers: [{ code: 'IB', name: IBERIA, stops: 1 }, { code: 'AF', name: AIR_FRANCE, stops: 1 }, { code: 'TP', name: TAP, stops: 1 }] },
  // ── Intercontinentales Asia y Norteamérica ───────────────────────────────────
  { to: 'NRT', basePrice: 1900, directMinutes: 1080, carriers: [{ code: 'JL', name: JAPAN_AIRLINES, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }, { code: 'AA', name: AMERICAN, stops: 1 }] },
  { to: 'JFK', basePrice: 1750, directMinutes: 480, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 1 }, { code: 'UA', name: UNITED, stops: 1 }] },
];

export const CLASS_FACTOR: Record<FlightClass, number> = {
  ECONOMY: 1,
  PREMIUM_ECONOMY: 1.6,
  BUSINESS: 2.6,
  FIRST_CLASS: 4,
};

/** Rutas multi-origen: vuelos entre ciudades que NO son Lima como origen. */
interface MultiRoute {
  from: string;
  to: string;
  carriers: Carrier[];
  basePrice: number;
  directMinutes: number;
}

/**
 * Precios económicos en soles proporcionales a la distancia (mismo criterio de duración que ROUTES).
 * Aerolíneas: entre ciudades latinoamericanas → Avianca/Copa/LATAM/Sky ·
 * Europa entre sí → Iberia/TAP/Air France/Vueling/Ryanair · rutas con EEUU → American/United/LATAM.
 */
export const MULTI_ORIGIN_ROUTES: MultiRoute[] = [
  // ── Cortas (< 2 h) ────────────────────────────────────────────────────────────
  { from: 'EZE', to: 'SCL', basePrice: 300, directMinutes:  95, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'SK', name: SKY, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'SCL', to: 'EZE', basePrice: 300, directMinutes:  95, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'SK', name: SKY, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'MIA', to: 'CUN', basePrice: 300, directMinutes: 115, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'CUN', to: 'MIA', basePrice: 300, directMinutes: 115, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'BOG', to: 'CTG', basePrice: 260, directMinutes:  60, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'CM', name: COPA, stops: 0 }] },
  { from: 'MAD', to: 'LIS', basePrice: 280, directMinutes:  85, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'TP', name: TAP, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }] },
  // ── Medianas (2-5 h) ──────────────────────────────────────────────────────────
  { from: 'EZE', to: 'GIG', basePrice: 560, directMinutes: 165, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }] },
  { from: 'JFK', to: 'MIA', basePrice: 480, directMinutes: 185, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'JFK', to: 'CUN', basePrice: 550, directMinutes: 230, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'MIA', to: 'CTG', basePrice: 420, directMinutes: 175, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'CM', name: COPA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 1 }] },
  { from: 'MIA', to: 'JFK', basePrice: 480, directMinutes: 185, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'SCL', to: 'CUN', basePrice: 600, directMinutes: 240, carriers: [{ code: 'LA', name: LATAM, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }] },
  { from: 'BOG', to: 'MIA', basePrice: 520, directMinutes: 185, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'MAD', to: 'FCO', basePrice: 420, directMinutes: 145, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }, { code: 'FR', name: RYANAIR, stops: 0 }] },
  { from: 'MAD', to: 'CDG', basePrice: 390, directMinutes: 135, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }] },
  { from: 'CDG', to: 'FCO', basePrice: 380, directMinutes: 130, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }] },
  { from: 'CDG', to: 'LIS', basePrice: 420, directMinutes: 155, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'TP', name: TAP, stops: 0 }, { code: 'VY', name: VUELING, stops: 1 }] },
  { from: 'CDG', to: 'MAD', basePrice: 390, directMinutes: 135, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'IB', name: IBERIA, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }] },
  { from: 'CUN', to: 'JFK', basePrice: 550, directMinutes: 230, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'CUN', to: 'BOG', basePrice: 480, directMinutes: 220, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'CM', name: COPA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  // ── Largas (5-10 h) ───────────────────────────────────────────────────────────
  { from: 'EZE', to: 'MIA', basePrice: 1400, directMinutes: 540, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }] },
  { from: 'MIA', to: 'EZE', basePrice: 1400, directMinutes: 545, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }] },
  { from: 'JFK', to: 'CDG', basePrice: 1300, directMinutes: 435, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }] },
  { from: 'SCL', to: 'MIA', basePrice: 1350, directMinutes: 540, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'BOG', to: 'JFK', basePrice: 1050, directMinutes: 320, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  // ── Nuevas rutas cortas (< 2 h) ──────────────────────────────────────────────
  { from: 'BOG', to: 'MDE', basePrice: 220, directMinutes:  45, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'MDE', to: 'BOG', basePrice: 220, directMinutes:  45, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'BOG', to: 'CTG', basePrice: 260, directMinutes:  60, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'CTG', to: 'BOG', basePrice: 260, directMinutes:  60, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'MDE', to: 'CTG', basePrice: 240, directMinutes:  55, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'CTG', to: 'MDE', basePrice: 240, directMinutes:  55, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'FCO', to: 'MAD', basePrice: 420, directMinutes: 145, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }, { code: 'FR', name: RYANAIR, stops: 0 }] },
  { from: 'FCO', to: 'CDG', basePrice: 380, directMinutes: 130, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }] },
  { from: 'FCO', to: 'LIS', basePrice: 450, directMinutes: 170, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'IB', name: IBERIA, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }] },
  { from: 'LIS', to: 'MAD', basePrice: 280, directMinutes:  85, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'IB', name: IBERIA, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }] },
  { from: 'LIS', to: 'CDG', basePrice: 420, directMinutes: 155, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'VY', name: VUELING, stops: 1 }] },
  { from: 'LIS', to: 'FCO', basePrice: 450, directMinutes: 170, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'IB', name: IBERIA, stops: 0 }, { code: 'FR', name: RYANAIR, stops: 0 }] },
  { from: 'GIG', to: 'GRU', basePrice: 290, directMinutes:  65, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'GRU', to: 'GIG', basePrice: 290, directMinutes:  65, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  // ── Nuevas rutas medianas (2-5 h) ────────────────────────────────────────────
  { from: 'BOG', to: 'PTY', basePrice: 480, directMinutes: 110, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'BOG', to: 'CUN', basePrice: 680, directMinutes: 265, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'CM', name: COPA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'BOG', to: 'SCL', basePrice: 780, directMinutes: 300, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'BOG', to: 'EZE', basePrice: 920, directMinutes: 390, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'EZE', to: 'BOG', basePrice: 920, directMinutes: 390, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'BOG', to: 'CUZ', basePrice: 650, directMinutes: 240, carriers: [{ code: 'LA', name: LATAM, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'SCL', to: 'BOG', basePrice: 780, directMinutes: 300, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'SCL', to: 'CUZ', basePrice: 620, directMinutes: 230, carriers: [{ code: 'LA', name: LATAM, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'EZE', to: 'CUZ', basePrice: 680, directMinutes: 260, carriers: [{ code: 'LA', name: LATAM, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'EZE', to: 'SCL', basePrice: 300, directMinutes:  95, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'SK', name: SKY, stops: 0 }, { code: 'JS', name: JETSMART, stops: 0 }] },
  { from: 'SCL', to: 'EZE', basePrice: 300, directMinutes:  95, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'SK', name: SKY, stops: 0 }, { code: 'JS', name: JETSMART, stops: 0 }] },
  { from: 'MDE', to: 'PTY', basePrice: 400, directMinutes: 115, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'CTG', to: 'PTY', basePrice: 420, directMinutes: 125, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'PTY', to: 'BOG', basePrice: 480, directMinutes: 110, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'PTY', to: 'CUN', basePrice: 560, directMinutes: 170, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'CUN', to: 'PTY', basePrice: 560, directMinutes: 170, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'GRU', to: 'EZE', basePrice: 440, directMinutes: 150, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'GIG', to: 'EZE', basePrice: 480, directMinutes: 165, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'GRU', to: 'CUZ', basePrice: 820, directMinutes: 310, carriers: [{ code: 'LA', name: LATAM, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'GIG', to: 'CUZ', basePrice: 860, directMinutes: 330, carriers: [{ code: 'LA', name: LATAM, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'JFK', to: 'FCO', basePrice: 1200, directMinutes: 480, carriers: [{ code: 'UA', name: UNITED, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'AF', name: AIR_FRANCE, stops: 1 }] },
  { from: 'JFK', to: 'MAD', basePrice: 1150, directMinutes: 455, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }] },
  { from: 'JFK', to: 'LIS', basePrice: 1100, directMinutes: 420, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 1 }] },
  { from: 'JFK', to: 'BOG', basePrice: 1050, directMinutes: 320, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'MIA', to: 'BOG', basePrice: 520, directMinutes: 185, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'MIA', to: 'PTY', basePrice: 440, directMinutes: 165, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'PTY', to: 'MIA', basePrice: 440, directMinutes: 165, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'MDE', to: 'MIA', basePrice: 580, directMinutes: 195, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'CTG', to: 'MIA', basePrice: 600, directMinutes: 210, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'PTY', to: 'JFK', basePrice: 980, directMinutes: 320, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }, { code: 'AA', name: AMERICAN, stops: 1 }] },
  { from: 'JFK', to: 'PTY', basePrice: 980, directMinutes: 325, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }, { code: 'AA', name: AMERICAN, stops: 1 }] },
  { from: 'CUN', to: 'MAD', basePrice: 1350, directMinutes: 585, carriers: [{ code: 'IB', name: IBERIA, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  // ── Nuevas rutas largas e intercontinentales (5-14 h) ────────────────────────
  { from: 'EZE', to: 'MAD', basePrice: 1600, directMinutes: 780, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'TP', name: TAP, stops: 1 }] },
  { from: 'MAD', to: 'EZE', basePrice: 1600, directMinutes: 780, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'TP', name: TAP, stops: 1 }] },
  { from: 'EZE', to: 'LIS', basePrice: 1500, directMinutes: 720, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'LIS', to: 'EZE', basePrice: 1500, directMinutes: 720, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'GRU', to: 'MIA', basePrice: 1350, directMinutes: 510, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }] },
  { from: 'MIA', to: 'GRU', basePrice: 1350, directMinutes: 510, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }] },
  { from: 'GRU', to: 'LIS', basePrice: 1450, directMinutes: 600, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }] },
  { from: 'LIS', to: 'GRU', basePrice: 1450, directMinutes: 600, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }] },
  { from: 'MAD', to: 'BOG', basePrice: 1380, directMinutes: 660, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'MAD', to: 'MIA', basePrice: 1300, directMinutes: 600, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }] },
  { from: 'MIA', to: 'MAD', basePrice: 1300, directMinutes: 600, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }] },
  { from: 'MAD', to: 'JFK', basePrice: 1150, directMinutes: 455, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }] },
  { from: 'CDG', to: 'JFK', basePrice: 1300, directMinutes: 435, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }] },
  { from: 'SCL', to: 'MAD', basePrice: 1550, directMinutes: 780, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'TP', name: TAP, stops: 1 }] },
  { from: 'MAD', to: 'SCL', basePrice: 1550, directMinutes: 780, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'TP', name: TAP, stops: 1 }] },
];

/**
 * Rutas multi-origen adicionales (sprint 3): vuelos entre ciudades no-Lima solicitados explícitamente.
 * Numeración en rango 15000+ para no colisionar con los 9017+ del bloque anterior.
 * Aerolíneas: Latinoamérica → Avianca/Copa/LATAM · Europa ↔ América → Iberia/TAP/Air France/American ·
 * dentro de Europa → Iberia/Air France/TAP/Vueling · rutas Brasil → LATAM/TAP/Avianca.
 */
export const SPRINT3_ROUTES: MultiRoute[] = [
  // ── Bogotá como origen ────────────────────────────────────────────────────────
  { from: 'BOG', to: 'CUZ', basePrice:  650, directMinutes: 240, carriers: [{ code: 'AV', name: AVIANCA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'BOG', to: 'MDE', basePrice:  220, directMinutes:  45, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'BOG', to: 'CTG', basePrice:  260, directMinutes:  60, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'BOG', to: 'PTY', basePrice:  480, directMinutes: 110, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'BOG', to: 'EZE', basePrice:  920, directMinutes: 390, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'BOG', to: 'SCL', basePrice:  780, directMinutes: 300, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  // ── Buenos Aires como origen ──────────────────────────────────────────────────
  { from: 'EZE', to: 'CUZ', basePrice:  680, directMinutes: 260, carriers: [{ code: 'LA', name: LATAM, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'EZE', to: 'GRU', basePrice:  440, directMinutes: 150, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'EZE', to: 'GIG', basePrice:  480, directMinutes: 165, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'EZE', to: 'BOG', basePrice:  920, directMinutes: 390, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'EZE', to: 'MAD', basePrice: 1600, directMinutes: 780, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'TP', name: TAP, stops: 1 }] },
  // ── Santiago como origen ──────────────────────────────────────────────────────
  { from: 'SCL', to: 'CUZ', basePrice:  620, directMinutes: 230, carriers: [{ code: 'LA', name: LATAM, stops: 1 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'SCL', to: 'EZE', basePrice:  300, directMinutes:  95, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'SK', name: SKY, stops: 0 }, { code: 'JS', name: JETSMART, stops: 0 }] },
  { from: 'SCL', to: 'BOG', basePrice:  780, directMinutes: 300, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'SCL', to: 'MIA', basePrice: 1350, directMinutes: 540, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  // ── Medellín como origen ──────────────────────────────────────────────────────
  { from: 'MDE', to: 'BOG', basePrice:  220, directMinutes:  45, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'MDE', to: 'CTG', basePrice:  240, directMinutes:  55, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'MDE', to: 'PTY', basePrice:  400, directMinutes: 115, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'MDE', to: 'MIA', basePrice:  580, directMinutes: 195, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  // ── Cartagena como origen ─────────────────────────────────────────────────────
  { from: 'CTG', to: 'BOG', basePrice:  260, directMinutes:  60, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'CTG', to: 'MDE', basePrice:  240, directMinutes:  55, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'WO', name: WINGO, stops: 0 }] },
  { from: 'CTG', to: 'PTY', basePrice:  420, directMinutes: 125, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'CTG', to: 'MIA', basePrice:  600, directMinutes: 210, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  // ── Panamá como origen ────────────────────────────────────────────────────────
  { from: 'PTY', to: 'BOG', basePrice:  480, directMinutes: 110, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'PTY', to: 'MIA', basePrice:  440, directMinutes: 165, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'PTY', to: 'JFK', basePrice:  980, directMinutes: 320, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }, { code: 'AA', name: AMERICAN, stops: 1 }] },
  { from: 'PTY', to: 'CUN', basePrice:  560, directMinutes: 170, carriers: [{ code: 'CM', name: COPA, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  // ── Miami como origen ─────────────────────────────────────────────────────────
  { from: 'MIA', to: 'JFK', basePrice:  480, directMinutes: 185, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'MIA', to: 'BOG', basePrice:  520, directMinutes: 185, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'MIA', to: 'CUN', basePrice:  300, directMinutes: 115, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'MIA', to: 'EZE', basePrice: 1400, directMinutes: 545, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }] },
  { from: 'MIA', to: 'MAD', basePrice: 1300, directMinutes: 600, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }] },
  // ── Nueva York como origen ────────────────────────────────────────────────────
  { from: 'JFK', to: 'MIA', basePrice:  480, directMinutes: 185, carriers: [{ code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'LA', name: LATAM, stops: 1 }] },
  { from: 'JFK', to: 'MAD', basePrice: 1150, directMinutes: 455, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }] },
  { from: 'JFK', to: 'CDG', basePrice: 1300, directMinutes: 435, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }] },
  { from: 'JFK', to: 'FCO', basePrice: 1200, directMinutes: 480, carriers: [{ code: 'UA', name: UNITED, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'AF', name: AIR_FRANCE, stops: 1 }] },
  { from: 'JFK', to: 'BOG', basePrice: 1050, directMinutes: 320, carriers: [{ code: 'AV', name: AVIANCA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  // ── Madrid como origen ────────────────────────────────────────────────────────
  { from: 'MAD', to: 'CDG', basePrice:  390, directMinutes: 135, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }] },
  { from: 'MAD', to: 'FCO', basePrice:  420, directMinutes: 145, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }, { code: 'FR', name: RYANAIR, stops: 0 }] },
  { from: 'MAD', to: 'LIS', basePrice:  280, directMinutes:  85, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'TP', name: TAP, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }] },
  { from: 'MAD', to: 'EZE', basePrice: 1600, directMinutes: 780, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'TP', name: TAP, stops: 1 }] },
  { from: 'MAD', to: 'MIA', basePrice: 1300, directMinutes: 600, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }, { code: 'UA', name: UNITED, stops: 1 }] },
  // ── París como origen ─────────────────────────────────────────────────────────
  { from: 'CDG', to: 'MAD', basePrice:  390, directMinutes: 135, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'IB', name: IBERIA, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }] },
  { from: 'CDG', to: 'FCO', basePrice:  380, directMinutes: 130, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }] },
  { from: 'CDG', to: 'LIS', basePrice:  420, directMinutes: 155, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'TP', name: TAP, stops: 0 }, { code: 'VY', name: VUELING, stops: 1 }] },
  { from: 'CDG', to: 'JFK', basePrice: 1300, directMinutes: 435, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'UA', name: UNITED, stops: 0 }, { code: 'AA', name: AMERICAN, stops: 0 }] },
  // ── Roma como origen ──────────────────────────────────────────────────────────
  { from: 'FCO', to: 'MAD', basePrice:  420, directMinutes: 145, carriers: [{ code: 'IB', name: IBERIA, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }, { code: 'FR', name: RYANAIR, stops: 0 }] },
  { from: 'FCO', to: 'CDG', basePrice:  380, directMinutes: 130, carriers: [{ code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }] },
  { from: 'FCO', to: 'LIS', basePrice:  450, directMinutes: 170, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'IB', name: IBERIA, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }] },
  // ── Lisboa como origen ────────────────────────────────────────────────────────
  { from: 'LIS', to: 'MAD', basePrice:  280, directMinutes:  85, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'IB', name: IBERIA, stops: 0 }, { code: 'VY', name: VUELING, stops: 0 }] },
  { from: 'LIS', to: 'CDG', basePrice:  420, directMinutes: 155, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'AF', name: AIR_FRANCE, stops: 0 }, { code: 'VY', name: VUELING, stops: 1 }] },
  { from: 'LIS', to: 'FCO', basePrice:  450, directMinutes: 170, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'IB', name: IBERIA, stops: 0 }, { code: 'FR', name: RYANAIR, stops: 0 }] },
  { from: 'LIS', to: 'EZE', basePrice: 1500, directMinutes: 720, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }, { code: 'LA', name: LATAM, stops: 1 }] },
  // ── São Paulo como origen ─────────────────────────────────────────────────────
  { from: 'GRU', to: 'GIG', basePrice:  290, directMinutes:  65, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'GRU', to: 'EZE', basePrice:  440, directMinutes: 150, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'GRU', to: 'LIS', basePrice: 1450, directMinutes: 600, carriers: [{ code: 'TP', name: TAP, stops: 0 }, { code: 'LA', name: LATAM, stops: 0 }, { code: 'IB', name: IBERIA, stops: 1 }] },
  // ── Rio de Janeiro como origen ────────────────────────────────────────────────
  { from: 'GIG', to: 'GRU', basePrice:  290, directMinutes:  65, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 0 }, { code: 'CM', name: COPA, stops: 1 }] },
  { from: 'GIG', to: 'EZE', basePrice:  480, directMinutes: 165, carriers: [{ code: 'LA', name: LATAM, stops: 0 }, { code: 'AV', name: AVIANCA, stops: 1 }, { code: 'CM', name: COPA, stops: 1 }] },
];

/**
 * Fechas de salida DIARIAS durante los ~4 meses siguientes a la referencia.
 * Con la búsqueda por fecha exacta, cualquier día elegido en ese periodo encuentra al menos 6 salidas.
 */
export const OUTBOUND_OFFSETS = Array.from({ length: 120 }, (_, k) => k + 1);
/** Alias mantenido por compatibilidad; mismo rango diario que OUTBOUND_OFFSETS. */
export const OUTBOUND_OFFSETS_6M = OUTBOUND_OFFSETS;
/** El regreso sale 7 días después de la ida. */
export const RETURN_AFTER_DAYS = 7;

// 8 horarios, 2 por franja, en orden: madrugada (00-06), mañana (06-12), tarde (12-18), noche (18-24).
const DEPARTURE_TIMES = ['01:20', '05:05', '08:15', '10:40', '13:30', '17:00', '20:25', '22:45'];
// Desplazamientos sobre la fase diaria (r+i)%8: las 6 salidas de un día toman los índices
// fase+{0,1,2,4,5,6}, combinación que siempre cubre las 4 franjas del día (verifica todas las k).
const TIME_DELTAS = [0, 1, 2, 4, 5, 6];

function round10(n: number): number {
  return Math.round(n / 10) * 10;
}

/** Variación determinística de precio (±10 %) para que haya rangos que filtrar. */
function priceVariation(seed: number): number {
  return 1 + (((seed * 37) % 21) - 10) / 100;
}

function nextNumber(counters: Map<string, number>, code: string): string {
  // 9017+: fuera del rango 9001-9016 que usa el historial de compras (seed.ts).
  const n = (counters.get(code) ?? 9016) + 1;
  counters.set(code, n);
  return `${code}${n}`;
}

/** 6 salidas diarias: 4 económicas + 1 premium + 1 ejecutiva, rotando las 3-4 aerolíneas de la ruta. */
function dailyCombos(carriers: Carrier[], i: number): Array<{ carrier: Carrier; classType: FlightClass }> {
  const at = (k: number) => carriers[(i + k) % carriers.length];
  return [
    { carrier: at(0), classType: 'ECONOMY' },
    { carrier: at(1), classType: 'ECONOMY' },
    { carrier: at(2), classType: 'ECONOMY' },
    { carrier: at(3), classType: 'PREMIUM_ECONOMY' },
    { carrier: at(0), classType: 'ECONOMY' },
    { carrier: at(1), classType: 'BUSINESS' },
  ];
}

/**
 * Asientos variables: 1 de cada 4 vuelos casi lleno (10-30 en económica), el resto con
 * disponibilidad (50-150 en económica). Ejecutiva y premium tienen cabinas más pequeñas.
 */
function seatsFor(classType: FlightClass, seed: number): number {
  const nearlyFull = seed % 4 === 0;
  if (classType === 'ECONOMY') return nearlyFull ? 10 + (seed % 21) : 50 + (seed % 101);
  if (classType === 'PREMIUM_ECONOMY') return nearlyFull ? 8 + (seed % 13) : 20 + (seed % 31);
  return nearlyFull ? 6 + (seed % 13) : 14 + (seed % 17); // BUSINESS / FIRST_CLASS
}

/** Índice de horario para la salida c del día i de la ruta r; `shift` desplaza la fase (regresos, multi-origen). */
function timeIndex(r: number, i: number, c: number, shift = 0): number {
  const phase = (r + i + shift) % DEPARTURE_TIMES.length;
  return (phase + TIME_DELTAS[c]) % DEPARTURE_TIMES.length;
}

export function buildFlights(): FlightSeed[] {
  const flights: FlightSeed[] = [];
  const counters = new Map<string, number>();

  ROUTES.forEach((route, r) => {
    OUTBOUND_OFFSETS.forEach((offset, i) => {
      dailyCombos(route.carriers, i).forEach(({ carrier, classType }, c) => {
        const hasDirect = route.carriers.some((x) => x.stops === 0);
        const stopsExtra = carrier.stops > 0 && hasDirect ? 180 : 0;
        const duration = route.directMinutes + stopsExtra;
        const stopDiscount = stopsExtra > 0 ? 0.85 : 1;
        const seed = r * 101 + i * 7 + c * 3;
        const price = round10(route.basePrice * CLASS_FACTOR[classType] * stopDiscount * priceVariation(seed));
        const seats = seatsFor(classType, seed);
        const outboundTime = DEPARTURE_TIMES[timeIndex(r, i, c)];
        const returnTime = DEPARTURE_TIMES[timeIndex(r, i, c, 4)];

        flights.push({
          flightNumber: nextNumber(counters, carrier.code),
          from: 'LIM', to: route.to, airline: carrier.name, dayOffset: offset, departureUtc: outboundTime,
          durationMinutes: duration, stops: carrier.stops, classType, pricePerPerson: price, seatsAvailable: seats,
        });
        flights.push({
          flightNumber: nextNumber(counters, carrier.code),
          from: route.to, to: 'LIM', airline: carrier.name, dayOffset: offset + RETURN_AFTER_DAYS,
          departureUtc: returnTime,
          durationMinutes: duration, stops: carrier.stops, classType, pricePerPerson: price, seatsAvailable: seats,
        });
      });
    });
  });

  // ── Rutas multi-origen (ida solamente, sin regreso) ─────────────────────────
  MULTI_ORIGIN_ROUTES.forEach((route, r) => {
    OUTBOUND_OFFSETS.forEach((offset, i) => {
      dailyCombos(route.carriers, i).forEach(({ carrier, classType }, c) => {
        const hasDirect = route.carriers.some((x) => x.stops === 0);
        const stopsExtra = carrier.stops > 0 && hasDirect ? 120 : 0;
        const duration = route.directMinutes + stopsExtra;
        const stopDiscount = stopsExtra > 0 ? 0.88 : 1;
        // Seed distinto al de ROUTES para evitar colisiones de precio
        const seed = 10000 + r * 103 + i * 11 + c * 5;
        const price = round10(route.basePrice * CLASS_FACTOR[classType] * stopDiscount * priceVariation(seed));
        const seats = seatsFor(classType, seed);
        const time = DEPARTURE_TIMES[timeIndex(r, i, c, 2)];

        flights.push({
          flightNumber: nextNumber(counters, carrier.code),
          from: route.from, to: route.to, airline: carrier.name, dayOffset: offset, departureUtc: time,
          durationMinutes: duration, stops: carrier.stops, classType, pricePerPerson: price, seatsAvailable: seats,
        });
      });
    });
  });

  // ── Rutas multi-origen sprint 3 (rango 15000+) ───────────────────────────────
  // Contador independiente que arranca en 14999 para que el primer número sea 15000.
  const s3counters = new Map<string, number>();
  for (const key of ['LA', 'AV', 'CM', 'SK', 'JS', 'WO', 'AA', 'UA', 'IB', 'AF', 'TP', 'VY', 'FR']) {
    s3counters.set(key, 14999);
  }
  SPRINT3_ROUTES.forEach((route, r) => {
    OUTBOUND_OFFSETS.forEach((offset, i) => {
      dailyCombos(route.carriers, i).forEach(({ carrier, classType }, c) => {
        const hasDirect = route.carriers.some((x) => x.stops === 0);
        const stopsExtra = carrier.stops > 0 && hasDirect ? 120 : 0;
        const duration = route.directMinutes + stopsExtra;
        const stopDiscount = stopsExtra > 0 ? 0.88 : 1;
        const seed = 20000 + r * 107 + i * 13 + c * 7;
        const price = round10(route.basePrice * CLASS_FACTOR[classType] * stopDiscount * priceVariation(seed));
        const seats = seatsFor(classType, seed);
        const time = DEPARTURE_TIMES[timeIndex(r, i, c, 3)];

        flights.push({
          flightNumber: nextNumber(s3counters, carrier.code),
          from: route.from, to: route.to, airline: carrier.name, dayOffset: offset, departureUtc: time,
          durationMinutes: duration, stops: carrier.stops, classType, pricePerPerson: price, seatsAvailable: seats,
        });
      });
    });
  });

  return flights;
}
