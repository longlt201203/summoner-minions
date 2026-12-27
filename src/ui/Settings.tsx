import { useSignal } from '@preact/signals';
import { playSfx } from '../audio/sfx';
import type { Settings as SettingsData } from '../core/save';
import { openMenu } from '../game';
import { T } from '../i18n/ui';
import { allUnlocked, patchSettings, resetProgress, save, settingsOpen, showToast, unlockEverything } from '../state/store';
import { Button, Modal } from './common';

type Toggle = { [K in keyof SettingsData]: SettingsData[K] extends boolean ? K : never }[keyof SettingsData];

const Slider = ({ id, label }: { id: 'music' | 'sfx'; label: string }) => (
  <label class="setting">
    <span>{label}</span>
    <input
      type="range" min="0" max="1" step="0.05" value={save.value.settings[id]}
      onInput={(e) => patchSettings({ [id]: Number(e.currentTarget.value) })}
      onChange={() => playSfx('select')}
    />
  </label>
);

const Switch = ({ id, label }: { id: Toggle; label: string }) => (
  <label class="setting">
    <span>{label}</span>
    <input
      type="checkbox" role="switch" checked={save.value.settings[id]}
      onChange={(e) => {
        patchSettings({ [id]: e.currentTarget.checked });
        playSfx('tap');
      }}
    />
  </label>
);

function toggleFullscreen(): void {
  const request = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  request.catch(() => undefined);
}

export function Settings() {
  const confirming = useSignal<'unlock' | 'reset' | null>(null);
  if (!settingsOpen.value) return null;
  const close = () => {
    confirming.value = null;
    settingsOpen.value = false;
  };
  return (
    <Modal label={T.settings} onClose={close} class="settings">
      <header><h2>{T.settings}</h2><Button kind="close" title={T.close} onClick={close} /></header>
      <div class="settings-body">
        <section>
          <Slider id="music" label={T.music} />
          <Slider id="sfx" label={T.sfx} />
          <Switch id="shake" label={T.shake} />
          <Switch id="damageNumbers" label={T.damageNumbers} />
          <Switch id="reducedMotion" label={T.reducedMotion} />
          {document.fullscreenEnabled && <Button kind="small" onClick={toggleFullscreen}>{T.fullscreen}</Button>}
          {confirming.value === 'unlock' && (
            <div class="confirm" role="alert">
              <p>{T.unlockAllConfirm}</p>
              <Button
                kind="accent"
                sound="starUp"
                onClick={() => {
                  unlockEverything();
                  close();
                  showToast(T.unlockAllDone);
                }}
              >
                {T.unlockAllYes}
              </Button>
              <Button kind="small" onClick={() => (confirming.value = null)}>{T.unlockAllNo}</Button>
            </div>
          )}
          {confirming.value === 'reset' && (
            <div class="confirm" role="alert">
              <p>{T.resetConfirm}</p>
              <Button
                kind="accent"
                onClick={() => {
                  resetProgress();
                  close();
                  openMenu('title');
                }}
              >
                {T.resetYes}
              </Button>
              <Button kind="small" onClick={() => (confirming.value = null)}>{T.resetNo}</Button>
            </div>
          )}
          {!confirming.value && (
            <>
              <Button kind="small" disabled={allUnlocked.value} onClick={() => (confirming.value = 'unlock')}>
                {allUnlocked.value ? T.unlockAllDone : T.unlockAll}
              </Button>
              <Button kind="quiet" onClick={() => (confirming.value = 'reset')}>{T.resetSave}</Button>
            </>
          )}
        </section>
        <section>
          <h3>{T.controls}</h3>
          <dl class="keys">{T.controlList.map(([key, action]) => <div key={key}><dt>{key}</dt><dd>{action}</dd></div>)}</dl>
          <h3>{T.credits}</h3>
          <ul class="credits">{T.creditList.map((line) => <li key={line}>{line}</li>)}</ul>
        </section>
      </div>
    </Modal>
  );
}
