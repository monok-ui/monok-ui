import { createRoot } from 'react-dom/client';

const params = new URLSearchParams(location.search);
const mode = params.get('mode') === 'dark' ? 'dark' : 'light';
const scene = params.get('scene');
if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl';

const root = createRoot(document.getElementById('root')!);
if (params.get('style') === 'island') void import('./island').then(({ IslandChat }) => root.render(<IslandChat mode={mode} scene={scene} />));
else void import('./glass').then(({ GlassChat }) => root.render(<GlassChat mode={mode} scene={scene} />));
