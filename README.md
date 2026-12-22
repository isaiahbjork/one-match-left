# one match left

Five matchbooks, one night. Open one, take a match, strike it.

The fire is a small fluid simulation running on your graphics card, and it is the only light in the room. The paper, the matches, the city and the sound are all made in code. There are no photos, 3D models or audio files in this repo.

**[Strike one in your browser](https://isaiahbjork.github.io/one-match-left/)**

![Four moments from the film](still.jpg)

## Run it

You need [Node](https://nodejs.org) and a browser with WebGL 2.

```bash
npm start
```

Then open http://localhost:4748. There is nothing to install.

> **Flashing lights.** The film has a burst of quick bright cuts, and a match strike is a flash.

## Things to do

- **Click** the cover to open it.
- **Pull a match** out and drag it fast across the bottom flap to strike it.
- **Touch** the lit match to the others, or hold it against the card.
- **Let go** and it goes out. **Space** blows everything out.
- Pick **Yours** and type a name to print your own matchbook.
- **Watch the film**: a 29 second story told by all five, drawn live.

## Make it yours

| File | What is in it |
| --- | --- |
| `art.js` | The five covers. Copy one and change the words and colours |
| `fire.js` | The fire: fuel, soot, smoke, heat and air |
| `burn.js` | How a match flares and settles, and how a flame crosses paper |
| `scene.js` | The folding card, the cardboard matches, the staple, the wear |
| `view.js` | The camera, the shadows and the film grain |
| `film.js` | The shot list |
| `city.js` | The skyline |
| `sound.js` | Bass, brushes, piano, fire, and a telephone |
| `play.js` | The live page |

## Save the film as a video

This needs [ffmpeg](https://ffmpeg.org) and Chrome.

```bash
npm install
npm run export
```

## Credits

Made by [Isaiah Bjork](https://x.com/isaiah_bjork) with Claude Opus 5.6, after a post of vintage New York matchbooks by [lusso](https://x.com/luusssso/status/2134786171452395837). The covers here are new designs, and the places and phone numbers are made up.

The code is MIT, so use it however you like. The typefaces are Yellowtail (Apache 2.0) and Josefin Sans, Playfair Display, Playball, Marcellus SC and Reenie Beanie (SIL Open Font License). Their licences are in `fonts/`.
