#version 300 es
precision highp float;
in vec3 P,N,A,V;
flat in vec3 S;
uniform vec3 eye;
uniform sampler2D desk,floorMap,writing,toolsMap,wood;
out vec4 outPixel;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float slat(float v,float r){return smoothstep(.015,.015+r,abs(fract(v)-.5));}
void main(){
 int k=int(S.x+.5);
 vec3 a=A,n=normalize(N),cam=normalize(eye-P),v=V;
 float r=S.y/255.,metal=S.z/255.;
 vec3 sun=normalize(vec3(.48,1.,.88));
 float d=max(0.,dot(n,sun));
 vec3 h=P+sun*(3.-P.y)/sun.y;
 float pane=slat(h.x*.606+.59,.095)*slat(h.z*.613+.15,.085);
 float diffuse=clamp(.65+.25*n.z-.115*n.x,.24,1.);
 float grain=hash(gl_FragCoord.xy)-.5;
 if(k==2&&n.z>.88)v=texture(desk,P.xy/vec2(2.10,.86)+.5).rgb;
 if(k==3){
 v=texture(floorMap,clamp(P.xy/5.+.5,.001,.999)).rgb;
 v.z=mix(v.z,1.,smoothstep(1.4,2.4,length(P.xy)));v.z*=.49;v.x*=.89+.11*smoothstep(0.,3.45,length(P.xy));
 }
 if(k==4){
 v=vec3(1.,.15,.45);
 pane=slat((P.y-P.x*.36)*.39+.4,.11)*slat((P.z-P.x*.25)*.46,.096);
 d=.63;diffuse=.72;
 }
 if(k==1||k==2){
 vec2 uv=vec2(P.x*.59+P.z*.15,P.y*.91+P.z*1.6);
 a*=.806+.356*texture(wood,uv).r;
 }
 if(k==5&&n.z>.8){
 vec2 uv=mat2(.9191,.39402,-.39402,.9191)*(P.xy-vec2(.791,-.222));
 vec4 font=texture(writing,uv/vec2(.244,.166)+.5);
 a=mix(a,font.rgb,font.a);
 v=vec3(.96,.44,.47);
 }
 if(k==6&&n.y<-.9){outPixel=vec4(a,1);return;}
 if(k==7&&n.y<-.9){
 vec2 uv=vec2(.5-(P.x+.327)/.666,.5-(P.z-1.135)/.374625);
 outPixel=vec4(texture(toolsMap,uv).rgb+.027*max(0.,cam.z),1);return;
 }
 vec3 b=vec3(.575,.558,.53)*diffuse+vec3(.37,.386,.414)*v.y+vec3(.91,.835,.72)*d*v.z*pane+vec3(.224,.19,.15);
 float ao=mix(.14,1.,v.x*v.x);
 vec3 c=a*sqrt(b*ao);
 if(k==4||k==3){
   float cx=P.x-.47*P.y,cy=P.z-.84*P.y;
   float t1=slat(.366*(P.y-.9*P.x)+.39,.148);
   float t2=slat(.356*(P.z+.48*P.y+.12*P.x)+.675,.127);
   vec3 tint=mix(vec3(.806,.768,.716),vec3(.994,.967,.918),.54+.46*t1*t2);
   tint-=.067*max(0.,1.-P.z*.53);
   tint+=.042*smoothstep(-3.,2.,P.y);
   if(k==4)c=tint;
   else c=mix(c,tint,smoothstep(1.94,4.45,length(P.xy)));
 }
 vec3 reflectV=reflect(-cam,n);
 float edge=pow(1.-clamp(dot(cam,n),0.,1.),4.);
 float gloss=pow(max(0.,dot(reflectV,sun)),mix(167.,8.,r));
 float wall=reflectV.z+.28*reflectV.x;
 float u=mix(.19,.83,smoothstep(-.30*r,.012+r*.45,wall));
 u+=.32*slat(reflectV.x*2.6,.02+r*.45)*smoothstep(.15,.80,reflectV.y);
 u-=.19*smoothstep(.35,.8,-reflectV.z);
 u+=.28*smoothstep(.017,.08+r*.4,-wall);
 vec3 spec=vec3(u)*sqrt(ao);
 c=mix(c,spec*(.42+.74*a)+.074*a,metal*.87);
 c+=(.10+.19*metal)*edge*(1.-r*.64)*sqrt(ao);
 c+=vec3(1.,.95,.85)*gloss*(.47+.69*metal)*(1.-r)*v.z;
 c+=(k==8||S.y>185.?.027:.012)*grain;
 c-=.60*max(vec3(0.),c-.937);c=clamp(c,0.,1.);outPixel=vec4(c,1.);
}
