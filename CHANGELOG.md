# Changelog

Nothing is published to npm yet. This file starts with the first release. Before that, the git history and the [decision notes](.agents/notes/README.md) say what changed and why. The detailed log of the prototype until 2027-01-02 is in the git history of this file.

## Unreleased

- Three styles: Sculpted Solid with 62 components for React, Vue, Angular and React Native, Liquid Glass with 35 components for React, and Cozy Island with 52 components for React.
- Cozy Island is new, a port of animal-island-ui: warm paper colors, round shapes and playful motion.
- Components for AI chat in Liquid Glass and Cozy Island: Conversation, Message, MessageActions, Markdown, Reasoning, ToolCall, Sources, Suggestions and Composer. They work with any model and any SDK.
- Liquid Glass also has CodeBlock, Disclosure and Tooltip. CodeBlock of Cozy Island takes a `language`.
- A ScrollArea of Liquid Glass can be scrolled by code on every frame.
- Tab no longer stops on elements of a dialog that are not shown.
- Liquid Glass is now a port of Glisse. The earlier version, with 62 components on four platforms, is gone. Nothing of its API was kept.
- Four feature components: GlowTile, PlayerCard, TrackList and Waveform.
- The feature components are for React, Vue, Angular and React Native, one package each.
- `monok` CLI and MCP server to find and install them.
- Shared Swift and Kotlin services for React Native.
