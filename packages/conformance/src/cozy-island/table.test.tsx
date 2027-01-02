import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Table, type TableColumn } from '@monok-ui/cozy-island/react/table';
import { NoData } from '@monok-ui/cozy-island/react/no-data';

interface Row extends Record<string, unknown> {
    key: string;
    name: string;
    age: number;
}

const columns: TableColumn<Row>[] = [
    { title: 'Name', dataIndex: 'name' },
    { title: 'Age', dataIndex: 'age', align: 'right' },
];

const data: Row[] = [
    { key: '1', name: 'Alice', age: 20 },
    { key: '2', name: 'Bob', age: 30 },
];

// Table columns prop type is fixed to `TableColumn[]` (not generic), so cast here
const anyColumns = columns as unknown as Parameters<typeof Table>[0]['columns'];

describe('Table', () => {
    it('scroll.x/y constrain the table and scroll area, keeping pagination outside the scroll area', () => {
        const { rerender } = render(
            <Table columns={anyColumns} dataSource={data} scroll={{ x: 920, y: '40vh' }} pagination={{ pageSize: 1 }} />
        );
        const table = screen.getByRole('table');
        expect(table).toHaveStyle({ minWidth: '920px' });
        expect(table.parentElement).toHaveStyle({ maxHeight: '40vh' });
        expect(table.parentElement).not.toContainElement(screen.getByRole('navigation'));
        rerender(<Table columns={anyColumns} dataSource={data} scroll={{ x: '70rem', y: 200 }} />);
        expect(screen.getByRole('table')).toHaveStyle({ minWidth: '70rem' });
        expect(screen.getByRole('table').parentElement).toHaveStyle({ maxHeight: '200px' });
    });

    it('left and right fixed columns accumulate offsets from actual widths, keeping data columns fixed when the header is hidden', () => {
        const fixed: TableColumn[] = [
            { title: 'A', dataIndex: 'key', fixed: 'left' },
            { title: 'B', dataIndex: 'name', fixed: 'left' },
            { title: 'C', dataIndex: 'age' },
            { title: 'D', dataIndex: 'name', fixed: 'right' },
            { title: 'E', dataIndex: 'key', fixed: 'right' },
        ];
        // jsdom does no table layout, and the real browser widths of the outermost left/right columns may differ from declared widths.
        const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
            this: HTMLElement
        ) {
            return this.nextElementSibling ? 90 : 120;
        });
        try {
            const { rerender } = render(<Table columns={fixed} dataSource={data} scroll={{ x: 800 }} />);
            const check = (cells: HTMLElement[]) => {
                expect(cells[0]!.style.position).toBe('sticky');
                expect(cells[0]!.style.insetInlineStart).toBe('0px');
                expect(cells[1]!.style.position).toBe('sticky');
                expect(cells[1]!.style.insetInlineStart).toBe('90px');
                expect(cells[2]!.style.position).toBe('');
                expect(cells[3]!.style.position).toBe('sticky');
                expect(cells[3]!.style.insetInlineEnd).toBe('120px');
                expect(cells[4]!.style.position).toBe('sticky');
                expect(cells[4]!.style.insetInlineEnd).toBe('0px');
            };
            check(screen.getAllByRole('columnheader'));
            check(screen.getAllByRole('cell'));
            rerender(<Table columns={fixed} dataSource={data} showHeader={false} scroll={{ x: 800 }} />);
            check(screen.getAllByRole('cell'));
        } finally {
            width.mockRestore();
        }
    });

    it('renders table header and row data', () => {
        render(<Table columns={anyColumns} dataSource={data} />);
        expect(screen.getByText('Name')).toBeInTheDocument();
        expect(screen.getByText('Age')).toBeInTheDocument();
        expect(screen.getByText('Alice')).toBeInTheDocument();
        expect(screen.getByText('Bob')).toBeInTheDocument();
        // jest-dom v6: <table> has implicit role=table, verifying the a11y contract
        expect(screen.getByRole('table')).toHaveRole('table');
    });

    it('does not render the header when showHeader=false', () => {
        render(<Table columns={anyColumns} dataSource={data} showHeader={false} />);
        expect(screen.queryByText('Name')).not.toBeInTheDocument();
    });

    it('shows emptyText when data is empty', () => {
        render(<Table columns={anyColumns} dataSource={[]} emptyText="Nothing here" />);
        expect(screen.getByText('Nothing here')).toBeInTheDocument();
    });

    it('emptyText allows block-level content such as components', () => {
        render(
            <Table columns={anyColumns} dataSource={[]} emptyText={<NoData size="small" data-testid="table-empty" />} />
        );
        const empty = screen.getByTestId('table-empty');
        // the empty-state wrapper must be a block element; falling back to <span> would put the NoData div inside an inline parent
        expect(empty.tagName).toBe('DIV');
        expect(empty.parentElement?.tagName).toBe('DIV');
        expect(empty.closest(`.mk-island-table-empty-content`)).toBeInTheDocument();
        expect(empty).toHaveTextContent('No data');
    });

    it('column.render customizes cells', () => {
        const cols: TableColumn<Row>[] = [
            { title: 'Name', render: (_v, r) => <span data-testid={`r-${r.key}`}>{r.name}!</span> },
        ];
        const anyCols = cols as unknown as Parameters<typeof Table>[0]['columns'];
        render(<Table columns={anyCols} dataSource={data} />);
        expect(screen.getByTestId('r-1')).toHaveTextContent('Alice!');
    });

    it('striped adds the striped class to even rows', () => {
        const { container } = render(<Table columns={anyColumns} dataSource={data} />);
        const rows = container.querySelectorAll('tbody tr');
        expect(rows[0]!.className).not.toContain('mk-island-table-striped');
        expect(rows[1]!.className).toContain('mk-island-table-striped');
    });

    it('uses the return value of rowKey when it is a function', () => {
        const { container } = render(<Table columns={anyColumns} dataSource={data} rowKey={(r) => `row-${r.name}`} />);
        // no explicit data attribute to assert on; at least checking the row count is right
        expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
    });

    it('adds the loading class and overlay when loading', () => {
        const { container } = render(<Table columns={anyColumns} dataSource={data} loading />);
        expect(container.querySelector('table')).toHaveClass('mk-island-table-loading');
        expect(container.querySelector(`.mk-island-table-loading-overlay`)).toBeInTheDocument();
    });

    it('a pagination object enables client pagination and renders only current page data', () => {
        const many: Row[] = Array.from({ length: 25 }, (_, i) => ({
            key: String(i + 1),
            name: `Name${i + 1}`,
            age: 20 + i,
        }));
        const { container } = render(<Table columns={anyColumns} dataSource={many} pagination={{ pageSize: 10 }} />);
        // first page has 10 rows
        expect(container.querySelectorAll('tbody tr')).toHaveLength(10);
        expect(screen.getByText('Name1')).toBeInTheDocument();
        expect(screen.queryByText('Name11')).not.toBeInTheDocument();
        // pagination navigation appears and shows total pages
        expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument();
    });

    it('clicking a page number switches the paginated data', () => {
        const many: Row[] = Array.from({ length: 25 }, (_, i) => ({
            key: String(i + 1),
            name: `Name${i + 1}`,
            age: 20 + i,
        }));
        const onChange = vi.fn();
        const { container } = render(
            <Table columns={anyColumns} dataSource={many} pagination={{ pageSize: 10, onChange }} />
        );
        fireEvent.click(screen.getByRole('button', { name: '2' }));
        expect(onChange).toHaveBeenCalledWith(2, 10);
        expect(container.querySelectorAll('tbody tr')).toHaveLength(10);
        expect(screen.getByText('Name11')).toBeInTheDocument();
        expect(screen.queryByText('Name1')).not.toBeInTheDocument();
    });

    it('defaultPageSize / defaultCurrent apply as uncontrolled initial values', () => {
        const many: Row[] = Array.from({ length: 25 }, (_, i) => ({
            key: String(i + 1),
            name: `Name${i + 1}`,
            age: 20 + i,
        }));
        const { container } = render(
            <Table columns={anyColumns} dataSource={many} pagination={{ defaultPageSize: 5, defaultCurrent: 2 }} />
        );
        // second page has 5 items: Name6 ~ Name10
        expect(container.querySelectorAll('tbody tr')).toHaveLength(5);
        expect(screen.getByText('Name6')).toBeInTheDocument();
        expect(screen.queryByText('Name1')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page');
    });

    it('does not render pagination when pagination=false or omitted', () => {
        const { container } = render(<Table columns={anyColumns} dataSource={data} />);
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
        expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
    });
});
