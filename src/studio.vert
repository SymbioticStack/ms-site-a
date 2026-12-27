#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec4 surface;
layout(location=4) in vec3 vis;
uniform vec3 eye,X,Y,F,gesture;
out vec3 P,N,A,V;
flat out vec3 S;
void main(){
 P=position*(1./5200.);N=normal;A=color;V=vis;S=surface.xyz;
 float rig=surface.w;
 if(rig>0.5) {
 float q=smoothstep(.71,1.15,P.z);
 float pulse=gesture.x;
 if(rig<2.5)P+=vec3(.0019,.004,.003)*q*pulse;
 if(rig>1.5&&rig<2.5){
 vec3 pivot=vec3(-.08,-.468,1.109);
 float a=gesture.y*.055, c=cos(a),s=sin(a);
 mat2 m=mat2(c,s,-s,c);
 P.xy=m*(P.xy-pivot.xy)+pivot.xy;N.xy=m*N.xy;
 a=gesture.z*.026;
 m=mat2(cos(a),sin(a),-sin(a),cos(a));
 P.yz=m*(P.yz-pivot.yz)+pivot.yz;N.yz=m*N.yz;
 }
 if(rig>2.5&&rig<3.5)P+=vec3(.025*gesture.y,.018*gesture.z,.001*gesture.x)*smoothstep(-.52,-.30,P.y);
 if(rig>3.5)P.z+=.0035*(.5+.5*sin(P.x*187.+gesture.z*6.))*smoothstep(-.285,-.168,P.y);
 }
 vec3 p=P-eye;float d=dot(F,p);
 gl_Position=vec4(dot(X,p),dot(Y,p),1.00334*d-.04007,d);
}
