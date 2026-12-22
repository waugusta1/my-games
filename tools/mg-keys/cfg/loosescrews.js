(function(){var on=function(){return M==='bench'&&J&&!PA&&$('tag').hidden;};
var PTR=mgKeys.pointer({when:on});
mgKeys({items:'.tool',
  keys:{KeyN:{when:on,down:function(){var n=nextStep();if(!n)return;var r=cv.getBoundingClientRect();PTR.x=r.left+n.x/VW*r.width;PTR.y=r.top+n.y/VH*r.height;hintT=2;if(n.tool&&toolOK(n.tool))setTool(n.tool);mv(n.x,n.y);}},
    KeyH:{tap:'#hb'},KeyP:{tap:'#pw'}},
  help:[['\u2191 \u2190 \u2193 \u2192','Move the tool (hold Shift to go faster)'],['Space','Use the tool (hold it on screws, glue and joints)'],['1 - 0','Pick a tool'],['N','Jump to the next step with the right tool'],['H','Hint'],['P','Switch the gadget on']]
});})();
