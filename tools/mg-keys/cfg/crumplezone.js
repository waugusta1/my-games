mgKeys({
  sticks:[{up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],
    fn:function(dx,dy){var on=G.st==='play'&&!G.paused;IN.st=on?-dx:0;IN.th=on?-dy:0;}}],
  keys:{
    Space:{when:function(){return G.st==='play'&&!G.paused;},down:function(){IN.nitro=true;}},
    KeyC:{when:function(){return G.st==='play'&&!G.paused;},down:function(){IN.look=true;},up:function(){IN.look=false;}},
    BracketLeft:{tap:'[data-a="prev"]'},BracketRight:{tap:'[data-a="next"]'}
  },
  ignore:'#gasB,#revB,#nosB,#lookB',
  help:[['W A S D','Gas, reverse and steer'],['\u2191 \u2190 \u2193 \u2192','Drive too'],['Space','Nitro'],['C','Look the other way (hold)'],['[ ]','Previous and next car in the garage']]
});
