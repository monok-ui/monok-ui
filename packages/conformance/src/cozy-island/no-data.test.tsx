import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { setup } from './utils';
import { NoData } from '@monok-ui/cozy-island/react/no-data';

describe('NoData', () => {
    it('default title varies by context and explicit null does not fall back to default icon or title', () => {
        const { container, rerender } = render(<NoData />);
        expect(screen.getByText('No data')).toBeInTheDocument();
        expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
        rerender(<NoData variant="search" />);
        expect(screen.getByText('No results found')).toBeInTheDocument();
        rerender(<NoData title={null} icon={null} description="Use other filters" />);
        expect(screen.queryByText('No data')).not.toBeInTheDocument();
        expect(container.querySelector('[aria-hidden="true"]')).not.toBeInTheDocument();
        expect(screen.getByText('Use other filters')).toBeInTheDocument();
    });

    it('keeps action area keyboard accessible, extra overrides children, and native status semantics can be specified by caller', async () => {
        const user = setup();
        const restore = vi.fn();
        render(
            <NoData role="status" aria-label="Empty list" extra={<button onClick={restore}>Restore data</button>}>
                Replaced action
            </NoData>
        );
        expect(screen.getByRole('status', { name: 'Empty list' })).toHaveTextContent('No data');
        expect(screen.queryByText('Replaced action')).not.toBeInTheDocument();
        await user.tab();
        await user.keyboard('{Enter}');
        expect(restore).toHaveBeenCalledTimes(1);
    });
});
