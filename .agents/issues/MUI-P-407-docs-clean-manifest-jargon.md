# MUI-P-407: Remove internal milestone and test jargon from user-facing registry manifests

- **Type:** docs
- **Status:** closed
- **Owner:** Parent
- **Commit:** pending-commit

## Scope
Strip leading `"Nth independent community template ...: "` prefixes, `" milestone"` tags, and `"Verifying multi-author ... without modifying @monok-ui/core"` self-check lines from `registry/manifests/*.json` (`ai.summary` and `ai.useWhen`) so marketplace cards show product-focused descriptions instead of internal build counters.
