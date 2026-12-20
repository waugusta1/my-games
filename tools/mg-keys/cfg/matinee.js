mgKeys({
  keys:{
    Space:{when:function(){return MT.inPlayer();},down:function(){MT.toggle();}},
    KeyK:{when:function(){return MT.inPlayer();},down:function(){MT.toggle();}},
    ArrowLeft:{when:function(){return MT.inPlayer();},down:function(){MT.skip(-1);},repeat:true},
    KeyJ:{when:function(){return MT.inPlayer();},down:function(){MT.skip(-1);}},
    ArrowRight:{when:function(){return MT.inPlayer();},down:function(){MT.skip(1);},repeat:true},
    KeyL:{when:function(){return MT.inPlayer();},down:function(){MT.skip(1);}},
    KeyS:{when:function(){return MT.inPlayer();},down:function(){MT.boost(true);},up:function(){MT.boost(false);}},
    KeyF:{when:function(){return MT.inPlayer();},down:function(){MT.fit();}},
    KeyM:{when:function(){return MT.inPlayer();},down:function(){MT.mute();}}
  },
  esc:function(){return MT.escTarget();},
  help:[['Space or K','Play and pause'],['\u2190 \u2192 or J L','Back / forward (same as double-tap)'],['Hold S','Play at 2x while held'],['F','Fill the screen or show the whole picture'],['M','Sound on and off']]
});
