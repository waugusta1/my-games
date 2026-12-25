# Word games data
- `cats.txt`: groups for Sorting Office (`name|difficulty 1-4|words`), pasted as `CATD`. Puzzles are made in the game and checked to have one answer.
- `clues.txt`: words and clues for Crosstown (`WORD|clue`), pasted as `CLD`. Maps are made in the game.
- `themes.txt` + `thread.js` + `extra.js`: boards and word list for Loose Thread (`THD`, `THX`).
- `gen.js`: word lists for Night Windows (`NWD`) and letter sets for Soup of the Day (`SPD`). Also holds the list of words that must never show up.
Needs `npm i wordlist-english` and a word frequency list saved as `freq.txt` (hermitdave/FrequencyWords, en_50k).
The five html files are not minified, edit them directly.
