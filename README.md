# Mama and the Dinosaur Book

A birthday game. Open `index.html` in any browser. Nothing to install, works offline.

- **Computer:** arrow keys to move, Space to jump, talk and pick things up.
- **Phone or tablet:** put a finger anywhere and drag the way Mama should go, or use the arrows on the screen. In the driving game, one swipe changes one lane. Hold it sideways. (The phone needs a web link, so host the folder first, e.g. with GitHub Pages.)

**Unwrapping:** the page opens as a wrapped present. The first click unties the bow, then each click (or Space) tears off a piece, four in all, and the home screen is underneath. The tag says `giftFrom` from `js/config.js`.

**Stopping halfway:** the game remembers the last chapter in this browser, and the home screen then shows *Continue*. Finishing the story clears it.

**Help for Mama:** the third time she loses soccer, the drive or the dinosaur level, one of the boys asks "Want help, Mama?" She can make it easier, skip that part, or say no (`helpAfter` in `js/config.js`).

**Concert song:** `concertSong.mp3` in this folder. Without it the built-in tune plays. Its name, speed, first beat, and where to start and stop are in `js/config.js`.

**Make it yours:** names, hair and shirt colors, the final message, the dog's name, and the concert song are all in `js/config.js`.

**Test menu:** open `test.html` to jump to any game, or straight to its hard part (the third soccer shot, the T. rex, the shawl...). *Skip talking* closes speech bubbles, *Can't lose* keeps hearts and lives full. While playing: Esc = back to the menu, N = next game, P = game before, R = start again. The menu loads the newest files each time you come back to it. Mama never sees it unless she opens that file, so you can delete `test.html` before giving her the game.

**Skip to a chapter** by adding it to the address: `index.html#ds`, `#soccer`, `#stickers`, `#dodge`, `#drive`, `#decorate`, `#library`, `#home`, `#book`, `#dino`, `#field`, `#concert`, `#finale`.

**Driving level:** it starts slow and ends fast, with more and more cars changing lanes along the way. Three hearts, and losing them all restarts the level (each restart drives about 8% slower, so nobody gets stuck). To make it easier or harder, change `drivingLives` and `drivingSpeed` in `js/config.js` (a speed of `0.8` is gentler).

**Dinosaur level:** three lives, and losing them all restarts the level (`dinoLives` in `js/config.js`). Boxes can hold a mushroom (Mama grows and can take one extra bump), amber (nothing can hurt her for 9 seconds) or, in the secret cave, an extra life. For the cave, stand on the pipe with flowers floating above it and press ↓. The T. rex runs off with Hershey at the start. In the last fight he tosses Hershey onto a high wall, waits until the talking is over, then runs from wall to wall. Every time he hits his head he is dazed for three seconds, then comes back faster, and every bop makes him faster still (`PACE` in `js/scenes/dinoworld.js`). He needs three bops on the head, and they only count when Mama jumps from one of the clouds. Then the wall sinks and Hershey comes home.

**Hershey:** in the living room, press Space near the dog (or click the dog) for a woof. After that Hershey follows Mama around.

**Mini-games:** in soccer, kick when the sliding ball is in the green (three goals wins; the green is 30% of the bar, then 20%, then 10%, and three misses start it over; change `soccerTries` in `js/config.js` for more). At the concert, jump on the beat to fill the cheer bar.

**Two looks:** pick Retro or 3-D on the home screen (click, or ← →). The choice is remembered and applies to every chapter except the dinosaur level, which always looks like a 1985 cartridge. To open a chapter in a given look, use `index.html?style=pixel#field` or `index.html?style=real#field`.

Built with [three.js](https://threejs.org) (MIT) and the Fredoka, Chewy and Press Start 2P fonts, all bundled in `vendor/`.
