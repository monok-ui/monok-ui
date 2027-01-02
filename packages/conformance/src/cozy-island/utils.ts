import userEvent from '@testing-library/user-event';

// ============================================================================
// user-event wrapper
// ============================================================================

export type UserEvent = ReturnType<typeof userEvent.setup>;

/**
 * Default setup factory - creates a userEvent instance and returns it
 *
 * @example
 *   it('xxx', async () => {
 *       const user = setup();
 *       await user.click(btn);
 *   });
 */
export function setup(): UserEvent {
    return userEvent.setup();
}

export function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((done) => {
        resolve = done;
    });
    return { promise, resolve };
}
