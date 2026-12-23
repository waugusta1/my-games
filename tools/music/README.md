# Game music
Every game has its own soundtrack. No track is used by two games (only Beat Bloom, which is about playing all the songs, uses the shared recorded tracks as levels).
- `music/*.mp3`: recorded public-domain tracks. Each one belongs to a single game.
- `music/g/<gameid>-N.mp3`: composed for that game by `compose.py` (about 50 styles, a free GM soundfont, rendered to an mp3 that loops without a cut).
- `spec2.txt`: which game owns what. `c:` calm/menu, `m:` main, `x:` intense/boss, then the style name.

New game: add a line to spec2.txt with only new tracks, render them (`compose.render('<id>-1','style','music/g/<id>-1.mp3',56)`), use `music/g/<id>-1.mp3` in the game, add the files to EXTRA in index.html, and run `uniq.py`.
Needs `tsf.h` (TinySoundFont, MIT) and `GeneralUser-GS.sf2` (github.com/mrbumpy409/GeneralUser-GS) next to compose.py: `gcc -O3 -o synth synth.c -lm`.
