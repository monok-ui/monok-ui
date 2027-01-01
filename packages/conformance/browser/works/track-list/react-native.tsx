import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Text, View } from 'react-native-web';
import { TrackList } from '@monok-ui/track-list/react-native';

const params = new URLSearchParams(location.search);
const mode = (params.get('mode') as 'light' | 'dark' | null) ?? 'dark';
const tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
const bg = mode === 'light' ? '#F3F3F6' : '#0C0B0E';
const fg = mode === 'light' ? '#17171B' : '#FAFAFC';

const tracks = [
  { id: '1', title: 'Midnight', artist: 'Ada', duration: 194 },
  { id: '2', title: 'Harbor', artist: 'Kai', duration: 221 },
];

function App() {
  const [currentId, setCurrentId] = React.useState('1');
  const [playing, setPlaying] = React.useState(true);
  const [log, setLog] = React.useState<string[]>([]);
  return (
    <View testID="content" style={{ padding: 16, backgroundColor: bg, gap: 16 }}>
      <TrackList
        testID="list"
        accessibilityLabel="Queue"
        tracks={tracks}
        currentId={currentId}
        playing={playing}
        mode={mode}
        tone={tone}
        onTrackPress={(id) => {
          setLog((entries) => [...entries, id]);
          if (id === currentId) {
            setPlaying((p) => !p);
          } else {
            setCurrentId(id);
            setPlaying(true);
          }
        }}
      />
      <Text testID="log" style={{ color: fg }}>{log.join('|')}</Text>
    </View>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
