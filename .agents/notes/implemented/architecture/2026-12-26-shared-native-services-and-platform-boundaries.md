# Agent Note: Shared Native Services and Where They Stop

Status: implemented

[Independent styles and feature components](./2027-01-02-independent-styles-and-feature-components.md) allows works to add native views of their own. This note covers what all works share.

## Problem

Works need system features such as haptics, alerts and date pickers on iOS and Android. Writing them once per work would put several copies of the same Swift and Kotlin into one app. Sharing everything fails too: a system sheet cannot hold React children that arrive as data over a bridge, and a swipe that closes it on the native side can disagree with `open={true}` in JavaScript.

## Decision

- **Shared code takes data only.** `MonokNativeCore` in `native/ios` and `native/android` holds system services and presenters that need no children: haptics, alert, action sheet, date picker, media preview and similar. [NATIVE_ARCHITECTURE.md](../../../../docs/NATIVE_ARCHITECTURE.md) has the list.
- **Containers with children stay in React Native.** `Sheet`, `Dialog`, `Popover` and menus are rendered by the work.
- **One copy per app.** Apps install `@monok-ui/rn-native` and the Swift and Kotlin sources once. Works declare what they would like to use and work without it.
- **Closing has three steps.** `requestClose`, `willDismiss` and `didDismiss` carry a `presentationId`, so a late event from an old sheet cannot close a new one. Swiping is switched off while the app has to confirm.
- **Each component has its own import path**, and `sideEffects` names the CSS files, so a bundler neither pulls in other components nor drops styles.

## Alternatives considered

- **Share native views that hold children.** Rejected: React Native measures and mounts children itself, and a view outside its tree cannot take part in that.
- **A private copy of the services in each work.** Rejected: two works in one app would ship the same classes twice, and a fix would reach only one of them.
- **Ship compiled frameworks (XCFramework, Maven).** Put off: source is enough until something is published, and needs no release pipeline per platform.
- **Mark packages as free of side effects.** Rejected: bundlers then remove the imported CSS.

## Consequences

- A work can use the system action sheet or its own, but the system one takes only texts and options.
- Apps need a native rebuild when they add the services.
- The simulator proves that the code compiles and runs. Haptics, 120 Hz movement and keyboards need a real device, which nobody has tested yet. The [device checklist](../../../../docs/NATIVE_ARCHITECTURE.md#device-checklist) says what to look at.
