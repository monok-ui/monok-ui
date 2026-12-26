# OSS Benchmark — Wave 45: ScreenCapture Security, ConfirmQueue & StepperForm

Date: `2026-12-26`
Issue: `MUI-P-230`

## 1. `expo-screen-capture` → `MonokScreenSecurityService.{swift,kt}` (19th Native Module)

- **Sources**:
  - [Expo ScreenCapture](https://docs.expo.dev/versions/latest/sdk/screen-capture/)
  - Android `WindowManager.LayoutParams.FLAG_SECURE` (blocks screenshots, recording, casting, and recents preview)
  - iOS `UIScreen.main.isCaptured` + `UIApplication.userDidTakeScreenshotNotification` (no public API blocks screenshots directly; tag-based state tracks secure screens and exposes live recording status)
- **Design contract**: Ref-counted tag lease manager (`enable(tag)`, `disable(tag)`, `releaseAll()`, `snapshot()`) preventing one unmounting screen from clearing `FLAG_SECURE` while another secure view remains mounted.

## 2. Serialized `ConfirmQueue` → `packages/core/src/machines/confirm-queue.ts`

- Prevents overlapping modal alert dialogs by queuing confirmation requests FIFO and resolving the head via `CONFIRM`/`CANCEL` before promoting the next item.

## 3. Multi-Step `StepperForm` → `packages/core/src/machines/stepper-form.ts`

- Tracks per-step `valid`, `optional`, `dirtyStepIds`, and `furthestVisitedIndex`, enforcing linear progression guards cleanly without binding to any form framework.
