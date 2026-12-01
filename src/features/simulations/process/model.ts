/**
 * Deposit → pattern → etch, as a 1-D thickness budget (educational).
 * Rates are constant, etching is perfectly vertical and uniform, and the
 * resist pattern is ideal. Real processes have non-uniformity across the
 * wafer, loading effects, sloped sidewalls and rates that change with time.
 */
export interface ProcessInput {
  depositionRate: number; // nm/min
  depositionTime: number; // min
  resistThickness: number; // nm
  maskOpening: number; // % of the feature pitch left open
  etchRate: number; // nm/min, of the film
  etchTime: number; // min
  resistSelectivity: number; // film etch rate ÷ resist etch rate
  substrateSelectivity: number; // film etch rate ÷ substrate etch rate
}

export const DEFAULT_PROCESS: ProcessInput = {
  depositionRate: 50,
  depositionTime: 10,
  resistThickness: 800,
  maskOpening: 40,
  etchRate: 100,
  etchTime: 6,
  resistSelectivity: 3,
  substrateSelectivity: 10,
};

export type ProcessOutcome = "no-film" | "under-etch" | "cleared" | "excess-over-etch" | "resist-failure";

export interface ProcessResult {
  filmThickness: number;
  timeToClear: number; // min
  etchedInFilm: number; // nm removed in the opening
  remainingInOpening: number; // nm of film left in the opening
  overEtchTime: number; // min
  overEtchPercent: number;
  substrateLoss: number; // nm
  resistLoss: number; // nm
  resistRemaining: number; // nm
  /** Film lost under the resist after the resist is fully consumed. */
  protectedFilmLoss: number; // nm
  outcome: ProcessOutcome;
}

/** Over-etch beyond this share of the clear time counts as excessive here. */
export const EXCESS_OVER_ETCH_PERCENT = 50;

export function simulateProcess(input: ProcessInput): ProcessResult {
  const filmThickness = Math.max(0, input.depositionRate * input.depositionTime);
  const removable = input.etchRate * input.etchTime;
  const timeToClear = input.etchRate > 0 ? filmThickness / input.etchRate : Infinity;
  const etchedInFilm = Math.min(filmThickness, removable);
  const remainingInOpening = filmThickness - etchedInFilm;
  const overEtchTime = Math.max(0, input.etchTime - timeToClear);
  const overEtchPercent = timeToClear > 0 && Number.isFinite(timeToClear) ? (overEtchTime / timeToClear) * 100 : 0;
  const substrateLoss = (overEtchTime * input.etchRate) / input.substrateSelectivity;
  const resistLoss = (input.etchTime * input.etchRate) / input.resistSelectivity;
  const resistRemaining = Math.max(0, input.resistThickness - resistLoss);
  // Once the resist is gone (after resistThickness × selectivity / etchRate), the film under it etches too.
  const protectedFilmLoss = Math.min(filmThickness, Math.max(0, removable - input.resistThickness * input.resistSelectivity));

  let outcome: ProcessOutcome;
  if (filmThickness === 0) outcome = "no-film";
  else if (resistRemaining === 0) outcome = "resist-failure";
  else if (remainingInOpening > 0) outcome = "under-etch";
  else if (overEtchPercent > EXCESS_OVER_ETCH_PERCENT) outcome = "excess-over-etch";
  else outcome = "cleared";

  return {
    filmThickness,
    timeToClear,
    etchedInFilm,
    remainingInOpening,
    overEtchTime,
    overEtchPercent,
    substrateLoss,
    resistLoss,
    resistRemaining,
    protectedFilmLoss,
    outcome,
  };
}

/** Etch time that clears the film with the given over-etch margin. */
export function recommendedEtchTime(input: ProcessInput, overEtchPercent = 20): number {
  const film = input.depositionRate * input.depositionTime;
  return (film / input.etchRate) * (1 + overEtchPercent / 100);
}
