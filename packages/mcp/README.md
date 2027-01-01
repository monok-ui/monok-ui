# `@monok-ui/mcp`

Zero-dependency stdio MCP server exposing Monok UI's schema v2 works registry (`styles/*`, `components/*`, and `@monok/native-services`) to AI agents.

## Tools

- `search_components`: filter by `query`, `framework`, `platform`, `style`, `kind`, `maturity`, `verifiedOnly`.
- `get_component_manifest`: retrieve a work manifest, a single component inside a style (`liquid-glass/button`), or `@monok/native-services`.
- `plan_install`: compute an npm install plan (or source-copy plan for `native-services`) without running install scripts.
- `validate_manifest`: validate a schema v2 `WorkManifest` or native-service manifest against MIT and supply-chain safety rules.
- `compare_styles`: compare available independent styles (prefix, origin, platforms, component count, dependencies).
