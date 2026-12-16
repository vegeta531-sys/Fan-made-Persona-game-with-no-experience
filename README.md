# Persona L · The Lamplight Murders

![Persona L](Game/art/cover.jpg)

A young doctor arrives in London. Three cameras in Whitechapel lose the same eleven seconds. A friend goes missing, and the last train slows down at a station that closed years ago.

## Play offline

[**Download Persona-L.zip**](https://github.com/vegeta531-sys/Persona-L/releases/latest/download/Persona-L.zip) · [Release notes](https://github.com/vegeta531-sys/Persona-L/releases/latest)

Extract the ZIP, then open **Persona-L.html** in a desktop browser with WebGL, H.264 and AAC support. Click **Sound on** if the opening plays silently.

The HTML includes the opening, in-game films, music, art and models. Keep the file in the same location and use the same browser to continue a local save. Chapter select lets you replay scenes without replacing your main save.

## Build from source

If you used GitHub’s **Code → Download ZIP**, extract the source and run the following command from the repository root with Python 3.

```sh
python3 Game/tools/build.py
```

Open `Game/Persona-L.html` to play. The build uses the Python standard library and files in this repository. No model downloads, API keys or generation credits are needed.

## Check the game

Use Node.js 22 or later for the automated story and soundtrack checks.

```sh
node Game/tools/check.cjs
node Game/tools/check-music.cjs
```

The [design notes](Game/Design.md) include controls, chapter locations, and spoilers. The game uses the meshes in `Game/models`. The separate `Game/Cast` directory contains GLB exports for 3D viewers.

This is a fan-made prototype. Third-party music, artwork and models belong to their respective owners.
