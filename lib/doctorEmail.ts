'use client';

/**
 * "A doctor can email the prescription to this pharmacy": one line in a pharmacy's details,
 * and nowhere else (PLAN.md section 5). It is shown where three things meet:
 *
 * - the pharmacy's own country is one where the research trip has a result for a prescription
 *   emailed to the pharmacy (`doctorEmail` in data/countries/here.ts): that result, with its
 *   city and count, is the caveat. Not Denmark or Norway, where email was mostly refused, and
 *   never Sweden, where it is not allowed (Janne, 29 Nov 2026);
 * - the prescription is from another country than the pharmacy (the home country, lib/home.ts),
 *   and that country is known: at home the line has nothing to say;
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

/** The countries with a `doctorEmail` result in data/countries/here.ts. A unit test holds the two equal. */
export const DOCTOR_EMAIL_COUNTRIES: readonly string[] = ['HR', 'PT', 'DE', 'AT', 'CH', 'IT', 'SI', 'SK'];

/**
 * The address the line offers to copy, or undefined where the line is not shown: the rule, in
 * one place. `home` is the prescription's country; undefined where it is not known.
 */
export function doctorEmailOf(pharmacy: Pick<Pharmacy, 'country' | 'email'>, home: string | undefined): string | undefined {
  if (!pharmacy.country || !DOCTOR_EMAIL_COUNTRIES.includes(pharmacy.country) || !pharmacy.email) return undefined;
  if (!home || home === pharmacy.country) return undefined;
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
