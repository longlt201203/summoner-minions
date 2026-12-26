import { playSfx } from '../audio/sfx';
import { openMenu } from '../game';
import { HERO } from '../i18n/content';
import { T } from '../i18n/ui';
import { visitedToday } from '../state/bond';
import { loadFailed, loadProgress, save, settingsOpen } from '../state/store';
import { Button } from './common';

export function Loading() {
  const percent = Math.round(loadProgress.value * 100);
  if (loadFailed.value) {
    return (
      <main class="loading">
        <p role="alert">{T.loadFailed}</p>
        <Button kind="primary" onClick={() => location.reload()}>{T.reload}</Button>
      </main>
    );
  }
  return (
    <main class="loading">
      <p>{T.loading}</p>
      <div class="load-bar" role="progressbar" aria-label={T.loading} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <i style={{ width: `${percent}%` }} />
      </div>
    </main>
  );
}

export function Title() {
  const started = Object.keys(save.value.stars).length > 0;
  return (
    <main class="title">
      <div class="title-copy">
        <h1>{T.title}</h1>
        <p>{T.subtitle}</p>
        <nav>
          <Button kind="primary" onClick={() => openMenu('map')}>{started ? T.continue : T.play}</Button>
          <Button icon="talk" onClick={() => openMenu('talk')}>{T.talk}</Button>
          <Button icon="castle" onClick={() => openMenu('tower')}>{T.tower}</Button>
          <Button icon="book" onClick={() => openMenu('codex')}>{T.codex}</Button>
          <Button icon="cog" onClick={() => (settingsOpen.value = true)}>{T.settings}</Button>
        </nav>
      </div>
      <button
        type="button"
        class="title-witch"
        aria-label={`${T.talk}: ${HERO}`}
        onClick={() => {
          playSfx('tap');
          openMenu('talk');
        }}
      >
        <img src={`${import.meta.env.BASE_URL}main-character/smile.png`} alt="" draggable={false} />
        {!visitedToday() && <span class="invite">{T.talkInvite}</span>}
      </button>
    </main>
  );
}
