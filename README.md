# OpenCode Linux KDE Timed Notifications

An OpenCode TUI plugin for Linux KDE Plasma that replaces persistent terminal-mediated notifications with desktop notifications that close after 30 seconds.

## Why

OpenCode's terminal notification escape sequence does not include an expiry. WezTerm forwards that to KDE Plasma with a timeout of `0`, which Plasma interprets as persistent. This plugin sends the same top-level OpenCode events through `notify-send` with an explicit 30-second timeout.

## Requirements

- Linux with KDE Plasma
- OpenCode 1.18.18 or newer
- `notify-send` from `libnotify`
- Bun, provided by the OpenCode runtime

## Install

Disable OpenCode's built-in desktop notification transport while keeping attention sounds enabled in `~/.config/opencode/tui.json`:

```json
{
  "$schema": "https://opencode.ai/tui.json",
  "attention": {
    "enabled": true,
    "notifications": false,
    "sound": true
  }
}
```

Then install the plugin globally:

```sh
opencode plugin --global git+https://github.com/Melivo/opencode-linux-kde-timed-notifications.git
```

Restart OpenCode after installation.

## Behavior

- Shows notifications only while the OpenCode terminal is unfocused.
- Handles questions, permission requests, completed sessions, and session errors.
- Ignores subagent sessions to avoid notification floods.
- Closes notifications after 30 seconds.
- Preserves OpenCode's built-in attention sounds when they remain enabled.

KDE Plasma may retain expired notifications in its history; they should no longer remain visible as desktop popups.

## Development

Use the local package directly while developing:

```json
{
  "plugin": [
    "file:///absolute/path/to/opencode-linux-kde-timed-notifications"
  ]
}
```

Check the entrypoint without producing build artifacts:

```sh
bun --check tui.js
```

## License

MIT
