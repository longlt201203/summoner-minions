import { useEffect, useState } from 'preact/hooks';
import { playSfx } from '../audio/sfx';
import { CAT, HERO } from '../i18n/content';
import { T } from '../i18n/ui';
import { dialogue } from '../state/store';
import { Button } from './common';
import { TypedLine, useTyping } from './typing';

export function Dialogue() {
  const scene = dialogue.value;
  const [index, setIndex] = useState(0);
  const line = scene?.lines[index];
  const { shown, done, finish } = useTyping(line);

  useEffect(() => setIndex(0), [scene]);

  if (!scene || !line) return null;

  const advance = () => {
    // The first press completes the line; the next one advances.
    if (!done) return finish();
    playSfx('tap');
    if (index + 1 < scene.lines.length) setIndex(index + 1);
    else scene.done();
  };

  return (
    <div class="dialogue" role="dialog" aria-modal="true" aria-label={line.speaker === 'hero' ? HERO : CAT}>
      <img
        class={line.speaker === 'hero' ? 'speaking' : ''}
        src={`${import.meta.env.BASE_URL}main-character/${line.face}.png`}
        alt=""
      />
      <button type="button" class="speech sheet" onClick={advance} autofocus>
        <span class="speaker">
          {line.speaker === 'cat' && <span class="face face-cat" aria-hidden="true" />}
          {line.speaker === 'hero' ? HERO : CAT}
        </span>
        <TypedLine text={line.text} shown={shown} />
        <span class="advance">{T.next}</span>
      </button>
      <Button kind="quiet" class="skip" onClick={scene.done}>{T.skip}</Button>
    </div>
  );
}
