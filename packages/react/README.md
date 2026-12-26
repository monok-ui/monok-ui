# @monok-ui/react

React components for Monok UI built on `@monok-ui/core` state machines and styled with the Sculpted Solid design pack.

The twelve components on the docs site (`Button`, `Checkbox`, `Combobox`, `Dialog`, `DropdownMenu`, `Input`, `Popover`, `Select`, `Switch`, `Tabs`, `Toast`, `Tooltip`) are tested on real browsers. Everything else in this package is experimental.

## Install

```sh
pnpm add @monok-ui/react
```

Peer dependencies: `react >=18.0.0`, `react-dom >=18.0.0`.

## Example

Import the stylesheet once at your app entry and wrap your UI in `MonokProvider`.

```tsx
import { useState } from 'react';
import { Button, MonokProvider, Select } from '@monok-ui/react';
import '@monok-ui/react/styles.css';

const sizes = [
  { value: 'small', label: 'Small' },
  { value: 'large', label: 'Large' },
];

export default function App() {
  const [size, setSize] = useState('small');
  const [orders, setOrders] = useState(0);

  return (
    <MonokProvider>
      <Select label="Coffee" items={sizes} value={size} onValueChange={setSize} />
      <Button onClick={() => setOrders(orders + 1)}>Order {size}</Button>
      <span role="status">Orders: {orders}</span>
    </MonokProvider>
  );
}
```

## Documentation

Full guides and component docs: https://monok-ui.github.io

## License

MIT
