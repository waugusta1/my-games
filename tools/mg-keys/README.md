# Keyboard layer (mg-keys)

`mg-keys.js` is pasted into each game in games.txt (right after the mg-fit script); `cfg/<id>.js` is that game's own keys (before `</body>`, or inside `__boot(function(){...})` for games whose code lives there). Run `python3 tools/mg-keys/inject.py [ids]` after editing either; it replaces the old blocks.

Shared behaviour: Esc = close/back/resume/pause, Enter = main button, other visible buttons get a letter or number badge (only after a key is pressed; a touch hides them again), ? = controls list.
Config API: `mgKeys({keys:{Code:{tap|hold:selector}|{down,up,when,repeat}}, sticks:[{up,down,left,right,fn(dx,dy)}], items:'selector for 1-0', extra:'more clickable selectors', help:[[keys,text]]})`, `mgKeys.every(fn(dt))`, `mgKeys.grid({grid()=>{x,y,cw,ch,cols,rows},drag})`, `mgKeys.pointGrid({points()=>[[x,y]],onPick})`, `mgKeys.pointer({when})`.
Games that already had keyboard controls are not in games.txt.
