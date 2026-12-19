mgKeys({items:'#bar .card'});
mgKeys.pointer({when:function(){return G.on&&!G.paused&&!G.over;}});
mgKeys({help:[['1 - 0','Pick a pet or power card'],['\u2191 \u2190 \u2193 \u2192','Move the yellow pointer'],['Space','Place the pet, or pick a pet in the yard'],['Shift','Move the pointer faster']]});
