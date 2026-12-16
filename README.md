# Fan-made Persona game with no experience

![Persona L · The Lamplight Murders](docs/cover.jpg)

**Persona L · The Lamplight Murders** is a Persona-inspired mystery RPG set in London, told over 18 chapters.

After one double shift too many on a Bangkok ward, a young doctor finally says yes to a year at Imperial. On the flight over he dozes off and finds himself in a blue theatre, where he is handed a brass watch and asked to sign a contract. When he wakes, the watch is still in his hand, stopped at 11:17.

London starts out ordinary. There's a Hammersmith flat with Alfie, chips on Queen's Lawn with his new coursemate Kit, and late nights at the college radio with Wren. Kit has one odd habit: when he gets home safe, he texts a single full stop.

Then Wren's software finds eleven seconds missing from three cameras in Whitechapel. And there's a legend about the last train: its window shows the face of the next victim. Around 30 August on the in-game calendar, the plot thickens, and that single full stop becomes the most unsettling message in London.

Spend your days on classes, lunches and nights out that build your stats and friendships. Then follow the clues down to a station that closed years ago.

> **Disclaimer:** This is my first game and my first vibe-coding project. I made it with ChatGPT Plus and Claude Code on a small budget, so I can't buy many tokens. I'd love any feedback or tips, especially on the technical side, because there's a lot I don't know yet or can't do. Please share them in [Issues](https://github.com/vegeta531-sys/Fan-made-Persona-game-with-no-experience/issues).

## Character designs

<p align="center">
  <img src="docs/characters/design-1.jpg" width="49%" alt="Character design sheet: coat and second outfit">
  <img src="docs/characters/design-2.jpg" width="49%" alt="Character design sheet: ward scrubs and second outfit">
</p>

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/title-screen.jpg" alt="Title screen"><br><sub>Title screen</sub></td>
    <td width="50%"><img src="docs/screenshots/pause-menu.jpg" alt="Pause menu"><br><sub>Pause menu</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/hammersmith-flat.jpg" alt="Hammersmith, the flat"><br><sub>Hammersmith · The flat</sub></td>
    <td><img src="docs/screenshots/queens-lawn.jpg" alt="Imperial, Queen's Lawn"><br><sub>Imperial · Queen’s Lawn</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/attendant.jpg" alt="The Attendant"><br><sub>The Attendant</sub></td>
    <td><img src="docs/screenshots/hand-on-glass.jpg" alt="A hand on the glass"><br><sub>A hand on the glass</sub></td>
  </tr>
</table>

## Play offline

[**Download Persona-L.zip**](https://github.com/vegeta531-sys/Fan-made-Persona-game-with-no-experience/releases/latest/download/Persona-L.zip) · [Release notes](https://github.com/vegeta531-sys/Fan-made-Persona-game-with-no-experience/releases/latest)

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
