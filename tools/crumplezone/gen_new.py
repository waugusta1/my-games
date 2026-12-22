import sys,pickle
sys.argv=['x']
src=open('carsgen.py').read()
src=src[:src.index("if __name__")] if "if __name__" in src else src
exec(src)
NEW={
 'wagon': dict(L=5.45, W=1.98, H=1.44, wb=3.05, wr=.34, ww=.23, clear=.17, belt=.63, hood=.6, trunk=.63, A=0.15, A2=0.01, C=-0.475, C2=-0.40, roofW=.82, nose=.5, tail=.6, cls='s', seams=[0.15, -0.09, -0.27]),
 'yacht': dict(L=5.95, W=2.06, H=1.4, wb=3.3, wr=.35, ww=.23, clear=.17, belt=.65, hood=.62, trunk=.65, A=0.125, A2=0.0, C=-0.27, C2=-0.17, roofW=.8, nose=.52, tail=.6, cls='s', seams=[0.125, -0.1, -0.27]),
 'bus': dict(L=7.3, W=2.3, H=2.85, wb=4.3, wr=.45, ww=.28, clear=.3, belt=.46, hood=.43, trunk=.46, A=0.33, A2=0.29, C=-0.495, C2=-0.485, roofW=.92, nose=.4, tail=.5, van=1, cls='v', seams=[0.33, -0.05, -0.4]),
}
for k,T in NEW.items():
    out,G,rest=build_car(k,T)
    body2,cab,winR,tb,gr=rest
    res=colours(k,T,out,G,body2,cab,tb,gr)
    pickle.dump({'T':T,'parts':{p:(out[p][0],out[p][1],out[p][2],res[p][0],res[p][1]) for p in out}},open(k+'.pkl','wb'))
