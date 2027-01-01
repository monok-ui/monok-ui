# `@monok-ui/cli`

Command-line installer and verifier for Monok UI works (`styles/*`, `components/*`) and `@monok/native-services`.

## Commands

```sh
monok init --framework react --platform web [--style liquid-glass]
monok doctor
monok list [--framework react] [--style liquid-glass] [--kind style|component|native-service]
monok search <query>
monok inspect <liquid-glass|liquid-glass/button|player-card|native-services>
monok add <style|style/component|component|native-services> [--dry-run] [--no-install]
monok validate <manifestPath>
monok status
monok stats
```

- UI works install strictly via your app's package manager with `--ignore-scripts` and print the exact import statement.
- Bare ambiguous component names (e.g., `monok add button`) list matching styles so you pick explicitly.
- Source file copying applies strictly to `native/manifest.json` (`@monok/native-services`), verified by SHA-256 and recorded in `monok.lock`.
