import {
  ACESFilmicToneMapping, AmbientLight, BoxGeometry, CanvasTexture, CapsuleGeometry, Color, ConeGeometry,
  CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshStandardMaterial,
  OrthographicCamera, PlaneGeometry, Scene, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const container = document.querySelector('[data-developer-room]');
const canvas = container?.querySelector('canvas');
if (canvas) init(canvas, container);

function init(canvas, container) {
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias:true, powerPreference:'low-power' }); }
  catch { return; }
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true;
  const scene = new Scene();
  const world = new Group();
  scene.add(world);
  const camera = new OrthographicCamera(-3,3,2.7,-2.7,.1,45);
  const aim = new Vector3(0,1.25,-.2);
  const materials = {};
  const mat = (hex, roughness=.72) => materials[hex] ??= new MeshStandardMaterial({color:hex,roughness});
  const put = (geo, material, x, y, z, parent=world) => {
    const m = new Mesh(geo, typeof material==='number' ? mat(material) : material);
    m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
  };
  const box = (w,h,d,x,y,z,color,rad=.08,parent=world) =>
    put(new RoundedBoxGeometry(w,h,d,3,Math.min(rad,w/2,h/2,d/2)),color,x,y,z,parent);
  const egg = (x,y,z,a,b,c,color,parent=world) => {
    const m=put(new SphereGeometry(1,24,16),color,x,y,z,parent);m.scale.set(a,b,c);return m;
  };
  const cyl = (rt,rb,h,x,y,z,color,parent=world) => put(new CylinderGeometry(rt,rb,h,28),color,x,y,z,parent);
  const limb = (start,end,r,color,parent=world) => {
    const a=new Vector3(...start), b=new Vector3(...end), axis=b.clone().sub(a);
    const mid=a.clone().add(b).multiplyScalar(.5);
    const mesh=put(new CapsuleGeometry(r,Math.max(.01,axis.length()-2*r),6,16),color,mid.x,mid.y,mid.z,parent);
    mesh.quaternion.setFromUnitVectors(new Vector3(0,1,0),axis.normalize());return mesh;
  };
  const white=0xf4ead6, wood=0xb47a53, graphite=0x253b50, navy=0x234a76, gold=0xf1ae59, blue=0x7dbdf2, skin=0xf2b083, hair=0x513722;
  const floor=put(new PlaneGeometry(90,90), mat(0xe2d3bd),0,-.045,0);
  floor.rotation.x=-Math.PI/2; floor.castShadow=false;
  box(5.15,.065,4.23,0,.007,.42,0xc18348,.25);
  box(4.91,.031,4.00,0,.049,.42,0xf2c67d,.22);
  box(4.08,.17,1.64,0,1.58,-.44,white,.085);
  for(const x of [-1.82,1.82])for(const z of [-1.05,.18])cyl(.093,.078,1.46,x,.83,z,wood);
  let codeDisplay;
  function screenTexture(main){
    if(main){
      const c=document.createElement('canvas');c.width=640;c.height=400;
      const g=c.getContext('2d'),texture=new CanvasTexture(c);
      texture.colorSpace=SRGBColorSpace;
      const lines=[
        ['#9fb3ca','import pandas as pd'],
        ['#d1b1ff','from sklearn.pipeline import Pipeline'],
        ['#90a6bd',''],
        ['#62c9eb','datos = pd.read_csv("datos.csv")'],
        ['#8ce0ae','datos = datos.drop_duplicates()'],
        ['#f6bd74','X = datos[["precio", "consumo"]]'],
        ['#74bdfa','modelo.fit(X, datos["demanda"])'],
        ['#b99cff','prediccion = modelo.predict(X)'],
        ['#8ce0ae','print(prediccion[:5])']
      ];
      function draw(pos,typing){
        g.fillStyle='#142133';g.fillRect(0,0,640,400);
        g.fillStyle='#22384e';g.fillRect(0,0,640,40);
        g.fillStyle='#7cb5de';g.font='bold 18px monospace';g.fillText('modelo.py',75,26);
        ['#e18681','#e8ba68','#72c8a8'].forEach((v,i)=>{g.fillStyle=v;g.beginPath();g.arc(16+16*i,20,4,0,6.29);g.fill()});
        g.fillStyle='#25364a';g.fillRect(0,40,43,330);
        g.font='19px monospace';
        const active=typing ? Math.min(lines.length-1,4+Math.floor(pos/34)) : -1;
        for(let i=0;i<lines.length;i++){
          const yy=72+i*31;
          g.fillStyle='#7c94ae';g.fillText(String(i+1),15,yy);
          if(i===active){g.fillStyle='#294763';g.fillRect(44,yy-21,596,29);}
          if(typing&&i>active)continue;
          const str=typing&&i===active?lines[i][1].slice(0,(pos%34)+1):lines[i][1];
          g.fillStyle=lines[i][0];g.fillText(str,59,yy);
          if(i===active){g.fillStyle='#ffc87a';g.fillRect(63+g.measureText(str).width,yy-16,4,21);}
        }
        g.fillStyle='#284f75';g.fillRect(0,368,640,32);
        g.fillStyle='#e7f5ff';g.font='bold 16px monospace';
        g.fillText(typing?'ESCRIBIENDO  ·  LÍNEA '+(active+1):(pos>0?'LISTO  ·  PYTHON':'LISTO PARA PROGRAMAR'),20,390);
        texture.needsUpdate=true;
      }
      draw(0,false);codeDisplay={draw};return texture;
    }
    const c=document.createElement('canvas');c.width=440;c.height=270;const g=c.getContext('2d');
    g.fillStyle='#142133';g.fillRect(0,0,440,270);g.fillStyle='#1f344b';g.fillRect(0,0,440,31);
    ['#e18681','#e8ba68','#72c8a8'].forEach((v,i)=>{g.fillStyle=v;g.beginPath();g.arc(16+14*i,15,4,0,6.29);g.fill();});
    g.fillStyle='#7cb5de';g.font='bold 13px monospace';g.fillText(main?'modelo.py':'ANÁLISIS / RESULTADOS',77,20);
    const colors=['#64c9db','#ba9df0','#f1bf78','#86dea6','#8aa3ba'];
    if(main){
      g.fillStyle='#223448';g.fillRect(0,31,40,240);
      for(let i=0;i<15;i++){const y=49+i*14;g.fillStyle='#6785a1';g.font='10px monospace';g.fillText(String(i+1).padStart(2,'0'),11,y+4);
        let x=57+(i%4)*14;for(let j=0;j<2+(i%3);j++){const w=24+((i*37+j*23)%70);g.fillStyle=colors[(i+j)%5];g.fillRect(x,y,w,4);x+=w+8;}}
    }else{
      for(let i=0;i<4;i++){g.fillStyle='#29445e';g.fillRect(48,70+i*40,340,1);}
      [70,92,119,102,145,166,147,183].forEach((v,i)=>{g.fillStyle=colors[i%colors.length];g.fillRect(64+i*40,226-v,21,v);});
      g.fillStyle='#92c3e9';g.font='bold 12px monospace';g.fillText('PRONÓSTICO',55,53);
    }
    const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t;
  }
  function monitor(x,turn,main){
    const go=new Group();world.add(go);go.position.set(x,1.67,-.82);go.rotation.y=turn;
    box(.48,.07,.35,0,.045,.06,graphite,.05,go); box(.13,.39,.13,0,.24,0,graphite,.03,go);
    box(1.45,.95,.13,0,.8,0,0x293449,.10,go);
    const tx=screenTexture(main);
    const display=put(new PlaneGeometry(1.31,.80),new MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:0x91bfff,emissiveIntensity:.34}),0,.8,.069,go);
    display.castShadow=false;display.receiveShadow=false;
  }
  monitor(-.82,.16,false); monitor(.79,-.13,true);
  box(.83,.055,.31,.12,1.69,-.08,0x97a9b8,.028);
  for(let i=0;i<4;i++)for(let j=0;j<11;j++){box(.053,.013,.04,-.22+j*.067,1.727,-.18+i*.055,0xe7eef4,.007);}
  egg(.83,1.705,.02,.11,.052,.15,0xe7e9e6);
  // A seated character with a swivelling upper body and articulated fingers.
  box(1.00,.14,.86,.02,.86,1.02,0x658cad,.10);
  const back=box(1.00,.69,.15,.02,1.20,1.38,0x779fbd,.14);back.rotation.x=-.09;
  cyl(.067,.065,.49,.02,.59,1.03,graphite);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;let x=.02+.55*Math.sin(a),z=1.03+.55*Math.cos(a);
    limb([.02,.34,1.03],[x,.16,z],.052,graphite);egg(x,.109,z,.084,.077,.084,0x324556);}
  for(const side of [-1,1]){
    limb([.02+side*.21,1.02,1.04],[.02+side*.24,.79,.54],.143,graphite);
    limb([.02+side*.24,.79,.54],[.02+side*.25,.33,.64],.118,graphite);
    egg(.02+side*.25,.19,.53,.13,.09,.19,white);
  }
  const torso=new Group();torso.position.set(.02,0,1.02);world.add(torso);
  egg(0,1.29,0,.387,.54,.28,navy,torso);
  cyl(.14,.15,.23,0,1.81,-.025,skin,torso);
  const head=new Group();head.position.set(0,2.11,-.045);torso.add(head);
  egg(0,0,0,.381,.397,.341,skin,head);
  egg(0,.15,.067,.402,.30,.338,hair,head);
  egg(.23,.21,-.08,.245,.223,.236,0x674737,head).rotation.z=-.35;
  egg(-.16,.23,.05,.246,.199,.287,hair,head).rotation.z=.24;
  egg(-.367,-.067,.014,.065,.081,.061,skin,head);egg(.367,-.067,.014,.065,.081,.061,skin,head);
  for(const k of [-1,1]){
    egg(k*.124,-.025,-.313,.055,.056,.023,0xfff6e9,head);
    egg(k*.119,-.027,-.333,.026,.035,.014,0x293241,head);
    egg(k*.115,-.018,-.346,.008,.010,.006,0xf5fbff,head);
    egg(k*.127,.066,-.305,.061,.013,.018,hair,head).rotation.z=k*-.12;
    egg(k*.172,-.109,-.287,.035,.02,.018,0xd18565,head);
  }
  egg(0,-.085,-.342,.046,.048,.061,skin,head);
  limb([-.053,-.163,-.303],[0,-.183,-.311],.012,0x873f37,head);
  limb([0,-.183,-.311],[.056,-.16,-.303],.012,0x873f37,head);
  const up=new Vector3(0,1,0), armDir=new Vector3(), anchor=new Vector3(), elbow=new Vector3(), wrist=new Vector3(), ray=new Vector3();
  const segment=(r,c)=>put(new CapsuleGeometry(r,.46,5,12),c,0,0,0,torso);
  const connect=(mesh,a,b,r)=>{
    armDir.copy(b).sub(a);const length=armDir.length();
    mesh.position.copy(a).addScaledVector(armDir,.5);
    mesh.quaternion.setFromUnitVectors(up,armDir.normalize());
    mesh.scale.y=length/(.46+2*r);
  };
  const arms=[-1,1].map(side=>{
    const hand=new Group();torso.add(hand);
    egg(0,.042,0,.059,.08,.028,skin,hand);
    const fingers=Array.from({length:4},(_,i)=>{
      const f=new Group();f.position.set(-.039+.026*i,.088,0);hand.add(f);
      egg(0,.037,0,.012,.044+(i===1?.007:0),.012,skin,f);
      return f;
    });
    egg(side*.052,.047,.014,.017,.036,.017,skin,hand).rotation.z=-side*.44;
    return {side,hand,fingers,upper:segment(.094,navy),lower:segment(.072,skin)};
  });
  const smooth=(t)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
  const mix=(a,b,t)=>a+(b-a)*t;
  function pose(turn=0,wave=0,seconds=0,typing=false){
    torso.rotation.y=-2.38*turn;
    head.rotation.y=-.16*turn;
    head.rotation.z=-.08*wave;
    for(const {side,hand,fingers,upper,lower} of arms){
      const raised=side===-1?wave:0;
      const tap=typing?Math.sin(seconds*16+side*1.65):0;
      const spread=raised*.09*Math.sin(seconds*13);
      anchor.set(side*.30,1.55,-.025);
      elbow.set(mix(side*.43,side*.57,raised),mix(1.47,1.70,raised),mix(-.34,-.01,raised));
      wrist.set(mix(side*.235+tap*.043,side*.65+spread,raised),
                mix(1.755+tap*.029,2.12+.032*Math.sin(seconds*13),raised),mix(-.88,-.035,raised));
      connect(upper,anchor,elbow,.094);connect(lower,elbow,wrist,.072);
      hand.position.copy(wrist);
      hand.quaternion.setFromUnitVectors(up,ray.set(raised*.22*Math.sin(seconds*13),raised,-(1-raised)).normalize());
      if(raised>.02)hand.rotateY(-raised*.3);
      for(let i=0;i<fingers.length;i++){
        fingers[i].rotation.x=typing?.34+.46*Math.sin(seconds*18+i*1.55+side):mix(.30,.02,raised);
        fingers[i].rotation.z=(i-1.5)*.19*raised;
      }
    }
  }
  pose();
  // Desk objects, plants, and a small corkboard at the back.
  cyl(.12,.10,.28,-1.66,1.81,-.23,0xdd8a62);
  [-.07,-.02,.035,.08].forEach((o,i)=>limb([-1.66+o,1.84,-.23],[-1.66+o*1.6,2.16+(i%2)*.05,-.24],.021,i%2?blue:gold));
  box(.23,.21,.22,1.47,1.78,.05,gold,.03); box(.166,.155,.024,1.47,1.78,.17,0xf9dfab,.016);
  cyl(.05,.05,.022,1.47,1.78,.19,graphite).rotation.x=Math.PI/2;
  const plant=(x,y,z,s)=>{
    cyl(.27*s,.21*s,.35*s,x,y+.175*s,z,white);cyl(.23*s,.23*s,.035*s,x,y+.36*s,z,0x785943);
    for(let i=0;i<6;i++){const a=i*2.399;const petal=egg(x+.17*s*Math.cos(a),y+(.64+.09*(i%2))*s,z+.17*s*Math.sin(a),.094*s,.35*s,.14*s,i%2?0x64a383:0x3b816c);
      petal.rotation.z=.59*Math.sin(a);petal.rotation.x=.58*Math.cos(a);}
  };
  plant(2.36,.055,.15,1.06);plant(-1.82,1.67,-.95,.46);
  box(3.95,3.16,.12,-.13,1.65,-1.87,0xd4c4ae,.1);
  box(1.71,.89,.16,-.10,2.61,-1.73,0xc99563,.1);
  box(1.56,.74,.08,-.10,2.61,-1.62,0x886a52,.06);
  for(const [x,y,r,color] of [[-.53,2.63,-.12,0xf7edda],[.26,2.53,.15,0xa9d0e5]]){
    const n=new Group();world.add(n);n.position.set(x,y,-1.55);n.rotation.z=r;
    box(.36,.44,.025,0,0,0,color,.018,n);egg(0,.165,.026,.041,.041,.027,0xd87870,n);
    for(let i=0;i<3;i++)box(.22-(i%2)*.05,.015,.008,0,.028-i*.056,.018,0x8a9fac,.005,n);
  }
  scene.add(new HemisphereLight(0xe4f0ff,0xc9a789,2.05));scene.add(new AmbientLight(0xffffff,.28));
  const sun=new DirectionalLight(0xffe4c5,2.9);sun.position.set(-4,8,5);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:18});
  sun.shadow.normalBias=.032;sun.shadow.bias=-.0003;scene.add(sun);
  const fill=new DirectionalLight(0x9fc9ff,1.25);fill.position.set(4,4,-4);scene.add(fill);
  let width=0,height=0,frame=0,x=0,y=0,tx=0,ty=0,visible=true,lost=false;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const about = container.closest('[data-page="sobre-mi"]');
  const button = container.closest('figure')?.querySelector('[data-room-type]');
  let greetingPending = true, pendingTyping=false, lastFrame=0, elapsed=0, mode='idle', codePos=-1;
  const setMode=(value,stamp=0)=>{
    mode=value;lastFrame=stamp;elapsed=0;container.dataset.roomState=value;
    delete container.dataset.waving;
    if(button) button.textContent=value==='typing'?'Escribiendo…':'Programar';
  };
  function type(){
    if(mode==='typing')return;
    if(reduce.matches){greetingPending=false;pendingTyping=false;pose();codeDisplay?.draw(170,false);setMode('idle');request();return;}
    if(mode==='greeting'||greetingPending){pendingTyping=true;request();return;}
    codePos=-1;
    setMode('typing',performance.now());request();
  }
  function actuate(stamp){
    if(greetingPending){
      greetingPending=false;
      if(!reduce.matches) setMode('greeting',stamp);
      else if(pendingTyping){pendingTyping=false;type();}
    }
    if(mode!=='idle'){
      elapsed+=Math.min(75,Math.max(0,stamp-lastFrame))/1000;
      lastFrame=stamp;
    }
    if(mode==='greeting'){
      const t=elapsed;
      const turn=smooth(t/.78)*(1-smooth((t-2.29)/.78));
      const wave=smooth((t-.50)/.43)*(1-smooth((t-1.96)/.48));
      pose(turn,wave,t,false);
      if(wave>.8)container.dataset.waving='true'; else delete container.dataset.waving;
      if(t>=3.12){
        pose();setMode('idle');
        if(pendingTyping){pendingTyping=false;type();}
      }
    }else if(mode==='typing'){
      const t=elapsed;
      const n=Math.floor(t*24);
      pose(0,0,t,true);
      if(n!==codePos){codePos=n;codeDisplay?.draw(Math.min(169,n),true);}
      if(n>=170){pose();codeDisplay?.draw(170,false);setMode('idle');}
    }
  }
  button?.removeAttribute('hidden');
  button?.addEventListener('click',type);
  container.addEventListener('click',type);
  if(about)new MutationObserver(()=>{
    greetingPending=!about.hidden;pendingTyping=false;pose();setMode('idle');
    if(!about.hidden){codePos=-1;codeDisplay?.draw(0,false);request();}
  }).observe(about,{attributes:true,attributeFilter:['hidden']});
  function request(){if(!frame&&visible&&!document.hidden&&!lost)frame=requestAnimationFrame(draw);}
  function draw(stamp){
    frame=0;if(!visible||document.hidden||lost)return;
    actuate(stamp);
    let light=document.documentElement.dataset.theme==='light';
    scene.background=new Color(light?0xeee4d5:0x192638);
    floor.material.color.setHex(light?0xe2d3bd:0x415571);
    x+=(tx-x)*.19;y+=(ty-y)*.19;
    camera.position.set(5.0+x,4.55+y,7.75);camera.lookAt(aim);
    renderer.render(scene,camera);container.dataset.ready='true';
    if(mode!=='idle'||Math.abs(tx-x)+Math.abs(ty-y)>.007)request();
  }
  function resize(){
    width=container.clientWidth;height=container.clientHeight;if(width<1||height<1)return;
    const ratio=width/height;const halfHeight=2.48;
    const halfW=Math.max(2.9,halfHeight*ratio), halfH=halfW/ratio;
    camera.left=-halfW;camera.right=halfW;camera.top=halfH;camera.bottom=-halfH;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(width,height,false);request();
  }
  new ResizeObserver(resize).observe(container);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request();}).observe(container);
  new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',request);
  container.addEventListener('pointermove',e=>{if(reduce.matches||e.pointerType==='touch')return;const r=container.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*1.7;ty=((e.clientY-r.top)/r.height-.5)*-.86;request();},{passive:true});
  container.addEventListener('pointerleave',()=>{tx=ty=0;request();},{passive:true});
  reduce.addEventListener('change',()=>{if(reduce.matches){x=y=tx=ty=0;greetingPending=pendingTyping=false;pose();setMode('idle');request();}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;delete container.dataset.ready;});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;resize();});
  resize();
}
