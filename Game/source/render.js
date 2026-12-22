// Shared perspective and fog for skinned meshes, scenery and map markers.
const stageVS=`
attribute vec3 a; attribute vec3 b;
attribute vec3 normal; attribute float joint;
uniform vec3 eye;
uniform vec4 view;
uniform mat4 bones[16];
uniform vec4 expression;
uniform mediump int pass;
uniform mediump int customFace;
uniform mediump int look;
varying float sleeve;varying vec3 rest;varying vec3 col; varying vec3 pos; varying vec3 norm; varying float dist;
void main(){
 vec3 p=a;norm=vec3(0.,1.,0.);
 if(pass>0){
   mat4 m;
   if(joint<16.)m=bones[int(joint)];
   else{
    float code=joint-16.;float w=fract(code);
    m=bones[int(floor(code/16.))]*(1.-w)+bones[int(mod(floor(code),16.))]*w;
   }
   // Expressive motion stays in the unposed head frame, centred on that face's features.
   if(((customFace>=2&&b.r==-2.)||b.r==-4.||b.r==-7.||b.r==-11.)&&p.z>.04&&p.y>1.57){
     float ax=abs(p.x),dy=p.y-expression.z,dm=p.y-expression.w;
     float lid=smoothstep(.006,.019,ax)*(1.-smoothstep(.059,.073,ax))*(1.-smoothstep(.012,.028,abs(dy)));
     // Keep the swept fringe clear of Wren's eyelids.
     if(look==5&&customFace>=2)lid*=(1.-smoothstep(.094,.104,p.z))*(1.-smoothstep(.055,.061,ax));
     if(customFace==3&&look==6)lid*=(1.-smoothstep(.016,.021,dy))*(1.-smoothstep(.053,.060,ax));
     if(customFace==3&&look==15)lid*=(1.-smoothstep(.101,.11,p.z))*(1.-smoothstep(.05,.063,ax));
     float lip=(1.-smoothstep(.016,.034,ax))*(1.-smoothstep(.005,.022,abs(dm)));
     float jaw=(1.-smoothstep(.022,.062,ax))*(1.-smoothstep(-.024,.001,dm));
     p.y-=expression.x*(dy+.003)*lid;
     p.y+=expression.y*(.006*(smoothstep(-.0018,.0018,dm)-.72)*lip-.0027*jaw);
   }
   if(b.r<=-14.){
     float jaw=(1.-smoothstep(1.432,1.489,p.y))*smoothstep(.267,.323,p.z)*(1.-smoothstep(.35,.373,p.z));
     p.y-=.013*jaw*expression.y;
     if(b.r<=-15.&&p.y>1.506){
       p.x+=.0023*sin(expression.z*1.71)*step(15.5,-b.r);
     }
   }
   p=(m*vec4(p,1.)).xyz;
   norm=normalize(mat3(m)*normal);
   if(pass==1)p=vec3(p.x+.48*p.y,.023,p.z-.42*p.y);
   if(pass==2){
     bool fine=(customFace>=2&&b.r==-2.&&a.y>1.55)||b.r==-4.||b.r==-7.||b.r==-11.;
     float outline=fine?.00058:.00215;
     if(customFace==3&&fine)outline=mix(.00058,.0014,smoothstep(.056,.087,abs(a.x))+smoothstep(1.707,1.733,a.y)*(1.-smoothstep(.056,.087,abs(a.x))));
     p+=norm*outline;
   }
 }
 vec3 v=p-eye;
 vec3 q=vec3(v.x*view.x-v.z*view.y,v.y,v.z*view.x+v.x*view.y);
 float d=view.z*q.z-view.w*q.y;
 gl_Position=vec4(1.04625*q.x,1.86*(view.z*q.y+view.w*q.z),1.004*d-.132+(pass==2?.0019:0.),d);
 float boneID=joint<16.?joint:floor((joint-16.)/16.);sleeve=(boneID>=9.&&boneID<=12.)?1.:0.;rest=a;col=b;dist=d;pos=p;
}`
const stageFS=`precision highp float;
varying float sleeve;varying vec3 rest;varying vec3 col;varying vec3 pos;varying vec3 norm;varying float dist;
uniform vec3 fog;uniform vec3 eye;uniform float dungeon;uniform float outside;uniform float hospital;uniform float roomLight;uniform float carTime;uniform float extra;
uniform sampler2D bodyMap;uniform sampler2D faceMap;uniform sampler2D hairMap;
uniform sampler2D detailMap;uniform sampler2D cloth;uniform sampler2D glints;
uniform sampler2D faceShade;uniform sampler2D coatShade;
uniform mediump int look;
uniform mediump int customFace;
uniform vec4 expression;
vec3 surface(){
 float m=-col.r;
 vec2 uv=clamp(col.gb,.001,.999);
 if(customFace>=2&&abs(m-2.)<.01)return texture2D(bodyMap,customFace==3?col.gb:uv).rgb;

 if(look==14){
   if(m<3.)return texture2D(bodyMap,uv).rgb*(abs(rest.x)>.93?vec3(1.06,1.025,.98):vec3(.93,1.01,1.16));
   if(m<7.)return texture2D(hairMap,uv).rgb;
   vec3 skincol=texture2D(faceMap,uv).rgb;
   if(m>15.5)skincol*=.24;
   return skincol;
 }
 bool female=look>=5&&look<10;bool kit=look==3||look==4;
 if(m<.5)return col;
 if(m<3.5||m>7.5&&m<10.5||m>11.5){
  vec3 c=texture2D(bodyMap,uv).rgb;
  float lum=dot(c,vec3(.31,.6,.09));
  if(female){
    if(look==5&&rest.y<.11)return mix(vec3(.093,.066,.176),vec3(1.,.42,.078),step(.68,lum));
    return c;
  }
  if(m>9.5)return look==11?c*vec3(.63,.46,.4):look==13?c*vec3(.82,.76,.73):look<3?c*vec3(.909,.832,.749):c;
  if(m>7.5&&m<8.5)return mix(vec3(.085,.063,.14),vec3(.315,.274,.43),min(1.,lum*(kit?.94:.44)));
  if(rest.y<.44)return c*vec3(1.12,1.05,1.21)+.021;
  if(look==2)return mix(vec3(.045,.12,.2),vec3(.123,.66,.693),min(1.,lum*2.98+.17));
  if(kit){
    if(look==3&&sleeve>.42&&min(abs(rest.y-1.293),abs(rest.y-1.354))<.019)return vec3(.99,.398,.068);
    if(m>8.5)return look==3?vec3(.969,.978,1.)*(.32+.78*lum):c*vec3(.4,.17,.39);
    if(c.r>c.g*1.56)return vec3(.97,.59,.18);
    return mix(vec3(.071,.036,.146),look==3?vec3(.67,.268,.76):vec3(.41,.219,.47),min(1.,lum*2.21+.14));
  }
  float wear=texture2D(coatShade,uv).r;
  bool back=rest.z<.0;
  float bx=clamp(.5+(back?1.:-1.)*rest.x*2.45,.02,.98);
  float by=clamp((1.541-rest.y)/.553,.015,.98);
  vec3 lapel=texture2D(cloth,(vec2(bx,by)+vec2(back?1.:0.,look==1?1.:0.))*.5).rgb;
  vec3 base=vec3(.07,.048,.113)+vec3(.58,.55,1.)*(lum+.02);
  if(m>8.5)base=look==1?vec3(.26,.134,.13):c;
  float blend=(1.-smoothstep(.142,.187,abs(rest.x)))*(1.-smoothstep(.16,.48,sleeve))*smoothstep(.95,1.022,rest.y)*(1.-smoothstep(1.486,1.53,rest.y));
  return mix(base,lapel,blend)*(1.-.28*wear);
 }
 if(m<4.5||m>10.5){
   vec4 f=texture2D(faceMap,uv);
   if(f.a<.36)discard;
   if(customFace>0&&look<5){
     if(kit&&uv.y>.946&&uv.x>.535&&f.b>f.r)return f.rgb*vec3(.63,.31,.18);
     if(f.r>.49&&f.r<.989)return f.rgb*(kit?vec3(1.,.94,.885):vec3(.936,.769,.633));
     return f.rgb;
   }
   if(female||look==10){
     if(look==9&&f.r>f.b&&f.r>.39)return f.rgb*vec3(.875,.737,.66);
     if(look==10)return f.rgb*vec3(1.24,1.15,1.15);
     if(look==7)return f.rgb*vec3(1.01,.97,1.089);
     return f.rgb;
   }
   if(m>10.5){
     if(kit)return f.rgb*vec3(1.16,2.15,1.5);
     if(look==12)return f.rgb*vec3(1.1,1.58,2.31);
     return f.rgb;
   }
   vec3 flesh=f.rgb*(1.-.19*texture2D(faceShade,uv).r);
   if(look==11&&f.r>f.b*1.092)flesh*=vec3(.64,.464,.408);
   if(look==13&&f.r>.42&&f.r>f.b)flesh*=vec3(.82,.76,.73);
   if(look==12&&rest.y>1.647&&rest.y<1.697&&f.r>.6)
       flesh*=1.-.23*smoothstep(.045,.06,abs(rest.x))*smoothstep(.99,1.,cos(rest.y*841.));
   return flesh;
 }
 if(m>6.5&&customFace>0){
   vec4 iris=texture2D(hairMap,uv);
   if(iris.a<.36)discard;
   if(look<3&&iris.r<.92){
     vec3 brown=mix(vec3(.017,.009,.005),vec3(.55,.257,.092),iris.b);
     return brown+vec3(.33,.185,.06)*smoothstep(.59,.876,iris.b);
   }
   if(kit&&iris.r<.9)return iris.rgb*vec3(.84,1.015,.756);
   if(look==8&&iris.r<.9)return mix(vec3(.094,.046,.067),vec3(1.,.67,.155),max(iris.r,iris.b));
   if(look==10&&iris.r<.55)return iris.rgb*vec3(1.45,1.15,.86);
   if(look==6&&iris.r<.65)return iris.rgb*vec3(.8,.984,1.41);
   return iris.rgb;
 }
 vec4 d=texture2D(detailMap,uv);
 if(d.a<.34)discard;
 if(m>6.5){
   float value=dot(d.rgb,vec3(.63,.34,.03));
   vec3 hue=look==8?vec3(1.9,1.3,.08):look==9?vec3(.83,1.31,1.42):vec3(1.55,.825,.257);
   float glint=1.-smoothstep(.052,.088,length(uv-vec2(.34,.31)));
   return mix(value*hue,vec3(1.,.998,.913),glint);
 }
 if(look==11)return d.rgb*vec3(.64,.464,.408);
 if(look==13)return d.rgb*vec3(.82,.76,.73);
 if(look==0||look==2)return d.rgb*vec3(.915,.852,.77);
 return look==1||look==4?d.rgb*.29:d.rgb;
}
uniform mediump int pass;
float noise(vec2 p){
 vec2 i=floor(p);vec2 u=fract(p);u=u*u*(3.-2.*u);
 vec4 k=vec4(0.,1.,117.,118.)+dot(i,vec2(1.,117.));
 vec4 h=fract(sin(k)*42105.);
 return mix(mix(h.x,h.y,u.x),mix(h.z,h.w,u.x),u.y);
}
void main(){
 if(pass<0){gl_FragColor=vec4(texture2D(bodyMap,col.gb).rgb,1.);return;}
 float f=outside>.1?smoothstep(8.,43.,dist):smoothstep(6.,34.,dist);
 vec3 c=col;
 float edge=abs(pos.x);float y=pos.y;
 if(pass>0&&pass<3&&customFace==3){
   // An opaque scan needs no material sampling in the two silhouette passes.
   c=pass==2?vec3(.045,.026,.083):mix(vec3(.092,.052,.15),vec3(.34,.265,.35),outside);
 }else if(pass>0){
   vec3 N=normalize(norm);vec3 V=normalize(eye-pos);
   float rim=1.-max(dot(N,V),0.);
   float l=dot(N,normalize(vec3(-.64,.75,-.33)));
   vec3 albedo=surface();
   c=albedo;
   float shadow=1.-smoothstep(-.23,-.19,l);
   vec3 tint=mix(vec3(.66,.62,.83),vec3(.68,.74,.95),dungeon);
   bool face=abs(col.r+4.)<.02||(customFace>=2&&abs(col.r+2.)<.02&&rest.y>1.55&&rest.z>.035&&abs(rest.x)<.092);
   float skin=(face||col.r< -9.5||abs(col.r+7.)<.05)?1.:0.;
   c*=mix(vec3(1.04,1.01,1.02),tint,shadow*(1.-skin*.75));
   c+=smoothstep(.78,.82,l)*vec3(.039,.024,.025);
   c+=mix(vec3(.95,.62,.33),vec3(.95,.41,.16),dungeon)*smoothstep(.64,.84,rim)*smoothstep(.08,.86,-N.x+N.y)*.6;
   c+=vec3(.26,.25,.6)*smoothstep(.71,.87,rim)*max(N.x,0.)*.59;
   if(skin>.5)c=mix(c,albedo,.79);
   if(customFace==3&&abs(col.r+2.)<.01){
     // Full scans have a continuous colour atlas. Slots 1 and 2 hold the tangent
     // normals and packed metallic/roughness map instead of a separate face.
     vec3 detail=texture2D(faceMap,col.gb).rgb*2.-1.;
     float rough=texture2D(hairMap,col.gb).g;
#ifdef CAST_TANGENTS
     vec3 px=dFdx(pos),py=dFdy(pos);
     vec2 ux=dFdx(col.gb),uy=dFdy(col.gb);
     vec3 tx=cross(py,N),ty=cross(N,px);
     vec3 T=tx*ux.x+ty*uy.x,B=tx*ux.y+ty*uy.y;
     float scale=inversesqrt(max(max(dot(T,T),dot(B,B)),1.e-24));
     N=normalize(N*max(detail.z,.3)+(T*detail.x+B*detail.y)*scale);
#endif
     float light=dot(N,normalize(vec3(-.48,.78,-.35)));
     float spec=max(0.,dot(N,normalize(V+vec3(-.39,.79,-.15))));
     float sheen=smoothstep(.84+.12*rough,.98+.018*rough,spec)*(1.-rough);
     float band=smoothstep(-.115,-.036,light);
     float edgeLight=smoothstep(.62,.88,rim)*max(0.,N.y-N.x*.55);
     bool bob=look==5&&rest.y>1.584&&albedo.b>albedo.r+.018&&albedo.b>albedo.g+.06;
     bool skinTone=albedo.r>.57&&albedo.b>.38&&albedo.g>.42&&albedo.r>albedo.b;
     if(look!=5){
       // Give skin a soft terminator. Keep the stronger ink and the band
       // of reflected light in the hair, jacket folds and coat stitching.
       float value=dot(albedo,vec3(.28,.57,.15));
       bool pale=look==6||look==15;
       // The parting and bangs cross the forehead at different heights.
       // Separate the warm skin pigment from the cool silver or ivory strands.
       float warmth=albedo.r-albedo.g;
       bool skinPigment=warmth>(look==6?.024:.069)&&albedo.g>albedo.b;
       bool hair=pale?value>.49&&((rest.y>1.553&&!skinPigment)||
         (rest.y>1.086&&rest.z<-.066&&sleeve<.3)):
         rest.y>1.61&&value<.39&&(rest.z<.06||abs(rest.x)>.064||rest.y>1.706);
       bool hand=sleeve>.7&&rest.y<(look==6?1.29:look==3?1.035:.954);
       if(!hair&&(face||hand||rest.y>1.48&&skinTone&&skinPigment)){
         float shade=smoothstep(-.64,-.12,light);
         c=albedo*mix(vec3(.884,.814,.86),vec3(1.025,1.,.994),shade);
         if(pale){
           c*=mix(vec3(.99,.976,.984),vec3(.955,.894,.895),smoothstep(.5,.86,rim));
           c+=vec3(.019,.013,.012)*sheen;
         }else{
           c+=vec3(.081,.062,.06)*sheen;
           c*=1.-.118*smoothstep(.64,.84,rim);
         }
       }else{
         float shine=hair?1.:.42;
         float white=smoothstep(.63,.93,value);
         c=albedo*mix(vec3(.765,.708,.856),vec3(1.125,1.094,1.118)-.119*white,band);
         c+=vec3(.238,.183,.245)*sheen*shine+vec3(.29,.211,.15)*edgeLight*(1.-.56*white);
         c+=vec3(.039,.036,.058)*(1.-white)*smoothstep(.72,.87,light);
         if(pale&&hair)c=min(c,vec3(.987,.979,1.));
         c=mix(c,vec3(.036,.015,.073),smoothstep(.79,.945,rim)*(.69-.26*white));
       }
     }else if(bob){
       // Retain the painted violet values. A narrow reflection moves across
       // the sculpted locks and breaks up along the source's painted streaks.
       float peak=dot(albedo,vec3(.24,.24,.52));
       float glint=smoothstep(.47,.61,peak)*smoothstep(1.69,1.739,rest.y);
       c=albedo*mix(vec3(.7,.65,.85),vec3(1.07,1.06,1.09),band);
       c+=vec3(.35,.28,.4)*(sheen+glint*.76)+vec3(.49,.34,.39)*edgeLight;
       c=mix(c,vec3(.064,.026,.107),.73*smoothstep(.8,.95,rim));
     }else if(face||skinTone){
       float soft=smoothstep(-.56,-.16,light);
       c=albedo*mix(vec3(.924,.858,.875),vec3(1.015,1.,1.),soft);
       c+=vec3(.094,.072,.081)*sheen;
       c=mix(c,c*vec3(.82,.68,.73),smoothstep(.63,.77,rim)*.57);
     }else{
       c=albedo*mix(vec3(.795,.745,.908),vec3(1.14,1.1,1.14),band);
       c+=vec3(.127,.111,.139)*sheen+vec3(.37,.245,.141)*edgeLight;
       c+=vec3(.041,.038,.052)*smoothstep(.76,.84,light);
       c=mix(c,vec3(.029,.014,.058),smoothstep(.79,.93,rim)*.64);
     }
   }
   if(expression.y>.02&&face&&rest.z>.056&&abs(rest.x)<.026){
     float lipY=rest.y-expression.w;
     float radius=length(vec2(rest.x/(.011+.004*expression.y),lipY/(.00042+.0035*expression.y)));
     vec3 inside=mix(vec3(.55,.195,.227),vec3(.212,.073,.119),smoothstep(-.003,.0,lipY));
     c=mix(c,inside,(1.-smoothstep(.62,1.11,radius))*smoothstep(.0,.28,expression.y));
   }
   if(extra>.01&&skin<.5){
     float v=dot(c,vec3(.32,.51,.17));
     vec3 hue=.54+.35*cos(vec3(.1,2.1,4.2)+extra*2.91);
     vec3 clothColour=hue*(.125+v*1.08)+vec3(.031,.02,.062);
     vec3 hairColour=mix(vec3(.052,.036,.092),vec3(.41,.26,.18),fract(extra*.718))*(.44+v*1.38);
     c=mix(c,mix(clothColour,hairColour,step(1.575,rest.y)),.85);
   }
   if(look==14&&col.r< -13.5){
     c*=vec3(1.025,.976,.971);
     c+=vec3(.015,.026,.071)*smoothstep(.31,.84,rim);
   }
   if(roomLight>2.5){
     // Reflected blue on clothing. Leave skin and the lamp's gold edge warm.
     c+=vec3(.019,.131,.4)*smoothstep(.47,.93,rim)*(.6+.4*N.y);
     c*=mix(vec3(.91,.97,1.086),vec3(1.),skin);
   }else if(roomLight>1.5){
     c*=vec3(1.035,.92,.92);
     c+=vec3(.65,.35,.16)*smoothstep(.33,.92,N.z)*smoothstep(.2,.77,rim);
   }
   if(pass==2)c=vec3(.045,.026,.083);
   if(pass==1)c=mix(vec3(.092,.052,.15),vec3(.34,.265,.35),outside);
 }else{
   if(outside>.1){
     vec2 q=pos.xz+vec2(-y*.54,y*.63);
     float shade=noise(q*.76)+.44*noise(q*3.5)+.33*noise(q*8.1);
     float trees=smoothstep(.76,.84,shade+min(edge*.09,.28)-.26);
     c*=mix(vec3(1.04,1.,.96),vec3(.6,.64,.8),trees*.83*(1.-smoothstep(2.3,4.,y)));
     if(y<.015){
       c+=vec3(.07,.032,.016)*noise(q*23.);
       float z=mod(pos.z-1.75+2.5,5.)-2.5;
       if(abs(edge-3.61+z*1.15)<.055&&z>0.&&z<1.72)c*=.59;
     }
     if(edge>8.2&&y>.06&&col.r>col.b*1.15&&col.r<.89){
       vec2 brick=vec2(pos.z*3.6,y*7.);
       brick.x+=.5*mod(floor(brick.y),2.);
       c*=.89+noise(floor(brick))*.15;
       if(fract(brick.x)<.037||fract(brick.y)<.059)c+=.071;
     }
   }else if(roomLight>2.5){
     vec2 q=pos.xz-vec2(0.,14.);
     float r=length(q),theta=atan(q.y,q.x+.0001);
     // Centre the surface highlights on the luminous panes and the table lamp.
     float aqua=step(col.r+.02,col.b);
     float pane=smoothstep(.68,.87,col.b)*step(7.2,r)*smoothstep(3.1,3.67,y);
     float gloss=pow(max(0.,cos(theta*16.)),12.);
     c*=mix(vec3(1.08,1.004,.97),vec3(.88,.965,1.03),aqua);
     if(y<.036){
       // Blue pile in the aisle, radial sheen in the centre and reflections below the lamps.
       float tuft=noise(pos.xz*126.);
       float streak=noise(pos.xz*vec2(43.,9.));
       c*=.88+.158*tuft;
       float ring=exp(-.5*(r-3.8)*(r-3.8));
       c+=vec3(.043,.19,.36)*gloss*ring*(.57+.42*streak);
       float light=exp(-pow(abs(edge-2.25),2.)*2.77)*pow(max(0.,cos((pos.z-.14)*1.90978)),2.);
       c+=vec3(.306,.124,.021)*light*(1.-smoothstep(5.55,7.85,pos.z))*(.38+.61*streak);
       c+=vec3(.025,.092,.21)*exp(-r*r*.23);
     }else{
       c+=vec3(.055,.179,.39)*pane*smoothstep(3.4,6.1,y);
       c+=vec3(.019,.09,.238)*aqua*smoothstep(2.,7.,y)*(.47+.53*gloss);
       c+=vec3(.018,.051,.128)*aqua*pow(max(0.,cos(pos.z*1.91)),2.)*(1.-smoothstep(5.5,7.5,pos.z));
       c*=.97+.052*noise(vec2(pos.x+pos.z,y)*68.);
       // Amber pools stay close to the oil lamps and clock.
       vec3 wick=pos-vec3(-.674,1.292,17.73);
       float glow=.14*exp(-dot(wick,wick)*4.)+.12*gloss*exp(-5.*((r-4.11)*(r-4.11)+(y-2.4)*(y-2.4)));
       c+=vec3(1.,.49,.16)*glow;
       // Velvet catches a narrow stripe in each fold. Deepen the lower folds.
       if(abs(q.y-3.73)<.6&&edge<1.032&&y<.97){
         float fold=cos(q.x*40.39+.04*sin(y*12.));
         c*=.87+.19*fold;
         c+=vec3(.026,.071,.17)*smoothstep(.65,.99,fold)*smoothstep(.15,1.,y);
       }
       vec2 dial=vec2(pos.x,y-4.25);
       if(pos.z>7.12+14.&&dot(dial,dial)<1.80&&col.r>col.b){
         c*=.906+.091*exp(-dot(dial,dial)*1.5);
         c+=vec3(.16,.09,.031)*max(0.,1.-length(dial+vec2(.38,-.53)));
       }
     }
   }else if(roomLight>1.5){
     vec3 bulb=vec3(min(abs(pos.x+1.54),abs(pos.x-3.98)),y-1.65,pos.z-6.59);
     vec3 wall=vec3(edge-6.54,y-2.8,min(abs(abs(pos.z)-3.68),abs(pos.z-7.36)));
     float glow=.72/(.41+dot(bulb,bulb)*1.68)+.56/(.5+dot(wall,wall)*1.52);
     c*=vec3(.88,.85,.98);
     c+=vec3(1.,.46,.085)*glow;
     vec3 spill=(pos-vec3(-1.9,2.6,9.5))*vec3(.19,.25,.25);
     c+=vec3(.19,.099,.08)*exp(-dot(spill,spill));
     c+=vec3(.05,.033,.09)*smoothstep(3.,6.,y);
   }else if(roomLight>.5){
     vec2 q=pos.xz+vec2(.3*y,-.3*y);
     if(carTime<-.5){
       // On approach, let the same dawn wash through the cabin windows.
       float pane=1.-smoothstep(.003,.006,abs(edge-2.807));
       float sky=smoothstep(1.24,1.94,y);
       vec3 light=mix(vec3(1.,.754,.56),vec3(.26,.656,1.),sky);
       float cloud=noise(vec2(pos.z*4.,y*27.))+.42*noise(vec2(pos.z*11.,y*57.));
       light=mix(light,vec3(1.,.992,.92),smoothstep(.38,.72,cloud)*(.98-sky));
       c=mix(c,light,pane);
       c+=vec3(.155,.101,.042)*exp(-.73*abs(y-1.61))*(.42+edge*.23);
     }
     if(carTime>0.){
       float slide=fract((pos.z+carTime*8.4)*.074);
       float lamp=smoothstep(.66,.73,slide)*(1.-smoothstep(.81,.9,slide));
       c*=vec3(.86,.81,1.);
       if(y>1.09&&y<1.962&&edge>1.905&&col.r<.29)c+=vec3(.19,.139,.082)*lamp;
       if(y<.2)c+=vec3(.15,.116,.067)*lamp*max(0.,1.-edge*.67);
     }
     c*=vec3(1.03,.99,1.)*(.96+.08*noise(q*28.));
     float shade=smoothstep(.14,.24,fract((q.y+q.x*.43)/4.1));
     if(y<.15)c+=vec3(.09,.06,.052)*(1.-shade)*exp(-abs(q.x)*.6);
   }else if(hospital>.5){
     float glow=pow(max(0.,cos((pos.z+1.)*2.094)),4.);
     c*=vec3(.78,.95,1.)*(.89+.11*sin(y*1.53));
     c+=vec3(.11,.20,.25)*(glow+.1)*exp(-edge*edge*.5)*(1.-smoothstep(.0,.03,y));
   }else{
     float z=mod(pos.z+1.,5.)-2.5;
     vec3 v=vec3(edge-3.65,y-2.7,z);
     float glow=.77/(.36+dot(v,v)*.54);
     c+=vec3(.83,.31,.044)*glow;
     if(y<.052){
       c+=vec3(.42,.16,.041)*pow(max(0.,1.-abs(edge-2.76)),2.)*(1.-abs(z)/3.)*(.64+noise(pos.xz*vec2(11.,33.))*.56);
       if(dungeon>.5){
        float carpet=1.-step(.927,edge);
        float l=abs(fract(pos.z*.77+.5)-.5);
        float band=step(abs(edge+l*.82-.788),.015)+step(abs(edge-.855),.021);
        vec3 rug=mix(vec3(.39,.05,.106),vec3(.65,.117,.125),noise(pos.xz*64.));
        c=mix(c,rug+band*vec3(.49,.32,.141),carpet*.78);
        if(edge>1.1)c*=.83+.3*mod(floor(pos.x*1.6)+floor(pos.z*1.6),2.);
       }
     }
     if(y>.1&&edge>4.35)c*=.89+noise(vec2(y,pos.z)*17.)*.21;
   }
 }
 if(dungeon>.5){
   float shroud=exp(-max(y,.0)*2.6)*smoothstep(3.,12.,dist);
   c=mix(c,vec3(.57,.36,.85),.35*shroud);
   c+=vec3(.07,.085,.27)*smoothstep(3.,9.,y);
 }
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
 gl_FragColor=vec4(mix(c,fog,f*(outside>.1?.68:roomLight>0.?.38:.85))+grain*.014,1.);
}`
// Reuse decoded images across scene changes. Each context owns only its uploaded textures.
const castImages=new Map()
function castImage(name){
 if(!castImages.has(name)){
   const image=new Image()
   image.src=art[name]
   castImages.set(name,image)
 }
 return castImages.get(name)
}
// Preserve triangle order and every UV seam on WebGL 1 devices that only
// accept 16-bit indices. Vertices on a batch boundary are copied verbatim.
function uploadCastMesh(mesh,wide,upload){
 const {vertices,indices}=mesh
 if(wide||indices.BYTES_PER_ELEMENT===2)return [upload(vertices,indices)]
 const parts=[],ids=new Int32Array(vertices.length/10).fill(-1)
 const batch=new Float32Array(65535*10),faces=new Uint16Array(65535*6)
 let count=0,n=0
 function flush(){
   parts.push(upload(batch.subarray(0,count*10),faces.subarray(0,n)))
   ids.fill(-1);count=n=0
 }
 for(let i=0;i<indices.length;i+=3){
   if(count>65532||n===faces.length)flush()
   for(let j=i;j<i+3;j++){
     const id=indices[j]
     if(ids[id]<0){
       ids[id]=count
       for(let k=0;k<10;k++)batch[10*count+k]=vertices[10*id+k]
       count++
     }
     faces[n++]=ids[id]
   }
 }
 if(n)flush()
 return parts
}
function castRenderer(gl,program){
 const wide=gl.getExtension('OES_element_index_uint')
 function upload(vertices,indices){
   const m={v:gl.createBuffer(),i:gl.createBuffer(),n:indices.length,
     type:indices.BYTES_PER_ELEMENT===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}
   gl.bindBuffer(gl.ARRAY_BUFFER,m.v);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
   return m
 }
 const buffers=new Map(),textures=[],attr=k=>gl.getAttribLocation(program,k),uniform=k=>gl.getUniformLocation(program,k)
 const slots=[attr('a'),attr('normal'),attr('b'),attr('joint')],pass=uniform('pass'),joints=uniform('bones[0]')
 let gone=false
 const textureNames=['c0001_t01_body02B','c0001_t01_face01','c0001_t01_hair01','c0001_t01_hand01','coat','c0001_t01_hair_S','c0001_t01_face01_shadow','c0001_t01_body01_shadow','PC079_01_body_bc','PC079_01_face_bc','PC079_01_hair_bc','PC079_01_eye_bc']
 const igorSlot=textureNames.length
 textureNames.push('igorBody','igorFace','igorHair')
 const atlasSlots=new Map()
 for(const {atlas,normalMap,roughnessMap} of Object.values(fittedCast)){
   for(const id of [atlas,normalMap,roughnessMap])if(id){
     atlasSlots.set(id,textureNames.length)
     textureNames.push(id)
   }
 }
 const faceSlots=new Map()
 for(const id of new Set(Object.values(headKeys))){
   if(art[id+'Model']&&art[id+'Face']&&art[id+'Eye']){
     faceSlots.set(id,textureNames.length)
     textureNames.push(id+'Face',id+'Eye')
   }
 }
 const extra=uniform('extra'),outfit=uniform('look'),customFace=uniform('customFace'),expression=uniform('expression')
 const lipCentres=[1.617,1.617,1.617,1.6194,1.6194,1.6061,1.6046,1.6066,1.607,1.6061,1.61,1.6159,1.6159,1.6159]
 for(const [i,u] of ['bodyMap','faceMap','hairMap','detailMap','cloth','glints','faceShade','coatShade'].entries())gl.uniform1i(uniform(u),i)
 // Defer the full 2K sets until their actor first appears. Decoded
 // images stay shared across rooms, the title and the Cast viewer.
 for(const name of textureNames)if(!atlasSlots.has(name))castImage(name)
 function textureAt(id){
   if(textures[id])return textures[id]
   const tex=textures[id]=gl.createTexture()
   const bind=()=>gl.bindTexture(gl.TEXTURE_2D,tex)
   bind()
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(textureNames[id].endsWith('Normal')?[128,128,255,255]:
     textureNames[id].endsWith('Roughness')?[255,168,0,255]:id?[42,36,64,255]:[234,179,142,255]))
   for(let q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
   const im=castImage(textureNames[id])
   const upload=()=>{
     if(gone)return
     bind();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)
     if(atlasSlots.has(textureNames[id])){
       gl.generateMipmap(gl.TEXTURE_2D)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
     }
   }
   if(im.complete&&im.naturalWidth)upload()
   else im.addEventListener('load',upload,{once:true})
   return tex
 }
 function uploaded(mesh){
   if(!buffers.has(mesh))buffers.set(mesh,uploadCastMesh(mesh,wide,upload))
   return buffers.get(mesh)
 }
 function draw(key,pose,shadow=true,direction={}){
  const mesh=castMesh(key),prop=direction?.coffee&&castMesh(key,true).prop
  const {outfit:look,girl,head}=mesh,faceSlot=faceSlots.get(head)
  gl.uniform1f(extra,direction.extra||0);gl.uniform1i(outfit,look);gl.uniform1i(customFace,mesh.normalMap?3:mesh.atlas?2:faceSlot?1:0)
  const now=performance.now()*.001+look*.753
  const blink=direction.blink??Math.max(0,1-Math.abs(now%(3.4+look*.063)-.09)/.09)
  const talk=typeof direction==='number'?direction:(direction?.talk||0)
  const speech=talk*(.45+.32*Math.sin(now*27)+.23*Math.sin(now*11))
  const mouthY=mesh.lipY||lipCentres[look]||1.617
  gl.uniform4f(expression,.92*blink,speech,mesh.eyeY??(look===14?now:girl||look===10?1.667:1.681),mouthY)
  for(let i=0;i<8;i++){
   gl.activeTexture(gl.TEXTURE0+i)
   const map=i===0?mesh.atlas:i===1?mesh.normalMap:i===2?mesh.roughnessMap:null
   const slot=map?atlasSlots.get(map):look===14&&i<3?igorSlot+i:faceSlot&&(i===1||i===2)?faceSlot+i-1:girl&&i<4?i+8:i
   gl.bindTexture(gl.TEXTURE_2D,textureAt(slot))
  }
  const batches=prop?[...uploaded(mesh),...uploaded(prop)]:uploaded(mesh)
  gl.uniformMatrix4fv(joints,false,pose)
  for(const slot of slots)gl.enableVertexAttribArray(slot)
  let current
  for(let i=direction.extra?3:shadow?1:2;i<=3;i++){
    gl.uniform1i(pass,i)
    for(const m of batches){
      if(current!==m){
        gl.bindBuffer(gl.ARRAY_BUFFER,m.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i)
        for(let j=0;j<4;j++)gl.vertexAttribPointer(slots[j],j===3?1:3,gl.FLOAT,false,40,j*12)
        current=m
      }
      gl.drawElements(gl.TRIANGLES,m.n,m.type,0)
    }
  }
  gl.disableVertexAttribArray(slots[1]);gl.disableVertexAttribArray(slots[3]);gl.uniform1i(pass,0)
 }
 return {draw,dispose(){gone=true;for(const batches of buffers.values())for(const m of batches){gl.deleteBuffer(m.v);gl.deleteBuffer(m.i)}textures.forEach(t=>gl.deleteTexture(t))}}
}

