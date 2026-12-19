mgKeys({help:[['\u2191 \u2190 \u2193 \u2192 W A S D','Jump the cursor to the next station that way'],['Space','Hold to draw a line from the station, move to other stations, let go to finish'],['Mouse','Drag lines and drop trains too']]});
mgKeys.pointGrid({drag:true,size:46,points:function(){if(!canPlay())return null;return G.stations.map(function(st){return w2s(st.x,st.y);});}});
