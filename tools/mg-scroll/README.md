# mg-scroll
Keeps a scrolling list where it was when a game rebuilds the same screen after a tap (buy, plant, equip).
Without it the list jumps back to the top. It also stops the panel's slide-in animation from replaying.
It only acts when the new list has mostly the same words as the old one, so switching tabs or opening
another screen still starts at the top.

`python3 tools/mg-scroll/inject.py` pastes it into every game with a scrolling list (not index.html or lastlight-pc.html).
Run it after making a new game.
