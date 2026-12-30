import { Injectable } from '@angular/core';

export type ShippingZone = 'spain' | 'europe' | 'international';

export const EUROPEAN_COUNTRIES: string[] = [
  'Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czech Republic', 'Denmark',
  'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Ireland', 'Italy',
  'Latvia', 'Lithuania', 'Luxembourg', 'Malta', 'Netherlands', 'Poland', 'Portugal',
  'Romania', 'Slovakia', 'Slovenia', 'Sweden', 'Switzerland', 'Norway', 'Iceland', 'Liechtenstein'
  // Add more as needed, but exclude 'Spain'
];

@Injectable({ providedIn: 'root' })
export class ShippingService {
  getShippingZone(country: string): ShippingZone {
    if (!country) return 'international';
    const lower = country.trim().toLowerCase();
    if (lower === 'spain' || lower === 'españa') return 'spain';
    if (EUROPEAN_COUNTRIES.map(c => c.toLowerCase()).includes(lower)) return 'europe';
    return 'international';
  }

  calculateShippingCost(baseCost: number, zone: ShippingZone): number {
    // Always round up to the next even 2€
    const rounded = Math.ceil(baseCost / 2) * 2;
    const max = zone === 'spain' ? 7.5 : zone === 'europe' ? 15 : 35;
    return Math.min(rounded, max);
  }
} 