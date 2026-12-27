// One film gate, with a shifted principal point for portrait and type space.
// Centres in m, angles in degrees. Project DOM from the same camera as the set.
function gate(p,W,H){
 const portrait=W/H<1.09,ar=W/H,D=Math.PI/180,blend=(a,b,u)=>a+(b-a)*u;
 const comp=(a,b,x)=>a.map((v,i)=>blend(v,b[i],x));
 const curve=(a,b,v=p)=>{let t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
 const wide= Math.min(1.91,Math.max(1.26,ar));
 const home=portrait?[.012,-.056,1.017,69,11.8,3.50,.49,.689,Math.min(.94,2.06*ar)]:[.025,-.105,1.01,67,9.5,4.2,.723,.497,Math.min(2.11,wide*1.155)];
 const h=home[8];
 // focal length fy is in picture heights
 const sheet=[.791,-.222,.754,23.2,78,.4,.5,.505,Math.min(1.39,ar*1.287)];
 const screen=[.365,.194,1.135,180,0,1.51,.5,.5,Math.min(2.39,1.77*ar)];
 let s;
 if(p<=3.35){
 s=comp(home,[.18,-.091,1.019,62,15,3.29,home[6]-.045,home[7]-.042,h*.93],curve(0,3.35))
 }else if(p<7.5){
 let u=curve(3.35,7.5);
 s=comp([.18,-.091,1.019,62,15,3.29,home[6]-.045,home[7]-.042,h*.93],sheet,u);
 s[3]=blend(62,23.2,curve(.42,1,u));s[4]=blend(15,78,curve(.04,.94,u));
 s[0]+=.225*Math.sin(Math.PI*u);s[2]-=.032*Math.sin(Math.PI*u)
 }else if(p<9.5)s=sheet;
 else if(p<=14.4){
 const u=curve(9.5,14.4);
 s=comp(sheet,portrait?[.145,-.097,1.075,98,12,2.06,.5,.599,.505]:[.25,-.107,1.038,30,17,2.65,.753,.505,1.29],u);
 s[0]+=.235*Math.sin(u*Math.PI);s[4]=blend(78,portrait?12:17,curve(0,.96,u))
 }else if(p<22){
 const t=(p-14.4)/7.6, u=t*t*(3-2*t), close=curve(.6,1,u);
 const touch=Math.exp(-((u-.39)**2)/.031);
 let center=portrait?[.145,-.097,1.075,98,12,2.06,.5,.599,.505]:[.25,-.107,1.038,30,17,2.65,.753,.505,1.29];
 s=comp(center,screen,u);s[7]=blend(center[7],.5,curve(0,.65,u));s[6]=blend(center[6],.5,curve(0,.54,u));
 s[0]+= .12*touch; s[1]-=.12*touch;
 s[4]=center[4]*(1-close);s[5]=blend(center[5],1.51,curve(0,.82,u))-.285*touch;
 s[8]=blend(center[8],screen[8],curve(.38,1,u));
 if(!portrait){
  const wipe=curve(.01,.315,u)*(1-curve(.315,.657,u));
  s=comp(s,[.436,.154,1.121,s[3],6,.755,.5,.5,1.475],wipe)
 }else{
  const side=curve(.048,.532,u)*(1-curve(.532,.97,u));
  s=comp(s,[-.207,-.435,1.028,s[3],7,.64,.50,.51,.57],side)
 }
 }else {
 const z=curve(26.65,32.4);
 s=[...screen];s[5]=blend(1.51,screen[8]*Math.min(.374625,.666/ar),z)
 }
 const [x,y,z,az,el,r,cx,cy,fy]=s,si=Math.sin(az*D),co=Math.cos(az*D),e=Math.sin(el*D),f=Math.cos(el*D);
 const right=[co,-si,0],up=[-si*e,-co*e,f],front=[-si*f,-co*f,-e];
 const eye=[x-r*front[0],y-r*front[1],z-r*front[2]];
 const row=(v,k,l)=>v.map((q,i)=>k*q+l*front[i]);
 const X=row(right,2*fy/ar,2*cx-1), Y=row(up,2*fy,1-2*cy);
 const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
 function project(a,b,c){let v=[a-eye[0],b-eye[1],c-eye[2]],d=dot(front,v);return [(1+dot(X,v)/d)*W/2,(1-dot(Y,v)/d)*H/2,d]}
 return {eye,X,Y,F:front,project,fy,r,az,portrait}
}
if(typeof module!=='undefined')module.exports=gate;
