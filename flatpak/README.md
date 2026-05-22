# ai.open_design.desktop Flatpak

Flatpak packaging for [Open Design](https://github.com/nexu-io/open-design) — the open-source,
local-first AI design tool powered by your installed coding agent CLI.

## Requirements

- [flatpak](https://flatpak.org/setup/)
- [org.flatpak.Builder](https://flathub.org/apps/org.flatpak.Builder) — always use the
  Flatpak-sandboxed builder to match the Flathub build environment

## Files

| File | Purpose |
|---|---|
| `ai.open_design.desktop.json` | Main Flatpak manifest |
| `generated-sources.json` | Pre-fetched npm/pnpm dependency sources (1 057 entries) |
| `electron-builder-config.json` | electron-builder config passed at build time |
| `ai.open_design.desktop.desktop` | XDG desktop entry |
| `ai.open_design.desktop.metainfo.xml` | AppStream MetaInfo |
| `scripts/write-assembled-package-json.mjs` | Helper that builds the assembled `package.json` from packed tarballs |

## Build and install locally

```bash
# Add the Flathub remote (needed for runtime dependencies)
flatpak remote-add --if-not-exists --user flathub \
  https://dl.flathub.org/repo/flathub.flatpakrepo

# Install the sandboxed builder, base app, runtime, and SDK
flatpak install --user flathub org.flatpak.Builder
flatpak install --user flathub org.freedesktop.Platform//25.08 org.freedesktop.Sdk//25.08
flatpak install --user flathub org.electronjs.Electron2.BaseApp//25.08
flatpak install --user flathub org.freedesktop.Sdk.Extension.node22//25.08

# Build and install (run from the repo root)
flatpak run org.flatpak.Builder \
  --user --install --force-clean \
  builddir flatpak/ai.open_design.desktop.json

# Run
flatpak run ai.open_design.desktop
```

## Lint

```bash
# Manifest lint
flatpak run --command=flatpak-builder-lint org.flatpak.Builder \
  manifest flatpak/ai.open_design.desktop.json

# Repo lint (after building)
flatpak run --command=flatpak-builder-lint org.flatpak.Builder repo repo
```

## Update to a new version

1. Update the `tag` and `commit` fields in the `sources` block of `ai.open_design.desktop.json`
2. Regenerate `generated-sources.json` from the new `pnpm-lock.yaml`:
   ```bash
   # Install generator if not already installed
   pipx install 'git+https://github.com/flatpak/flatpak-builder-tools.git#subdirectory=node'

   # Regenerate from pnpm lockfile
   flatpak-node-generator pnpm pnpm-lock.yaml -o flatpak/generated-sources.json
   ```
3. Update the `version` and `date` in `ai.open_design.desktop.metainfo.xml`
4. Update the `appVersion` value in the `write runtime config` build command inside the manifest
5. Build and lint locally before submitting a PR

## Runtime permissions

| Permission | Reason |
|---|---|
| `--share=network` | Required to reach AI provider APIs and fetch design assets |
| `--filesystem=home` | Required to read/write projects in the user's home directory |
| `--socket=pulseaudio` | Audio output for media generation features |
| `--socket=wayland` + `--socket=fallback-x11` | Display |
| `--device=dri` | GPU acceleration for the Electron renderer |
| `--talk-name=org.freedesktop.Notifications` | Desktop notifications |
| `--talk-name=org.kde.StatusNotifierWatcher` | System tray support |
