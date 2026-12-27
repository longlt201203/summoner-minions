import { computed, signal, useSignalEffect } from '@preact/signals';
import type { MinionId } from '../core/types';
import { T } from '../i18n/ui';
import { hud, patchSave, save, screen } from '../state/store';
import { Button, Face } from './common';

type Step = keyof typeof T.tutorial;

const inspected = signal(false);

/** The step is derived from battle state, so playing out of order can never strand the player. */
const step = computed<Step | null>(() => {
  const current = screen.value;
  if (current.name !== 'battle' || current.levelId !== 'l1' || save.value.tutorialDone) return null;
  const aiming = hud.selectedCard.value !== null;
  if (hud.summonCount.value === 0) return aiming ? 'placeWisp' : 'pickWisp';
  if (hud.summonCount.value === 1) return aiming ? 'placeKitsune' : 'pickKitsune';
  return inspected.value ? 'finish' : 'inspect';
});

export const tutorialOpen = computed(() => step.value !== null);

/** Card the tutorial wants the player to notice. */
export const tutorialTarget = computed<MinionId | null>(() =>
  step.value === 'pickWisp' ? 'wisp' : step.value === 'pickKitsune' ? 'kitsune' : null);

export function Tutorial({ levelId }: { levelId: string }) {
  useSignalEffect(() => {
    if (hud.summonCount.value === 0) inspected.value = false;
    else if (hud.unit.value) inspected.value = true;
  });
  const current = step.value;
  if (levelId !== 'l1' || !current) return null;
  return (
    <div class="tutorial" role="status">
      <Face id="cat" />
      <p>{T.tutorial[current]}</p>
      <Button kind="quiet" onClick={() => patchSave({ tutorialDone: true })}>{current === 'finish' ? T.close : T.skip}</Button>
    </div>
  );
}
