(()=>{var Ye={imageOrientation:"flipY",premultiplyAlpha:"none",colorSpaceConversion:"none"},ut="iVBORw0KGgoAAAANSUhEUgAAAAEAAAACCAAAAAC86un7AAAADElEQVR42mNgYPgPAAEDAQA2dBFAAAAAAElFTkSuQmCC",xt=null,gt=()=>xt??(xt=(async()=>{try{let c=await createImageBitmap(new Blob([Uint8Array.from(atob(ut),v=>v.charCodeAt(0))],{type:"image/png"}),Ye),d=document.createElement("canvas");d.width=1,d.height=2;let p=d.getContext("2d");return p.drawImage(c,0,0),p.getImageData(0,0,1,1).data[0]>127}catch{return!1}})());async function Xe(c){let d=()=>fetch(c).then(y=>{if(!y.ok)throw Error(c+" "+y.status);return y.blob()}),p=await d().catch(()=>new Promise(y=>setTimeout(y,600)).then(d));if(await gt())return{image:await createImageBitmap(p,Ye),turned:!0};let v=new Image;return v.src=URL.createObjectURL(p),await v.decode(),{image:v,turned:!1}}var ie=`// The light every thing under the surface is seen in. Shared by the products, the name and the room.
uniform sampler2D caustic;
uniform float clock;
uniform vec3 lamp,lampC,sky,room,key;   // the golden drop: where it is and its colour; the light from above; the water; the studio
uniform float lampR;

float box(float x,float c,float h,float s){return smoothstep(-h-s,-h+s,x-c)-smoothstep(h-s,h+s,x-c);}
// A photo studio that stands in water: two tall soft boxes, two thin edge lights, and the bright surface overhead.
vec3 studio(vec3 r,float ro){
 float s=.03+1.45*ro*ro, w=.05*sin(r.y*7.+clock*1.1)+.03*sin(r.y*15.-clock*1.7);
 float az=atan(r.x,r.z)+w*(1.-ro), el=asin(clamp(r.y,-1.,1.));
 float se=s*.8+.10;
 vec3 edge=mix(key,sky*1.6,.45);
 vec3 c=key*3.1*box(az,-1.10,.30,s)*box(el,.16,.92,se);          // the big soft box, left
 c+=key*.70*box(az,.92,.15,s)*box(el,.05,.74,se);               // a narrow fill, right
 c+=key*.34*box(az,-.05,.55,s+.25)*box(el,.95,.34,se+.12);      // a card above the lens: steel needs something to look at
 c+=edge*5.4*box(az,2.05,.19,s)*box(el,.02,1.15,se);            // edge light, right
 c+=edge*4.4*box(az,-2.22,.16,s)*box(el,.0,1.15,se);            // edge light, left
 c+=sky*2.4*smoothstep(.80-s,1.05+s,el)*(.72+.28*sin(az*3.+clock*.8+el*5.));   // the bright surface overhead
 c+=room*(.55+.75*smoothstep(-1.2,1.3,el));
 return c;
}
// Two moments of the same water; where both are bright there is a line of light.
float web(vec2 p){
 vec2 a=p+vec2(clock*.011,clock*.017),b=p*1.13+vec2(-clock*.014,clock*.009)+.37;
 float u=texture(caustic,a).r,v=texture(caustic,b).g;
 float m=min(u,v);return m*m*m*9.;
}
vec3 neutral(vec3 c){
 const float st=.76,d=.15;float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;
 float p=max(c.r,max(c.g,c.b));if(p<st)return c;
 float q=1.-st,np=1.-q*q/(p+q-st);c*=np/p;return mix(c,vec3(np),1.-1./(d*(p-np)+1.));
}
vec3 show(vec3 c){c=neutral(max(c,0.));return mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308)));}
float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
`;var Ge=`// The bed of the pool: combed sand, and on it the Para Pharma name in solid gold. The drop is the lamp. All in page pixels.
uniform sampler2D field,sand,far;
uniform vec3 name;            // middle of the logo box, and how many pixels one logo unit takes
uniform float tall,eyeD,dot_; // height of the letters, distance of the eye, one screen dot
uniform vec2 eye;             // the spot under the eye

float edge(vec2 p){return texture(field,(p-name.xy)/name.z/vec2(632.,159.2)+.5).r*name.z;}
vec2 out_(vec2 p){float e=name.z*.55;vec2 g=vec2(edge(p+vec2(e,0.))-edge(p-vec2(e,0.)),edge(p+vec2(0.,e))-edge(p-vec2(0.,e)))/(2.*e);return g;}
// Rings raked in the powder around the name, as if the drop had just landed: close and deep at the letters, wide and calm far out.
float heap(vec2 p){
 vec2 l=(p-name.xy)/name.z;float D=texture(far,l/vec2(1200.,727.)+.5).r,s=texture(sand,p/name.z/640.).r-.5;
 float a=max(D+s*3.4,0.),r=.5+.5*sin(pow(a,.80)*1.06-1.2);r=pow(r,1.5);
 vec2 b=smoothstep(vec2(600.,363.5),vec2(420.,230.),abs(l));   // the rings are gone before their picture ends
 return r*smoothstep(1.5,9.,D)*(1.-.93*smoothstep(18.,120.,D))*b.x*b.y+s*.7;
}
// how much of the drop this point can see past the letters
float open_(vec2 p,float h,float j){
 vec3 L=lamp-vec3(p,h);float s=1.,m=clamp((tall-h)/max(L.z,1.),0.,1.);
 for(int i=0;i<15;i++){float t=(float(i)+j)/15.;t=t*(.35+.65*t);vec2 q=p+L.xy*m*t;s=min(s,.5+.5*edge(q)/max(dot_,m*t*34.+.6));}
 return smoothstep(.02,.98,s);
}
vec3 bed(vec2 p,vec2 screen){
 vec2 slope=(p-eye)/eyeD;float j=fract(52.9829189*fract(dot(screen,vec2(.06711056,.00583715))));
 vec3 V=normalize(vec3(-slope,1.)),GOLD=vec3(1.,.70,.30);
 vec2 hi=p-slope*tall;float d=edge(hi),top=smoothstep(.75,-.75,d/dot_);
 // the sides of the letters, seen in perspective
 float side=0.;vec2 at=p;float up=0.;
 if(top<1.)for(int i=1;i<=14;i++){float h=tall*(1.-(float(i)-1.+j)/14.);vec2 q=p-slope*h;float c=smoothstep(.75,-.75,edge(q)/dot_);if(c>side){side=c;at=q;up=h/tall;}if(side>.98)break;}
 vec3 c=vec3(0.);
 // sand
 if(top<1.&&side<1.){
  float T=1./900.;vec2 e=vec2(max(dot_,name.z*.35),0.);
  float h=heap(p);vec2 g=vec2(heap(p+e)-h,heap(p+e.yx)-h)/e.x*name.z*3.4;
  float fine=fract(sin(dot(floor(p/dot_),vec2(12.9898,78.233)))*43758.5453);
  vec3 n=normalize(vec3(-g+vec2(fine-.5,fract(fine*7.3)-.5)*.10,1.));
  vec3 L=lamp-vec3(p,0.);float r=length(L);L/=r;float near=1./(1.+r*r/(lampR*lampR));near*=near*1.6;
  float e0=edge(p),see=open_(p,0.,j),ao=.22+.78*smoothstep(0.,tall*1.6,e0);
  vec3 skin=mix(vec3(.150,.026,.052),vec3(.40,.128,.170),clamp(h+.15,0.,1.))*(.92+.16*fine);      // pressed powder, wine in the furrows, rose on the crests
  vec3 light=lampC*near*see*pow(max(dot(n,L),0.),1.2)*1.75;
  vec2 wq=p/760.;float net=min(textureLod(caustic,wq+vec2(clock*.011,clock*.017),2.8).r,textureLod(caustic,wq*1.13-vec2(clock*.014,-clock*.009),2.8).g);
  light+=sky*(.030+2.6*net*net*net)*(.4+.6*n.z);
  // gold throws light back on the sand in front of it
  vec2 o=out_(p);vec3 LL=normalize(vec3(lamp.xy-p,lamp.z));
  light+=lampC*near*GOLD*exp(-max(e0,0.)/(tall*.75))*max(dot(o,LL.xy),0.)*1.5;
  c=skin*light*ao;
  float spark=step(.9965,fine)*pow(max(dot(reflect(-L,n),V),0.),6.);c+=lampC*near*see*spark*3.;
  c+=room*.10*ao;
 }
 // gold
 if(top>0.||side>0.){
  bool wall=side>top;vec2 q=wall?at:hi;vec2 o=out_(q);float ol=length(o);
  float k=wall?0.:smoothstep(-name.z*2.1,-name.z*.15,d);
  float hz=wall?up*tall:tall,s=texture(sand,q/name.z/88.).r-.5;
  vec3 n=wall?normalize(vec3(o/max(ol,.2),.10)):normalize(vec3(o*k*.95,1.));n=normalize(n+vec3(s,-s,0.)*.05);
  vec3 L=lamp-vec3(q,hz);float r=length(L);L/=r;float near=1./(1.+r*r/(lampR*lampR));near=mix(near,near*near*1.6,.4);
  float see=wall?open_(q+o*2.,hz,j):1.;
  vec3 R=reflect(-V,n),H=normalize(L+V);float nl=max(dot(n,L),0.),nh=max(dot(n,H),0.);
  float a=.26*.26,b=nh*nh*(a*a-1.)+1.,g=a*a/(3.14159*b*b);
  float v=clamp((q.y-name.y)/name.z/102.+.5,0.,1.);          // 0 foot, 1 head of the name
  // a polished face shows the room as bands: dark, bright, dark. They slide over the letters as the page moves.
  float y=R.y/max(R.z,.12)+s*.13+(v-.5)*.55,band=.05+1.05*exp(-pow((y-.10)/.13,2.))+.42*exp(-pow((y+.46)/.12,2.))+.30*smoothstep(.45,1.1,y);
  float fall=near*(.35+.65*nl);
  vec3 around=vec3(1.,.93,.84)*band*(.30+2.3*fall)*(wall?.35:1.)+studio(R,.16)*(wall?.16:.20+.55*k)+sky*1.5*web(q/520.)*max(n.z,0.)*(wall?.3:1.);
  around+=lampC*near*see*(.20*nl+min(g,18.)*nl*.85);
  if(wall)around*=.22+.60*up;
  vec3 m=mix(vec3(.93,.46,.115),vec3(1.,.73,.34),smoothstep(.05,.9,dot(around,vec3(.33))))*around;
  c=mix(c,m,max(top,side));
 }
 return c;
}
`;var K=`precision highp float;
`;var He=`
uniform vec2 view;uniform float px,eyeY;
vec2 spot(){vec2 s=gl_FragCoord.xy*px;return vec2(s.x-view.x*.5,eyeY+s.y-view.y*.5);}`,We=K+ie+He+`
uniform sampler2D line;uniform vec3 tone[7];uniform float at[7],glow,shade;
out vec4 o;
float soft(vec2 p,float l){return textureLod(caustic,p,l).b;}
float thread(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*12.9898)*43758.5453),fract(sin((i+1.)*12.9898)*43758.5453),f);}
void main(){
 vec2 p=spot();float wave=texture(line,vec2(p.x/view.x+.5,.5)).r+1.5*sin(p.x*.0105+clock*1.25)+1.*sin(p.x*.0235-clock*1.8);
 float d=wave-p.y,in_=smoothstep(-.7,.7,d/px);if(in_<=0.)discard;
 vec3 c=tone[0];for(int i=1;i<7;i++)c=mix(c,tone[i],smoothstep(at[i-1],at[i],d));
 float D=d/view.y;
 // currents: the water folds over itself, slowly, like cream in wine
 vec2 k=p/vec2(760.,560.);k+=.62*sin(k.yx*1.55+vec2(clock*.055,-clock*.043));k+=.40*sin(k.yx*2.7+vec2(1.3-clock*.05,4.1));k+=.20*sin(k.yx*5.1+vec2(clock*.06,2.2));
 float fold=.5+.5*sin(k.x*2.2+k.y*1.3),crest=pow(fold,5.);
 c*=.74+.46*fold+.34*crest;
 // light falls in through the surface: a fan of fine threads that dies on the way down
 float reach=exp(-max(D,0.)/.62);
 if(reach>.01){
  float a=(p.x+view.x*.10)/(1.+D*.55)/view.y*9.,t=thread(a*.8+clock*.05)*.62+thread(a*2.3-clock*.07+7.)*.38;
  t=smoothstep(.42,.86,t)*(.60+.40*thread(a*7.1+clock*.11));
  c+=(vec3(.50,.150,.170)*t+vec3(.12,.022,.034))*reach*.62;
 }
 c*=1.-.42*smoothstep(.28,.64,abs(p.x)/view.x)*shade;
 // the drop lights the water around it. Wine swallows the gold first and the red last, so its light turns to rose with the distance.
 vec2 g=p-lamp.xy;float r=length(g)/lampR/(1.+max(0.,-lamp.z)/900.),dust=.86+.9*(soft(p/1150.+vec2(-clock*.006,clock*.009),4.6)-.36);
 c+=lampC*glow*dust*(exp(-r*vec3(1.05,3.1,2.9))*.115+exp(-r*vec3(3.4,5.6,8.5))*.34);
 // the underside of the surface, seen from below
 float z=300./(max(d,0.)+8.);vec2 u=vec2(p.x*z*.00135,z*.34+clock*.045);
 float under=web(u)*exp(-max(d,0.)/62.);
 c+=(sky*vec3(1.,.62,.58)*under*1.25+vec3(.42,.10,.11)*exp(-max(d,0.)/34.)*.55);
 float rim=exp(-pow((d-1.4)/1.25,2.)),lip=exp(-pow((d-5.)/2.6,2.));
 vec3 s=show(c);
 s+=vec3(1.,.80,.62)*rim*(.62+.38*sin(p.x*.012+clock*.9)*sin(p.x*.0043-clock*.5));
 s*=1.-.30*lip;
 o=vec4(s+grain(gl_FragCoord.xy)/255.,1.)*in_;
}`,je=K+ie+He+Ge+`
uniform float top,fadeIn;uniform vec4 talk;
out vec4 o;
void main(){
 vec2 p=spot();float n=texture(caustic,p/900.).b-.36;
 float a=smoothstep(top,top-fadeIn,p.y+n*90.);if(a<=0.)discard;
 vec3 c=bed(p,gl_FragCoord.xy);
 vec2 k=smoothstep(vec2(150.,110.),vec2(0.),max(talk.xy-p,p-talk.zw));c*=1.-.62*k.x*k.y; // quiet under the words
 o=vec4(show(c)+grain(gl_FragCoord.xy)/255.,1.)*a;
}`;var Ft=K+ie+`
in vec2 q;in vec3 W;uniform sampler2D ink;uniform float show_;out vec4 o;
void main(){
 float a=textureLod(ink,q,0.).a*show_;if(a<.004)discard;
 vec3 g=lamp-W;float r=length(g),n=1./(1.+r*r/(lampR*lampR*1.5));
 float net=web(vec2(W.x,W.y)/420.);
 vec3 c=vec3(1.,.93,.86)*(.30+.85*net)+lampC*n*vec3(1.,.93,.80)*1.05;
 o=vec4(show(c),1.)*a;
}`;var Ze=K+ie+`
in vec2 q;uniform vec2 pull;uniform float size,alive;uniform sampler2D blossom;out vec4 o;
void main(){
 float v=length(pull),st=1.+min(v,.55);vec2 dir=v>.001?pull/v:vec2(0.,1.),s=vec2(-dir.y,dir.x);
 float along=dot(q,dir),across=dot(q,s);
 float taper=1.+.34*min(v,.55)*clamp(-along,-1.,1.);                   // moving fast it draws a tail behind it
 vec2 e=vec2(across*sqrt(st)*taper,along/st);e+=.028*vec2(sin(along*3.+clock*3.1),sin(across*3.2-clock*2.7));
 float r=length(e),w=fwidth(r),body=smoothstep(1.+w,1.-w,r)*alive;
 vec3 n=vec3(e,sqrt(max(0.,1.-r*r)));vec2 k=s*e.x+dir*e.y;             // back to the page's own directions
 vec2 uv=vec2(.4995,.527)+vec2(.1235,.198)*k*(.90+.10*r*r);
 vec3 c=texture(blossom,uv).rgb;c=c*c*1.75+c*.22;
 float f=pow(1.-n.z,3.);
 c*=mix(vec3(1.),vec3(.80,.50,.26),smoothstep(.62,.95,r));
 c+=vec3(1.,.52,.12)*f*.62*(.55+.45*k.y)+vec3(1.,.80,.42)*smoothstep(.90,.985,r)*.55;
 c+=vec3(1.,.95,.82)*exp(-pow(length(k-vec2(-.44,.52))/.13,2.))*1.1+vec3(1.,.78,.40)*exp(-pow(length(k-vec2(.36,-.60))/.26,2.))*.42;
 float h=max(r-1.,0.);
 vec3 halo=vec3(1.,.50,.15)*(exp(-h*4.2)*.40+exp(-h*1.3)*.13)*alive*smoothstep(5.,3.2,length(q));
 o=vec4(show(c)*body+halo*(1.-body),body);
}`;var Ke=K+"in float A;in vec3 C;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.35,r)*A;o=vec4(C*a,0.);}";var Qe=K+`in float A;out vec4 o;void main(){vec2 q=(gl_PointCoord-.5)*2.;float r=length(q),e=smoothstep(1.,.90,r);
 float ring=smoothstep(.62,.95,r)*e,hi=exp(-dot(q-vec2(-.34,-.38),q-vec2(-.34,-.38))*26.);o=vec4((vec3(1.,.80,.60)*ring*.55+vec3(1.)*hi*.9+vec3(1.,.6,.4)*.05*e)*A,e*.10*A);}`;var Te=c=>{if(!c)return 0;let d=c<0?32768:0;c=Math.abs(c);let p=Math.floor(Math.log2(c));return p<-14?d|Math.round(c*16777216):d|(p+15<<10)+Math.round((c/2**p-1)*1024)};async function Me(c){let d=await fetch(c);if(!d.ok)throw Error("name "+d.status);let p=new Uint8Array(await new Response(d.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()),[v,y,ue]=new Uint16Array(p.buffer,0,4),z=v*y,T=new Int32Array(z),Q=new Uint16Array(z),J=new Map;for(let D=0,x=0;D<y;D++)for(let P=0;P<v;P++,x++){let Y=p[8+x]|p[8+z+x]<<8,$=Y>>1^-(Y&1);T[x]=$+(P?T[x-1]:0)+(D?T[x-v]:0)-(P&&D?T[x-v-1]:0);let I=J.get(T[x]);I===void 0&&J.set(T[x],I=Te(T[x]/ue)),Q[(y-1-D)*v+P]=I}return{w:v,h:y,data:Q}}var k=document.querySelector(".end"),u=k.querySelector("canvas"),Je=matchMedia("(prefers-reduced-motion:reduce)"),B=k.dataset.pool!=="deep",bt=B?30:0,ve=0,e=u.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),L=(c,d=0,p=1)=>Math.min(p,Math.max(d,c)),At=c=>(c=L(c),c*c*(3-2*c)),Et=c=>(c/=255)<=.04045?c/12.92:((c+.055)/1.055)**2.4,w=128,kt=Math.tan(13*Math.PI/180),Rt=[[112,26,50],[96,22,44],[80,20,42],[60,16,36],[40,11,27],[30,6,15],[30,6,15]].flat().map(Et);e&&_t().catch(c=>console.error(c));async function _t(){let c=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`,d="layout(location=0) in vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a,0.,1.);}",p="uniform vec2 view;uniform float eyeY,eye,camZ,px,clock;vec4 seen(vec3 w,vec2 add){float s=camZ/(camZ-w.z);vec2 p=vec2(w.x*s,eye+(w.y-eye)*s)+add*s;return vec4(p.x/view.x*2.,(p.y-eyeY)/view.y*2.,0.,1.);}",v=p+"layout(location=0) in vec2 a;uniform vec3 lamp;uniform float size;out vec2 q;void main(){q=a*5.;gl_Position=seen(lamp,a*5.*size);}",y=p+`layout(location=0) in vec3 seed;uniform float lampR;uniform vec3 lamp;out float A;out vec3 C;
 void main(){float z=mix(-820.,-60.,seed.z),s=camZ/(camZ-z),x=(fract(seed.x+.013*sin(clock*.21+seed.y*40.))-.5)*view.x*1.25/s,y=-view.y*(1.-fract(seed.y+clock*(3.+7.*seed.x)/view.y));
  vec3 w=vec3(x,eye+(y-eye)/s,z);gl_Position=seen(w,vec2(0.));
  float blur=abs(z+120.)/420.,near=1./(1.+pow(length(vec3(x*s,y,z)-lamp)/(lampR*.8),2.)),size=(1.1+2.1*fract(seed.x*91.7))*s*(1.+blur*2.2);
  A=(.16+.34*fract(seed.y*57.3)+2.2*near)/(1.+blur*blur*7.)*smoothstep(-6.,-60.,y);
  C=mix(vec3(1.,.72,.68),vec3(1.,.80,.46),clamp(near*2.5,0.,1.));gl_PointSize=max(size*2./px,1.5);}`,ue=p+"layout(location=0) in vec4 one;out float A;void main(){vec3 w=vec3(one.xy,-90.);gl_Position=seen(w,vec2(0.));A=min(1.,one.w);gl_PointSize=one.z*2.*step(.001,one.w)/px*camZ/(camZ+90.);}",z=(t,a)=>{let i=e.createProgram();for(let[o,l]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,a]]){let g=e.createShader(o);e.shaderSource(g,c+l),e.compileShader(g),e.attachShader(i,g),i["s"+o]=g}e.linkProgram(i);let r={};return{p:i,ok(){if(!e.getProgramParameter(i,e.LINK_STATUS))throw Error(e.getShaderInfoLog(i["s"+e.FRAGMENT_SHADER])||e.getShaderInfoLog(i["s"+e.VERTEX_SHADER])||e.getProgramInfoLog(i));for(let o=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);o--;){let l=e.getActiveUniform(i,o),g=l.name.replace("[0]","");r[g]=[e.getUniformLocation(i,l.name),l.type]}},use(o){e.useProgram(i);for(let l in o){let g=r[l];if(!g)continue;let M=o[l],[F,S]=g;S===e.SAMPLER_2D?e.uniform1i(F,M):S===e.FLOAT?M.length?e.uniform1fv(F,M):e.uniform1f(F,M):S===e.FLOAT_VEC2?e.uniform2fv(F,M):S===e.FLOAT_VEC3?e.uniform3fv(F,M):e.uniform4fv(F,M)}}}},T=z(d,We),Q=z(d,je),J=z(v,Ze.replace("vec2(.4995,.527)+vec2(.1235,.198)","vec2(.5)+vec2(.4717)")),D=z(y,Ke),x=z(ue,Qe),P=(t,a,i=e.STATIC_DRAW)=>{let r=e.createVertexArray(),o=e.createBuffer();return e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,t,i),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,a,e.FLOAT,!1,0,0),{a:r,b:o}},Y=P(new Float32Array([-1,-1,1,-1,-1,1,1,1]),2),$=120,I=new Float32Array($*3);for(let t=0;t<$*3;t+=3){let a=t/3+1;I[t]=a*.7548776662%1,I[t+1]=a*.569840291%1,I[t+2]=a*.3819660113%1}let $e=P(I,3),ce=48,xe=new Float32Array(ce*4),Le=P(xe,4,e.DYNAMIC_DRAW),ge={caustic:0,sand:1,field:2,far:3,line:4,blossom:5},et={},X=(t,a)=>{let i=et[t]=e.createTexture();e.activeTexture(e.TEXTURE0+ge[t]),e.bindTexture(e.TEXTURE_2D,i),a.data?(e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.R16F,a.w,a.h,0,e.RED,e.HALF_FLOAT,a.data)):(e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!a.turned),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,a.image),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1));let r=a.repeat?e.REPEAT:e.CLAMP_TO_EDGE;if(e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,a.repeat?e.LINEAR_MIPMAP_LINEAR:e.LINEAR),a.repeat&&e.generateMipmap(e.TEXTURE_2D),a.repeat){let o=e.getExtension("EXT_texture_filter_anisotropic");o&&e.texParameterf(e.TEXTURE_2D,o.TEXTURE_MAX_ANISOTROPY_EXT,4)}},we=new Uint16Array(w);X("line",{data:we,w,h:1});let ye=async(t,a)=>({repeat:a,...await Xe("/deep/"+t+".webp")}),[tt,ot,at,nt,rt]=await Promise.all([ye("caustic",!0),ye("sand",!0),ye("drop"),Me("/deep/name.bin"),Me("/deep/rings.bin")]);X("caustic",tt),X("sand",ot),X("blossom",at),X("field",nt),X("far",rt);for(let t of[T,Q,J,D,x])t.ok();let m=1,s=1,O=1,ee=1,be=1,te=1,b=40,q=!1,A=null,ze=[0,0,0,0],Pe=1,Fe=1,se=0,it=k.querySelector(".floor-name"),Se=k.querySelector(".floor-talk")||k.querySelector(".floor-legal");function oe(){let t=k.getBoundingClientRect();m=u.clientWidth,O=u.clientHeight,s=innerHeight,q=matchMedia("(max-aspect-ratio:4/5),(max-width:620px) and (orientation:portrait)").matches,ee=Math.min(devicePixelRatio||1,2,Math.sqrt(62e5/(m*s)))*be;let a=Math.round(m*ee),i=Math.round(O*ee);(u.width!==a||u.height!==i)&&(u.width=a,u.height=i),se=t.top+scrollY+bt,ve=se-u.getBoundingClientRect().top-scrollY,te=s/2/kt,b=q?Math.max(28,m*.082):L(Math.min(m*.037,s*.068),24,72),Pe=q?m*.42:Math.min(m*.17,s*.33),Fe=q?m*.66:m*.27,k.style.setProperty("--lamp",Math.round(b*(q?1.7:1.5)));let r=o=>{let l=o.getBoundingClientRect();return{x:l.left-m/2,y:l.top+scrollY-se,w:l.width,h:l.height}};if(A=r(it),Se){let o=r(Se);ze=[o.x,-(o.y+o.h),o.x+o.w,-o.y]}}let V=new Float32Array(w),le=new Float32Array(w);function fe(t,a,i){let r=(t/m+.5)*(w-1),o=i/m*w;for(let l=0;l<w;l++)le[l]+=a*Math.exp(-(((l-r)/o)**2))}function ct(t){let a=t/2,i=Math.min((430/(m/w))**2,.45/a/a);for(let r=0;r<2;r++){for(let o=0;o<w;o++)le[o]+=((V[Math.max(0,o-1)]+V[Math.min(w-1,o+1)]-2*V[o])*i-V[o]*26-le[o]*2.1)*a;for(let o=0;o<w;o++)V[o]=L(V[o]+le[o]*a,-24,30)}for(let r=0;r<w;r++)we[r]=Te(V[r]);e.activeTexture(e.TEXTURE0+ge.line),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texSubImage2D(e.TEXTURE_2D,0,0,0,w,1,e.RED,e.HALF_FLOAT,we)}let De=Array.from({length:ce},()=>({t:9,x:0,y:0,vx:0,vy:0,r:0,life:1})),st=0,Ie=(t,a,i,r,o)=>Object.assign(De[st++%ce],{t:0,x:t,y:a,vx:i,vy:r,r:o,life:1.6+Math.random()*1.8}),h=[0,30,60],E=[0,0,0],R=!B,C=0,U=Math.random()*40,Ae=scrollY,Ee=0,G=null,ae=0,H=0,ke=0,me=0,pe=!1,lt=()=>b*(q?1.35:1.25);function ft(){if(!R){R=!0,h[0]=0,h[1]=34,h[2]=60,E[0]=0,E[1]=-760,E[2]=0,fe(0,-520,70),setTimeout(()=>fe(0,280,130),150);for(let t=0;t<22;t++)setTimeout(()=>Ie(h[0]+(Math.random()-.5)*b*1.3,Math.min(-6,h[1]+b*.4),(Math.random()-.5)*70,-90-190*Math.random(),1.6+Math.random()**2*8),t*17)}}function mt(){R&&(R=!1,fe(0,240,60))}function pt(t){if(ke=0,!pe||document.hidden)return;let a=Je.matches,i=scrollY;if(!a&&i===Ae&&t-ae>15e3&&t-H<30){_();return}let r=a?0:Math.min(.05,Math.max(.001,(t-H)*.001));H=t,U+=r,!a&&r<.05&&(me+=((r>.0235?1:0)-me)*.02,me>.55&&be>.5&&(be*=.8,me=0,oe()));let o=se-i,l=-(s/2-o),g=s-o,M=r?(i-Ae)/r:0,F=M-Ee;if(Ee+=(M-Ee)*Math.min(1,r*14),Ae=i,B&&!a&&o>-40&&o<s+40){if(Math.abs(F)>60)for(let n=0;n<3;n++)fe(Math.sin(U*7+n*2.1)*.42*m,L(F*.03,-24,24)*(n%2?-1:1),m*.1);ct(r)}B&&(g>s*.34?ft():g<s*.2&&mt());let S=-A.y+lt(),W=At((-l-(A.y-s*.5))/(s*.4)),j=G&&(G.mouse||t-G.t<1800)?G:null,f=[0,L(l,S,Math.max(S,-s*.1)),70+60*W];if(!a&&(f[0]+=Math.sin(U*.7)*b*.16,f[1]+=Math.sin(U*1.1)*b*.14,j&&(f[0]+=j.x*m*.018*(1-W),f[1]+=j.y*s*.02*(1-W)),W>0)){let n=j?[j.x*m*.45,L(l+j.y*s*.5,-A.y-A.h-s*.03,S)]:[Math.sin(U*.42)*A.w*.38,S+Math.sin(U*.61)*b*.18];f[0]+=(n[0]-f[0])*W,f[1]+=(n[1]-f[1])*W}{let n=1-f[2]/te;f[0]*=n,f[1]=l+(f[1]-l)*n}if(a)h[0]=f[0],h[1]=f[1],h[2]=f[2],C=R||g>s*.34?1:0;else{let n=R?26:18,he=R?8.4:7,re=r>.02?3:2,qe=r/re;R||(f[0]=0,f[1]=60,f[2]=60);for(let Be=0;Be<re;Be++)for(let N=0;N<3;N++)E[N]+=((f[N]-h[N])*n-E[N]*he)*qe,h[N]+=E[N]*qe;let Ve=h[1]-f[1];Math.abs(Ve)>s*.72&&R&&(h[1]=f[1]+Math.sign(Ve)*s*.72),C+=((R&&(!B||h[1]<b*.2)?1:0)-C)*Math.min(1,r*(R?B?30:2.5:9))}let Z=C*(1+.05*Math.sin(U*2.3)),dt=[2.6*Z,1.612*Z,.624*Z],ht=[...h];if(!a){let n=Math.hypot(E[0],E[1]);C>.5&&n>330&&Math.random()<r*n*.03&&Ie(h[0]+(Math.random()-.5)*b,h[1]+(Math.random()-.2)*b,E[0]*.12,E[1]*.12,1.4+Math.random()**2*5)}let Ce=!1;De.forEach((n,he)=>{if(n.t<n.life){Ce=!0,n.t+=r;let re=1-Math.exp(-r*3.2);n.vx+=(Math.sin(n.t*7+he)*16-n.vx)*re,n.vy+=(46+n.r*15-n.vy)*re,n.x+=n.vx*r,n.y+=n.vy*r,n.y>-n.r*.5&&(n.t=9)}xe.set([n.x,n.y,n.r,n.t<n.life?L(n.t*14)*L((n.life-n.t)*3):0],he*4)});let Ue=o-ve,Ne=L(-Ue-s*.2,0,O),de=L(s-Ue+s*.2,0,O);if(de<=Ne){_();return}e.viewport(0,0,u.width,u.height),e.enable(e.SCISSOR_TEST),e.scissor(0,Math.floor((O-de)*ee),u.width,Math.ceil((de-Ne)*ee)),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);let ne={...ge,view:[m,O],px:m/u.width,eyeY:ve-O/2,eye:l,camZ:te,clock:U,lamp:ht,lampC:dt,lampR:Pe,sky:[.42,.3108,.3108],room:[.055,.014,.026],key:[1.34,1.297,1.26]};B&&(e.bindVertexArray(Y.a),T.use({...ne,tone:Rt,at:[0,s*.16,s*.34,s*.56,s*.8,s*1.05,s*1.3],glow:1,shade:.7}),e.drawArrays(e.TRIANGLE_STRIP,0,4));let _e=A.w/575.3,vt=_e*(1-11*_e/te),Oe=-A.y+s*(q?.26:.36);-de+ve<Oe&&(e.bindVertexArray(Y.a),Q.use({...ne,eye:[0,l],lampR:Fe,lampC:[2.9*Z,2.13*Z,1.334*Z],sky:[.42,.277,.277],name:[A.x+A.w/2,-A.y-A.h/2,vt],tall:11*_e,eyeD:te,dot_:m/u.width,top:Oe,fadeIn:s*.42,talk:ze}),e.drawArrays(e.TRIANGLE_STRIP,0,4)),C>.01&&(e.bindVertexArray(Y.a),J.use({...ne,size:b*(.25+.75*C),alive:C,pull:a?[0,0]:[E[0]/1500,E[1]/1500]}),e.drawArrays(e.TRIANGLE_STRIP,0,4)),e.bindVertexArray($e.a),D.use(ne),e.drawArrays(e.POINTS,0,$),Ce&&(e.bindVertexArray(Le.a),e.bindBuffer(e.ARRAY_BUFFER,Le.b),e.bufferSubData(e.ARRAY_BUFFER,0,xe),x.use(ne),e.drawArrays(e.POINTS,0,ce)),k.classList.contains("live")||k.classList.add("live"),a||_()}let _=()=>{!ke&&pe&&(ke=requestAnimationFrame(pt))};oe(),new ResizeObserver(()=>{oe(),_()}).observe(k),addEventListener("resize",()=>{oe(),_()}),document.fonts?.ready.then(()=>{oe(),_()}),new IntersectionObserver(t=>{pe=t[t.length-1].isIntersecting,H=performance.now(),ae=H,_()},{rootMargin:"20% 0px"}).observe(k),addEventListener("scroll",()=>{ae=performance.now(),_()},{passive:!0}),document.addEventListener("visibilitychange",()=>{H=performance.now(),_()}),Je.addEventListener("change",_);let Re=(t,a)=>{let i=t.touches?t.touches[0]:t;i&&(ae=performance.now(),G={x:i.clientX/innerWidth*2-1,y:1-i.clientY/innerHeight*2,t:ae,mouse:a},_())};addEventListener("pointermove",t=>t.pointerType==="mouse"&&Re(t,!0),{passive:!0}),addEventListener("touchmove",t=>Re(t,!1),{passive:!0}),addEventListener("touchstart",t=>Re(t,!1),{passive:!0}),document.addEventListener("pointerleave",()=>{G=null}),u.addEventListener("webglcontextlost",t=>{t.preventDefault(),k.classList.remove("live"),pe=!1})}})();
