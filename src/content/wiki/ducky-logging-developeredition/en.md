## Features

- The developer edition of Ducky.Logging: on first use it writes logs to disk and opens a Windows-only console, so you can watch messages while you reproduce a bug.
- The combined log sits in the top log folder. Subfolders group messages by source (SourceContext), and entries without one go to Unknown.
- The combined log and each source log roll hourly and keep up to 48 files each.

## How to use

1. Enable the mod and watch the console while you reproduce the problem.
2. Enter `%TEMP%\Ducky.Logging\Logs` in the File Explorer address bar to open the log folder.
3. Copy the logs you need somewhere else before you restart the game.

The commands run from a compatible in-game mod terminal connected to this edition. Restart the game after changing modes.

- `dir` opens the log folder; `dir --game` opens the game's persistent data folder.
- `mode 1` writes files with the console off.
- `mode 2` writes files and shows the console on Windows.
- `mode 3` turns off both outputs and still removes and blocks other log listeners.
- `mode 0` turns off both outputs and leaves other listeners in place.

## FAQ

### Why are my logs gone after a restart?

By default the mod deletes and recreates its whole log folder at every start, even when file output is off. The local setting `EnableResetFileWhenStart` controls this and defaults to `true`.

### Can I enable it with the regular edition?

No, the two editions conflict. With the developer edition, leave the regular one off even when another mod lists it as required.

### Why do other mods stop receiving log messages?

By default this mod removes Unity log callbacks and blocks new ones. Restart the game after disabling it.
