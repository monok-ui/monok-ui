import { createToastApi } from '@monok-ui/core/toast-api';

const api = createToastApi();

/** Shows a toast from anywhere. The current page needs one `mk-toaster` to display it. */
export const { toast, getToastQueue, getToastAction } = api;
