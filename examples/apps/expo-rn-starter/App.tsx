import { useState } from 'react';
import { Text, View } from 'react-native';
import { PlayerCard } from '@monok-ui/player-card/react-native';

/**
 * Minimal Expo / React Native starter consuming `@monok-ui/player-card/react-native`.
 */
export default function App() {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(20);
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#0C0B0E' }}>
      <Text style={{ color: '#FFFFFF', fontSize: 18, marginBottom: 16 }}>Monok UI · PlayerCard</Text>
      <PlayerCard
        title="Night Drive"
        subtitle="Studio"
        cover={<View style={{ flex: 1, backgroundColor: '#2F56D9' }} />}
        playing={playing}
        onPlayingChange={setPlaying}
        position={position}
        duration={100}
        onSeek={setPosition}
        peaks={[0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3]}
      />
    </View>
  );
}
