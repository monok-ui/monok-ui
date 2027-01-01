import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Text, View } from 'react-native-web';
import { PlayerCard } from '@monok-ui/player-card/react-native';

const params = new URLSearchParams(location.search);
const mode = (params.get('mode') as 'light' | 'dark' | null) ?? 'dark';
const tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
const widthParam = params.get('width');
const boxWidth = widthParam ? Number(widthParam) : 360;
const bg = mode === 'light' ? '#F3F3F6' : '#0C0B0E';
const fg = mode === 'light' ? '#17171B' : '#FAFAFC';
const peaks = Array.from({ length: 48 }, (_, index) => 0.2 + 0.8 * Math.abs(Math.sin(index * 0.4)));

function App() {
  const [playing, setPlaying] = React.useState(false);
  const [position, setPosition] = React.useState(20);
  return (
    <View testID="content" style={{ padding: 16, backgroundColor: bg, gap: 12 }}>
      <View style={{ width: boxWidth }}>
        <PlayerCard
          testID="player"
          title="Midnight Signal"
          subtitle="Ada · Night Lines"
          cover={<View style={{ flex: 1, backgroundColor: '#1e293b' }} />}
          playing={playing}
          onPlayingChange={setPlaying}
          position={position}
          duration={100}
          onSeek={setPosition}
          peaks={peaks}
          onPrevious={() => {}}
          onNext={() => {}}
          mode={mode}
          tone={tone}
        />
      </View>
      <Text testID="state" style={{ color: fg }}>{playing ? 'playing' : 'paused'}</Text>
    </View>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
