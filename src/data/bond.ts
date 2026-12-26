/** Friendship with the witch. Points only come from new topics and once-a-day gestures, so it cannot be farmed. */
export const BOND_THRESHOLDS = [0, 8, 20, 34, 48] as const;
export const MAX_BOND = BOND_THRESHOLDS.length;
/** Crystals gifted on reaching each level; index 0 is level 1. */
export const BOND_GIFTS = [0, 25, 35, 45, 60] as const;

export const TALK_POINTS = 4;
export const VISIT_POINTS = 2;
export const TOUCH_POINTS = 1;

export type TouchSpot = 'hat' | 'cat' | 'staff' | 'hand';
export const TOUCH_SPOTS: TouchSpot[] = ['hat', 'staff', 'cat', 'hand'];

export const bondLevelFor = (points: number): number => BOND_THRESHOLDS.filter((needed) => points >= needed).length;

/** Progress through the current level as 0..1; 1 at the top level. */
export function bondProgress(points: number): number {
  const level = bondLevelFor(points);
  const from = BOND_THRESHOLDS[level - 1] ?? 0;
  const to = BOND_THRESHOLDS[level];
  return to === undefined ? 1 : (points - from) / (to - from);
}
