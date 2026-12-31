## Features

- Shows the names in the mod list and on mod info pages in the game's language. Only what you see changes.
- Recognizes mods by their Workshop id and ships names for about 1,900 mods.
- Simplified Chinese, German, French, Spanish, Russian and Portuguese. Italian and Polish fall back to English, and with the game in English, names in another script are shown in English.
- Sorts by the shown name while the original name stays searchable. Works with Concise Mods List and Mod Manager.

## How to use

1. Subscribe to and enable the mod.
2. Open the mod list. There are no settings.

Mod authors can name their own mod with the `Mods.<InternalName>.ModName` key in a localization file (read while the mod is enabled).

## FAQ

### Why does my locally built mod keep its name?

Only mods installed from the Workshop are looked up. A name already in your language is also left alone.

### Where do the original names still show?

In the mod browser, the mod config list and the loading screen.

### Does the server need it?

No. It is client side only and does not affect multiplayer.
