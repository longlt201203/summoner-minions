import { T } from '../i18n/ui';
import { banner, dialogue, screen, toast } from '../state/store';
import { BattleHud } from './BattleHud';
import { Codex } from './Codex';
import { Dialogue } from './Dialogue';
import { MapScreen } from './MapScreen';
import { Prep } from './Prep';
import { Result } from './Result';
import { Settings } from './Settings';
import { Loading, Title } from './Title';
import { Talk } from './Talk';
import { Tower } from './Tower';

function Screen() {
  const current = screen.value;
  switch (current.name) {
    case 'loading': return <Loading />;
    case 'title': return <Title />;
    case 'map': return <MapScreen />;
    case 'prep': return <Prep levelId={current.levelId} />;
    case 'battle': return <BattleHud />;
    case 'tower': return <Tower />;
    case 'codex': return <Codex />;
    case 'talk': return <Talk />;
  }
}

export function App() {
  return (
    <>
      <Screen />
      {banner.value && <p key={banner.value.key} class={`banner banner-${banner.value.tone}`} role="status">{banner.value.text}</p>}
      {dialogue.value && <Dialogue />}
      <Result />
      <Settings />
      {toast.value && <p key={toast.value.key} class="toast" role="status">{toast.value.text}</p>}
      <p class="rotate">{T.rotate}</p>
    </>
  );
}
