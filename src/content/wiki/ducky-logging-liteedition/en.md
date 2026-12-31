## Features

- Saves Unity messages to disk in the background.
- Keeps the console closed by default. The console is Windows only.
- Groups logs into folders by source, rolls files hourly and keeps up to 48 per log.

## How to use

On Windows, enter `%TEMP%\Ducky.Logging\Logs` in File Explorer to open the log folder. Start with the combined log in the top folder.

**Copy the logs you need before restarting the game.** By default the whole log folder is deleted and recreated at each start.

Run these subcommands in a compatible in-game mod terminal connected to this edition. Restart the game after changing modes.

| Subcommand | Action |
| --- | --- |
| `dir` | Open this mod's log folder |
| `dir --game` | Open the game's persistent data folder |
| `mode 1` | Write files, console off |
| `mode 2` | Write files and show the console on Windows |
| `mode 3` | No file or console output, other listeners still blocked |
| `mode 0` | No file or console output, other listeners left in place |

## FAQ

### Where did the logs from my last session go?

Startup cleanup is on by default (local setting `EnableResetFileWhenStart`, default true), even when file output is off.

### Why did another mod stop receiving Unity messages?

By default this mod removes and blocks other Unity log callbacks. Restart the game after disabling it.

### Can I enable it together with the developer edition?

No, they conflict. If you use the developer edition, leave this one off even when another mod lists it as required.

### Why are messages from several mods in one folder?

Unity callback messages share one source. Entries without a source go to `Unknown`.
