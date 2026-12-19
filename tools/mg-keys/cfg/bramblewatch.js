(function(){var pts=[];
mgKeys({help:[['\u2191 \u2190 \u2193 \u2192 W A S D','Move the cursor between hexes'],['Space','Tap that hex: pick a unit, move, aim or confirm'],['Letters','Skills and End turn use the badges on their buttons']]});
mgKeys.pointGrid({size:48,points:function(){if(!B||PAUSED||UI.busy||!B.cells||(B.phase!=='player'&&B.phase!=='deploy'))return null;pts=B.cells.filter(function(q){return q&&!q.void&&!q.off;}).map(function(q){return cellXY(q);});return pts;},
  onPick:function(i){var p=pts[i];if(p)onBoardTap(p[0],p[1]);}});
})();
