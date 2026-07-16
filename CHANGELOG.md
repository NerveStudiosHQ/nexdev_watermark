# Changelog

All notable changes to **nex_watermark** are documented here. The top entry is
what gets published to the GitHub release and the Discord announcement, so keep it
curated. Format follows [Keep a Changelog](https://keepachangelog.com/) and this
project adheres to [Semantic Versioning](https://semver.org/).

> How releases work: bump `version` in `fxmanifest.lua`, add a matching
> `## vX.Y.Z` section at the top of this file, then push to `main`. The release
> workflow tags the version, pulls these notes via `detect-version-bump.mjs`
> (`curatedNotes()`), and posts them to Discord. With no matching section it falls
> back to auto-generated notes parsed from commit messages.

## v1.0.0

Baseline changelog entry for the current shipped release.
On-screen server watermark with an in-game admin editor — two display modes
(badge with text or logo only), drag-to-move positioning, live preview,
server-wide sync, and auto-hide for the pause menu, ox_inventory and txAdmin
announcements.

_Curated, per-version notes are tracked here from this release onward — add a new
`## vX.Y.Z` section above this one on each version bump._
