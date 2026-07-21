# Changelog

All notable changes to **nexdev_watermark** are documented here. The top entry is
what gets published to the GitHub release and the Discord announcement, so keep it
curated. Format follows [Keep a Changelog](https://keepachangelog.com/) and this
project adheres to [Semantic Versioning](https://semver.org/).

> How releases work: bump `version` in `fxmanifest.lua`, add a matching
> `## vX.Y.Z` section at the top of this file, then push to `main`. The release
> workflow tags the version, pulls these notes via `detect-version-bump.mjs`
> (`curatedNotes()`), and posts them to Discord. Use `### Added`, `### Changed`,
> `### Fixed` and `### Notes` headings inside each entry — the Discord embed is
> built from those sections.

## v1.0.0

### Added
- Two display modes: badge with logo and text, or logo only with pixel-perfect sizing
- In-game admin editor with tabbed sections, live preview and drag-to-move positioning
- Server-wide config sync with permission-gated saves
- Logo uploads hosted through FiveManage
- Auto-hide with fade for the pause menu, ox_inventory and txAdmin announcements and direct messages
- Configurable command, permission and auto-hide behavior in `lua/config.lua`
- JSON locales for every notification and editor label (`locales/`, English and Spanish included)
- Update notifier against the NEX versions manifest

### Notes
First public release.
