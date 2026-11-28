'use client';

/**
 * "A doctor can email the prescription to this pharmacy": one line in a pharmacy's details,
 * and nowhere else (PLAN.md section 5). It is shown where two things meet:
 *
 * - the pharmacy's own country is one where, on the research trip, a prescription sent straight
 *   to the pharmacy by email or fax was accepted at least once (`doctorSends` in
 *   data/countries/here.ts), and the trip has a line for that country (`field`): the line is
 *   the caveat, and a country without one shows nothing;
 * - OpenStreetMap has the pharmacy's email, as an address a mailto link can carry (lib/maps.ts).
 *
 * The line's data and what draws it arrive in a file of their own when such a pharmacy's
 * details are open (components/DoctorEmailParts.tsx), as the duty lookup does (lib/duty.ts):
 * here.ts is part of the prescription guidance, which is not in the first load. What the first
 * load knows is the list of codes below, and a unit test holds it equal to the data.
 *
 * No Suspense: the details never wait for it. Until the file is there the email row is as it is
 * everywhere else.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { emailAddress } from './maps';
import type { Pharmacy } from './types';

export type DoctorEmailParts = typeof import('@/components/DoctorEmailParts');

/** The countries with `doctorSends` and a `field` line in data/countries/here.ts. A unit test holds the two equal. */
export const DOCTOR_SENDS: readonly string[] = ['HR', 'DE', 'AT', 'CH', 'DK', 'NO', 'IT', 'SI', 'SK'];

/** The address the line offers to copy, or undefined where the line is not shown: the rule, in one place. */
export function doctorEmailOf(pharmacy: Pick<Pharmacy, 'country' | 'email'>): string | undefined {
  if (!pharmacy.country || !DOCTOR_SENDS.includes(pharmacy.country) || !pharmacy.email) return undefined;
  return emailAddress(pharmacy.email);
}

let loaded: DoctorEmailParts | undefined;
let loading: Promise<void> | undefined;
const waiting = new Set<() => void>();

function arrived(parts: DoctorEmailParts): void {
  loaded = parts;
  for (const tell of waiting) tell();
}

/** Asks for the line once. A request that fails is forgotten, so that the next details that need it ask again. */
export function loadDoctorEmail(): void {
  if (loaded || loading) return;
  loading = import('@/components/DoctorEmailParts').then(arrived).catch(() => {
    loading = undefined;
  });
}

/** /dev/states and /dev/map only: the line is there from the first render, on the server too (see primeGuidance). */
export function primeDoctorEmail(parts: DoctorEmailParts): void {
  arrived(parts);
}

const listen = (tell: () => void) => {
  waiting.add(tell);
  return () => {
    waiting.delete(tell);
  };
};
const current = () => loaded;

/** The line's file once it has arrived. It is asked for when `wanted` first is true, and never while it is not. */
export function useDoctorEmail(wanted: boolean): DoctorEmailParts | undefined {
  const parts = useSyncExternalStore(listen, current, current);
  useEffect(() => {
    if (wanted) loadDoctorEmail();
  }, [wanted]);
  return parts;
}
