# mg-pad: Xbox controller in every game

`mg-pad.js` (engine) goes right after the mg-fit script of every page except lastlight-pc.html; each page's own map is in `cfg.txt` (`=== id`, then one `mgPad({...})` call). After editing either: `python3 tools/mg-pad/inject.py [ids]`, then `node tools/mg-pad/labels.js` (writes the button lists the hub shows, `PADS` in index.html).

The engine turns the controller into the touches and keys a game already understands, and gives every menu a pointer (left stick), a focus ring (D-pad), A press, B back, right stick scroll, LB/RB tabs. Menu = pause and resume. View = controls card with look speed, invert, rumble and hints (kept in localStorage `mg_pad`). A touch or a key turns controller mode off, unless `mix()` is true (one player on the pad, one on the screen).

Map: `A B X Y LB RB LT RT L3 R3 UP DOWN LEFT RIGHT: [action, 'Label', '#button to mark']`. Action: `'k:KeyX'` key, `'#sel'` press and hold, `'!#sel'` tap, function, `{down,up}` or `{an:v=>}` (analog trigger). `ls` / `rs`: `'wasd'`, `'arrows'`, `'float'`, `'#joystick'`, `{keys,pwm,rep,one}`, `{at}`, `{look:'#zone',s}` or `(x,y,dt)=>`. `play:()=>bool` says when a game is being played (menus otherwise), `ui:true` = the whole game is played with the pointer. `p2:{...}` is the second controller. Shooting is RT and aiming LT; gas is RT and brake LT.

Every new game needs an entry here and one in tools/mg-keys.
