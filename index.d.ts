/**
 * Zero-dependency Swiss tournament structure calculator, official TCG preset
 * tables, playoff bracket builder, and deterministic Monte-Carlo tiebreaker estimator.
 *
 * @module
 */

/** Player-count threshold row mapping up to `maxPlayers` to a numeric value. */
export interface StepRow {
  readonly maxPlayers: number;
  readonly value: number;
}
/** Bye tiebreaker scoring rule applied when evaluating standings. */
export type ByeTiebreakRule = 'win' | 'best-result' | 'worse-than-draw-if-losses';
/** Top-cut structure specification (`none` or stepped player table). */
export type CutSpec =
  | { readonly kind: 'none' }
  | { readonly kind: 'table'; readonly table: readonly StepRow[] };
/** Two-day tournament progression thresholds for a player-count bracket. */
export interface DayTwoRow {
  readonly maxPlayers: number;
  readonly day1Rounds: number;
  readonly day2Rounds: number;
  readonly advanceTopN: number;
  readonly advanceMinPoints: number;
}
/** Match scoring format (`Bo1`, `Bo3`, `1 Game`, or `Bo5`). */
export type MatchFormat = 'Bo1' | 'Bo3' | '1 Game' | 'Bo5';
/** Regional or territory-specific override table for an official preset. */
export interface Territory {
  readonly id: string;
  readonly labelKey: string;
  readonly invites?: readonly StepRow[];
  readonly dividePer?: number;
  readonly inviteCap?: number;
  readonly roundsTable?: readonly StepRow[];
  readonly cut?: CutSpec;
}
/** Official tournament ruleset preset (rounds, cut, points, tiebreakers). */
export interface Preset {
  readonly id: string;
  readonly labelKey: string;
  readonly matchFormat: MatchFormat;
  readonly points: { readonly win: number; readonly draw: number; readonly loss: number };
  readonly drawsAllowed: boolean;
  readonly roundsTable: readonly StepRow[];
  readonly publishedPlayerLimit?: number;
  readonly cut: CutSpec;
  readonly invites?: readonly StepRow[];
  readonly bye: { readonly points: number; readonly tiebreakRule: ByeTiebreakRule };
  readonly mwpFloor?: number;
  readonly tiebreakerKeys: readonly string[];
  readonly territories?: readonly Territory[];
  readonly dayTwo?: readonly DayTwoRow[];
  readonly editable?: boolean;
}
/** Win/loss bucket with expected field counts and cut/bubble classification. */
export interface FieldBucket {
  readonly wins: number;
  readonly losses: number;
  readonly expected: number;
  readonly madeCut: boolean;
  readonly bubble: boolean;
}
/** Calculated tournament structure returned by {@link computeStructure}. */
export interface StructureResult {
  readonly players: number;
  readonly rounds: number;
  readonly cutSize: number;
  readonly inviteSpots: number;
  readonly field: readonly FieldBucket[];
  readonly cutLineWins: number | null;
  readonly byInvites: boolean;
  readonly dayTwo: DayTwoRow | null;
}
/** Single round outcome code passed to Monte-Carlo simulation. */
export type RoundOutcome = 'W' | 'L' | 'D' | 'DL' | 'BYE';
/** Simulation parameters passed to {@link simulate}. */
export interface SimInput {
  readonly preset: Preset;
  readonly players: number;
  readonly doubleLossRate: number;
  readonly drawRate?: number;
  readonly results: readonly RoundOutcome[];
  readonly iterations: number;
  readonly seed?: number;
  readonly cut?: {
    readonly afterRound: number;
    readonly advanceTopN: number;
    readonly advanceMinPoints: number;
  };
}
/** Monte-Carlo standing simulation summary returned by {@link simulate}. */
export interface SimOutput {
  readonly iterations: number;
  readonly roundsPlayed: number;
  readonly record: {
    readonly wins: number;
    readonly losses: number;
    readonly draws: number;
    readonly doubleLosses: number;
    readonly points: number;
    readonly lossRoundSquares: number;
  };
  readonly fieldSize: number;
  readonly rankMean: number;
  readonly rankBest: number;
  readonly rankWorst: number;
  readonly bracketSizeMean: number;
  readonly bracketRankMean: number;
  readonly bracketPercentile: number;
  readonly omwMean: number;
  readonly ranks: readonly number[];
}

/** Sport and Chess Swiss tournament presets. */
export declare const SPORT_PRESETS: readonly Preset[];
/** TCG tournament presets (MTG, Pokemon, Yu-Gi-Oh!, Lorcana, One Piece, FaB). */
export declare const PRESETS: readonly Preset[];
/** Combined list of all TCG and Sport presets. */
export declare const ALL_PRESETS: readonly Preset[];
/** Looks up an exact preset ID (e.g. `'mtg'`, `'pokemon'`, `'ygo-ycs'`) or returns `undefined`. */
export declare function getPreset(id: string): Preset | undefined;
/** Resolves the matching value from a {@link StepRow} table for a player count. */
export declare function resolveStep(table: readonly StepRow[], players: number): number;
/** Resolves the Day 2 cut threshold row for a preset and player count, or `null`. */
export declare function resolveDayTwo(preset: Preset, players: number): DayTwoRow | null;
/** Computes Yu-Gi-Oh! WCQ points awarded for 1st place, or `null` when unsupported. */
export declare function wcqPointsFirst(preset: Preset, players: number, territory?: Territory): number | null;
/** Normalizes URL `?game=` aliases (e.g. `'magic'` -> `'mtg'`, `'yugioh'` -> `'yugioh'`) into canonical URL game tokens, or `null`. */
export declare function resolveTournamentGameParam(raw: string | null | undefined): string | null;
/** Extracts and normalizes the URL `?game=` token from search/hash parameters, or `null`. */
export declare function parseTournamentLocationGame(search: string, hash: string): string | null;
/** Computes exact binomial coefficient `C(n, k)`. */
export declare function binomial(n: number, k: number): number;
/** Resolves invite spots awarded for a preset, player count, and optional territory. */
export declare function resolveInviteSpots(preset: Preset, players: number, territory?: Territory): number;
/** Computes expected Swiss field buckets, rounds, top cut size, and bubble counts. */
export declare function computeStructure(
  preset: Preset,
  players: number,
  territory?: Territory,
  overrides?: { rounds?: number; cutSize?: number; doubleLossRate?: number; drawRate?: number }
): StructureResult;
/** Formats a calculated {@link StructureResult} field distribution as CSV. */
export declare function exportScheduleCsv(structure: StructureResult): string;
/** Formats a calculated {@link StructureResult} field distribution as aligned plain text. */
export declare function exportScheduleText(structure: StructureResult): string;
/** Formats standard cross-seeded single-elimination bracket pairings as CSV. */
export declare function exportBracketCsv(cutSize: number): string;
/** Formats standard cross-seeded single-elimination bracket pairings as plain text. */
export declare function exportBracketText(cutSize: number): string;
/** Maximum simulated player field size (`MAX_SIMULATED_PLAYERS`). */
export declare const MAX_SIMULATED_PLAYERS: number;
/** Computes point total and loss-round tiebreak score from round outcomes. */
export declare function recordOf(results: readonly RoundOutcome[], preset: Preset): {
  wins: number;
  losses: number;
  draws: number;
  doubleLosses: number;
  points: number;
  lossRoundSquares: number;
};
/** Estimates probability (`0..1`) of finishing at or above rank `n` from {@link SimOutput}. */
export declare function probRankAtMost(out: SimOutput, n: number): number;
/** Runs deterministic seeded Monte-Carlo Swiss pairings and standings simulations. */
export declare function simulate(input: SimInput): SimOutput;
