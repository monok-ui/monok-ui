import { createStoreMachine, type Machine } from '../kernel.js';

export type NetworkReachabilityState = 'online' | 'unvalidated' | 'offline';

export interface NetworkStatusProps {
  /** Initial reachability state (default `'online'`). */
  defaultReachability?: NetworkReachabilityState;
  /** Delay before surfacing an offline banner to prevent handoff flapping (default `1500` ms). */
  offlineDebounceMs?: number;
  defaultExpensive?: boolean;
  defaultConstrained?: boolean;
  onOfflineBannerChange?: (showBanner: boolean) => void;
}

export interface NetworkStatusSnapshot {
  rawReachability: NetworkReachabilityState;
  showOfflineBanner: boolean;
  isExpensive: boolean;
  isConstrained: boolean;
  shouldDegradeMedia: boolean;
  pendingOffline: boolean;
}

export type NetworkStatusEvent =
  | {
      type: 'UPDATE';
      reachability: NetworkReachabilityState;
      isExpensive?: boolean;
      isConstrained?: boolean;
    }
  | { type: 'COMMIT_OFFLINE'; opSeq: number };

export type NetworkStatusMachine = Machine<
  NetworkStatusSnapshot,
  NetworkStatusEvent,
  NetworkStatusProps
>;

interface NetworkInternalState {
  rawReachability: NetworkReachabilityState;
  showOfflineBanner: boolean;
  isExpensive: boolean;
  isConstrained: boolean;
  pendingOffline: boolean;
  opSeq: number;
}

function safeDebounce(raw?: number): number {
  return raw !== undefined && Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) : 1500;
}

/**
 * Pure zero-DOM anti-flapping NetworkStatus FSM mirroring `MonokNetworkService`.
 * Debounces `offline` banner display during Wi-Fi/Cellular handoffs while restoring
 * `online` immediately, and exposes `shouldDegradeMedia` for Low Data Mode / metered networks.
 */
export function createNetworkStatusMachine(
  initialProps: NetworkStatusProps = {}
): NetworkStatusMachine {
  const initReach = initialProps.defaultReachability ?? 'online';
  let machineRef: NetworkStatusMachine | null = null;

  const project = (state: NetworkInternalState): NetworkStatusSnapshot => ({
    rawReachability: state.rawReachability,
    showOfflineBanner: state.showOfflineBanner,
    isExpensive: state.isExpensive,
    isConstrained: state.isConstrained,
    shouldDegradeMedia:
      state.rawReachability !== 'online' || state.isExpensive || state.isConstrained,
    pendingOffline: state.pendingOffline,
  });

  machineRef = createStoreMachine<
    NetworkInternalState,
    NetworkStatusEvent,
    NetworkStatusProps,
    NetworkStatusSnapshot
  >({
    initialProps,
    initialState: {
      rawReachability: initReach,
      showOfflineBanner: initReach === 'offline',
      isExpensive: Boolean(initialProps.defaultExpensive),
      isConstrained: Boolean(initialProps.defaultConstrained),
      pendingOffline: false,
      opSeq: 0,
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      if (event.type === 'UPDATE') {
        const nextSeq = state.opSeq + 1;
        effects.cancelTimer('offline-debounce');
        const isExpensive = event.isExpensive ?? state.isExpensive;
        const isConstrained = event.isConstrained ?? state.isConstrained;

        if (event.reachability === 'online' || event.reachability === 'unvalidated') {
          if (state.showOfflineBanner) {
            effects.defer(() => props.onOfflineBannerChange?.(false));
          }
          return {
            rawReachability: event.reachability,
            showOfflineBanner: false,
            isExpensive,
            isConstrained,
            pendingOffline: false,
            opSeq: nextSeq,
          };
        }

        const delay = safeDebounce(props.offlineDebounceMs);
        if (state.showOfflineBanner || delay === 0) {
          if (!state.showOfflineBanner) {
            effects.defer(() => props.onOfflineBannerChange?.(true));
          }
          return {
            rawReachability: 'offline',
            showOfflineBanner: true,
            isExpensive,
            isConstrained,
            pendingOffline: false,
            opSeq: nextSeq,
          };
        }

        effects.schedule(
          'offline-debounce',
          () => machineRef?.send({ type: 'COMMIT_OFFLINE', opSeq: nextSeq }),
          delay
        );
        return {
          rawReachability: 'offline',
          showOfflineBanner: false,
          isExpensive,
          isConstrained,
          pendingOffline: true,
          opSeq: nextSeq,
        };
      }

      if (event.type === 'COMMIT_OFFLINE') {
        if (event.opSeq !== state.opSeq || state.rawReachability !== 'offline') return state;
        if (!state.showOfflineBanner) {
          effects.defer(() => props.onOfflineBannerChange?.(true));
        }
        return { ...state, showOfflineBanner: true, pendingOffline: false };
      }

      return state;
    },
  });

  return machineRef;
}
