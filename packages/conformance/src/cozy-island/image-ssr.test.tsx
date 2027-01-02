// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Image } from '@monok-ui/cozy-island/react/image';

it('renders image and trigger button on server without DOM when Image preview is enabled by default', () => {
    const html = renderToString(<Image src="/island.png" alt="Little island" />);
    expect(html).toContain('<button');
    expect(html).toContain('<img');
    expect(html).toContain('src="/island.png"');
});
