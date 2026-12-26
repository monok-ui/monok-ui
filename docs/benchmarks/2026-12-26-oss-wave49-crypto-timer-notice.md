# OSS Wave 49 Benchmark — CryptoKit/MessageDigest, UnifiedTimer & InlineNotice

Date: `2026-12-26`  
Owner: `parent`  
Issue: `MUI-P-250`

## Primary Sources Studied

1. **Expo Crypto (`expo-crypto`) Native APIs**
   - **iOS (`CryptoKit`)**: `SHA256.hash(data: Data(input.utf8))`, `UUID().uuidString.lowercased()`, and `SecRandomCopyBytes` for CSPRNG byte slices (`1..256` clamped). Available natively on iOS 13+/macOS 10.15+ with zero external pods.
   - **Android (`java.security.MessageDigest`, `SecureRandom`, `UUID`)**: `MessageDigest.getInstance("SHA-256")`, `UUID.randomUUID().toString()`, and `SecureRandom().nextBytes(...)`. Zero AndroidX/BouncyCastle/Play Core deps and 100% JDK 17 JVM-testable.
2. **Zag.js / Ark UI (`@zag-js/timer`)**
   - Single unified state machine supporting both `countdown: true` (toward `targetMs`) and `countdown: false` (count-up stopwatch) with `start`, `pause`, `resume`, `reset`, `restart`, injectable `now()` clock, and structured `{ hours, minutes, seconds, milliseconds }` parts.
3. **Inline Notice / Banner UX**
   - Contextual non-modal dismissible strip supporting pause-on-hover auto-dismiss timers and explicit `ACKNOWLEDGE` callback distinct from global stacked `Toast` queues.
