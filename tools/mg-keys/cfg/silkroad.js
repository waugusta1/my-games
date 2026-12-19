(function(){var list=[];
mgKeys({help:[['\u2191 \u2190 \u2193 \u2192 W A S D','Jump between free tiles'],['Space','Pick the tile (pick two matching tiles to clear them)']]});
mgKeys.pointGrid({size:52,round:false,points:function(){if(!G||G.done||scr!=='game')return null;list=G.draw.filter(function(t){return t.free&&t.alive;});return list.map(function(t){var p=tilePos(t);return[p.x+M.fw/2,p.y+M.fh/2];});},
  onPick:function(i){var t=list[i];if(t)tapTile(t);}});
})();
