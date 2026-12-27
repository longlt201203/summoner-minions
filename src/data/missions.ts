import type { MissionDef, MissionKind } from '../core/types';

/** Crystals for completing a mission the first time. */
export const MISSION_REWARD = 20;

/** What a battle has produced so far, by mission kind. `barrier` is the percentage still standing. */
export type MissionTally = Record<MissionKind, number>;

/** For these kinds `count` is the most allowed; for the rest it is the least needed. */
const LIMITS: ReadonlySet<MissionKind> = new Set(['spells', 'losses', 'kinds']);

export const isLimit = (mission: MissionDef): boolean => LIMITS.has(mission.kind);

export const missionMet = (mission: MissionDef, tally: MissionTally): boolean =>
  isLimit(mission) ? tally[mission.kind] <= mission.count : tally[mission.kind] >= mission.count;

export const missionKey = (levelId: string, mission: MissionDef): string => `${levelId}:${mission.kind}`;
