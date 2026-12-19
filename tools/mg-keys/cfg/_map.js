/* shared: maps with cam {x,y,z} (Pet Kingdom, Hearthvale) */
(function(){
function onMap(){var c=document.elementFromPoint(innerWidth/2,innerHeight/2);return c&&c.tagName==='CANVAS'&&typeof cam!=='undefined';}
var nop={down:function(){},when:onMap};
mgKeys({keys:{KeyW:nop,KeyA:nop,KeyS:nop,KeyD:nop,Equal:{down:function(){cam.z=Math.min((window.__zr||[0,1.8])[1],cam.z*1.15);clampCam();},when:onMap,repeat:true},Minus:{down:function(){cam.z=Math.max((window.__zr||[.28])[0],cam.z/1.15);clampCam();},when:onMap,repeat:true}}});
mgKeys.every(function(dt){if(!onMap())return;var dx=(mgKeys.held('KeyD')?1:0)-(mgKeys.held('KeyA')?1:0),dy=(mgKeys.held('KeyS')?1:0)-(mgKeys.held('KeyW')?1:0);if(dx||dy){var sp=(mgKeys.any(['ShiftLeft','ShiftRight'])?1100:520)*dt/cam.z;cam.x+=dx*sp;cam.y+=dy*sp;clampCam();}});
mgKeys.pointer({when:onMap});
})();
