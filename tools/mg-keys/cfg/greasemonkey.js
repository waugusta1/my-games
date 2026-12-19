(function(){
function on(){return ST==='day'&&D&&$('ov').hidden;}
function sendQ(i){var car=D.queue[i];if(!car)return;var t=D.bay.findIndex(function(b){return !b;});if(t<0){SFX.no();toastT('All bays are full',1.2);return;}D.queue.splice(i,1);car.state='bay';car.x=BAYX[t]-300;car.tx=BAYX[t];D.bay[t]=car;SFX.drive();}
function work(bi){var car=D.bay[bi];if(!car)return;if(car.state==='ready'){checkout(bi);return;}if(car.state!=='bay')return;var j=car.jobs.findIndex(function(jb){return !jb.done&&jb.who==null;});if(j>=0)assign(car,j,bi);else SFX.no();}
var k={Escape:{down:function(){pauseMenu();},when:on}};
for(var i=0;i<6;i++)(function(i){k['Digit'+(i+1)]={down:function(){sendQ(i);},when:on};})(i);
['KeyQ','KeyW','KeyE','KeyR'].forEach(function(c,i){k[c]={down:function(){work(i);},when:on};});
mgKeys({keys:k,help:[['1 - 6','Send that waiting car into a free bay'],['Q W E R','Bay 1, 2, 3, 4: give the next job to a free mechanic, or check out a finished car'],['Mouse','Drag cars and tap job bubbles too']]});
})();
