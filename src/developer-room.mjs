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
  function screenTexture(main){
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
  // Chair and seated figure, with curved segments instead of rigid joints.
  box(1.04,.14,.87,.02,.86,1.02,0x658cad,.10);
  const back=box(1.04,.96,.15,.02,1.32,1.41,0x779fbd,.14);back.rotation.x=-.09;
  cyl(.067,.065,.49,.02,.59,1.03,graphite);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;let x=.02+.55*Math.sin(a),z=1.03+.55*Math.cos(a);
    limb([.02,.34,1.03],[x,.16,z],.052,graphite);egg(x,.109,z,.084,.077,.084,0x324556);}
  egg(.02,1.29,1.02,.40,.55,.29,navy);
  for(const side of [-1,1]){
    limb([.02+side*.21,1.02,1.04],[.02+side*.24,.79,.54],.143,graphite);
    limb([.02+side*.24,.79,.54],[.02+side*.25,.33,.64],.118,graphite);
    egg(.02+side*.25,.19,.53,.13,.09,.19,white);
    limb([.02+side*.31,1.52,.99],[.02+side*.47,1.39,.68],.126,navy);
    limb([.02+side*.47,1.39,.68],[.05+side*.35,1.64,.31],.092,skin);
    egg(.05+side*.35,1.65,.29,.101,.064,.096,skin);
  }
  cyl(.145,.165,.24,.01,1.81,.99,skin);
  egg(.01,2.11,.97,.398,.405,.348,skin);
  egg(.01,2.19,1.046,.418,.401,.344,hair);
  egg(.23,2.28,.88,.27,.25,.29,0x674737).rotation.z=-.30;
  egg(-.17,2.31,1.034,.27,.216,.31,hair).rotation.z=.2;
  egg(-.374,2.04,1.0,.069,.088,.063,skin);egg(.397,2.04,1.0,.069,.088,.063,skin);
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
  function request(){if(!frame&&visible&&!document.hidden&&!lost)frame=requestAnimationFrame(draw);}
  function draw(){
    frame=0;if(!visible||document.hidden||lost)return;
    let light=document.documentElement.dataset.theme==='light';
    scene.background=new Color(light?0xeee4d5:0x192638);
    floor.material.color.setHex(light?0xe2d3bd:0x415571);
    x+=(tx-x)*.19;y+=(ty-y)*.19;
    camera.position.set(5.0+x,4.55+y,7.75);camera.lookAt(aim);
    renderer.render(scene,camera);container.dataset.ready='true';
    if(Math.abs(tx-x)+Math.abs(ty-y)>.007)request();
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
  reduce.addEventListener('change',()=>{if(reduce.matches){x=y=tx=ty=0;request();}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;delete container.dataset.ready;});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;resize();});
  resize();
}
