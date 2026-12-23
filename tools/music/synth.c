#define TSF_IMPLEMENTATION
#include "tsf.h"
#include <stdio.h>
/* synth font.sf2 events.txt out.f32 nsamples : lines "P ch bank prog pan vol" and "sample on|off ch key vel" sorted */
int main(int c,char**v){tsf*f=tsf_load_filename(v[1]);if(!f)return 1;tsf_set_output(f,TSF_STEREO_INTERLEAVED,44100,-8);tsf_set_max_voices(f,220);
FILE*e=fopen(v[2],"r"),*o=fopen(v[3],"wb");long n=atol(v[4]),p=0;char l[200];static float b[2*4096];
while(fgets(l,200,e)){long s;int on,ch,k;float vel;if(l[0]=='P'){int bk,pr;float pan,vol;sscanf(l+1,"%d %d %d %f %f",&ch,&bk,&pr,&pan,&vol);if(ch==9)tsf_channel_set_presetnumber(f,9,pr,1);else tsf_channel_set_bank_preset(f,ch,bk,pr);tsf_channel_set_pan(f,ch,pan);tsf_channel_set_volume(f,ch,vol);continue;}
 sscanf(l,"%ld %d %d %d %f",&s,&on,&ch,&k,&vel);if(s>n)s=n;while(p<s){int m=s-p>4096?4096:s-p;tsf_render_float(f,b,m,0);fwrite(b,8,m,o);p+=m;}
 if(on)tsf_channel_note_on(f,ch,k,vel);else tsf_channel_note_off(f,ch,k);}
while(p<n){int m=n-p>4096?4096:n-p;tsf_render_float(f,b,m,0);fwrite(b,8,m,o);p+=m;}fclose(o);return 0;}
