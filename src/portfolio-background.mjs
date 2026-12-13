import { WebGLRenderer, OrthographicCamera, PlaneGeometry, Scene, Mesh, ShaderMaterial, Vector2 } from 'three';

const canvas = document.getElementById('portfolio-background');
const panel = document.querySelector('.window');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pointer = matchMedia('(any-pointer: fine)');
const theme = document.documentElement;
if (canvas && pointer.matches && !motion.matches) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' });
  } catch {
    // The CSS background stays visible when WebGL is unavailable.
  }
  if (renderer) {
    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
    camera.position.z = 1;
    const cursor = new Vector2(.5, .5);
    const goal = cursor.clone();
    const uniforms = { uAspect: { value: 1 }, uCursor: { value: cursor }, uInfluence: { value: 0 }, uLight: { value: 0 },
      uPaneAt: { value: new Vector2() }, uPaneHalf: { value: new Vector2() },
      uPaneRadius: { value: .018 }, uPaneOn: { value: 0 } };
    const geometry = new PlaneGeometry(2, 2);
    const material = new ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uAspect, uInfluence, uLight;
        uniform vec2 uCursor, uPaneAt, uPaneHalf;
        uniform float uPaneRadius, uPaneOn;
        float lineAt(vec2 point, float n) {
          vec2 coord = point * n;
          vec2 dist = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord), vec2(.001));
          return 1.0 - smoothstep(.15, 1.04, min(dist.x, dist.y));
        }
        void main(){
          vec2 aspect = vec2(uAspect, 1.);
          vec2 p = (vUv - .5) * aspect;
          vec2 origin = (uCursor - .5) * aspect;
          vec2 delta = p - origin;
          float radius = length(delta);
          float focus = exp(-7.0 * radius * radius) * uInfluence;
          vec2 curl = vec2(-delta.y, delta.x);
          vec2 local = p - uPaneAt;
          vec2 q = abs(local) - uPaneHalf + uPaneRadius;
          vec2 qOut = max(q, 0.0);
          float sd = length(qOut) + min(max(q.x,q.y),0.0) - uPaneRadius;
          vec2 face = q.x > q.y ? vec2(sign(local.x),0.) : vec2(0.,sign(local.y));
          vec2 normal = length(qOut) > .0001 ? normalize(qOut)*sign(local) : face;
          float inside = (1.0 - smoothstep(-.009,.004,sd))*uPaneOn;
          float bend = (.019 + focus*.023)*exp(-abs(sd)*31.)*inside;
          float bevel = exp(-abs(sd+.006)*150.)*inside;
          vec2 moved = p + (delta * .68 + curl * .72) * focus - normal*bend - local*.026*inside;
          moved += vec2(0., .035*sin(6.*moved.x + 2.*moved.y));
          vec2 angled = mat2(.98, -.20, .20, .98) * moved;
          float fine = lineAt(angled, 29.);
          float major = lineAt(angled, 7.25);
          float horizon = exp(-3.4*abs(p.y - .14));
          float vignette = 1.0 - smoothstep(.16, 1.18, length(p*vec2(.76, .75)));
          vec3 black = vec3(.027, .033, .043);
          vec3 color = black + vec3(.013, .022, .036)*horizon;
          color += fine*vec3(.053, .084, .119)*(.58+.42*vignette);
          color += major*vec3(.025, .045, .069)*vignette;
          color += focus*vec3(.019, .041, .079);
          color += fine*focus*vec3(.065, .147, .224);
          vec3 paper = vec3(.91,.94,.98) + vec3(.025,.025,.018)*horizon;
          vec3 ink = vec3(.18,.23,.30) + focus*.15;
          float side = .50 + .36*(normal.y - normal.x*.45);
          color += bevel*side*vec3(.035,.061,.095);
          vec3 lightColor = paper - ink*(.75*fine + .28*major);
          lightColor = mix(lightColor,vec3(1.),min(.6,bevel*side*.76));
          lightColor -= focus*vec3(.021,.017,.010);
          gl_FragColor = vec4(mix(color, lightColor, uLight), 1.);
        }`
    });
    scene.add(new Mesh(geometry, material));
    let frame = 0;
    let goalInfluence = 0;
    let contextLost = false;
    let paneDirty = true;
    const lowTransparency=matchMedia('(prefers-reduced-transparency: reduce)');
    const enabled = () => !document.hidden && !motion.matches && !contextLost;
    function queue(){
      if (!frame && enabled()) frame = requestAnimationFrame(render);
    }
    function render(){
      frame = 0;
      if (!enabled()) { delete canvas.dataset.ready; return; }
      cursor.lerp(goal, .20);
      uniforms.uInfluence.value += (goalInfluence - uniforms.uInfluence.value) * .16;
      if(paneDirty){
        paneDirty=false;
        const r=panel?.getBoundingClientRect(), ht=Math.max(1,innerHeight);
        uniforms.uPaneOn.value=r?.width>0&&!lowTransparency.matches?1:0;
        if(r){
          uniforms.uPaneAt.value.set((r.left+r.width/2-innerWidth/2)/ht,(innerHeight/2-r.top-r.height/2)/ht);
          uniforms.uPaneHalf.value.set(r.width/2/ht,r.height/2/ht);
          uniforms.uPaneRadius.value=(parseFloat(getComputedStyle(panel).borderTopLeftRadius)||15)/ht;
        }
      }
      uniforms.uLight.value = theme.dataset.theme === 'light' ? 1 : 0;
      renderer.render(scene, camera);
      canvas.dataset.ready = 'true';
      if (cursor.distanceToSquared(goal) > .000002 || Math.abs(uniforms.uInfluence.value - goalInfluence) > .003) queue();
    }
    function markPane(){paneDirty=true;queue();}
    function resize(){
      paneDirty=true;
      const width = Math.max(1, innerWidth);
      const height = Math.max(1, innerHeight);
      uniforms.uAspect.value = width / height;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.35));
      renderer.setSize(width, height, false);
      queue();
    }
    function reset(){
      goalInfluence = 0;
      queue();
    }
    function sync(){
      if (!enabled()){
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        goalInfluence = uniforms.uInfluence.value = 0;
        delete canvas.dataset.ready;
      } else queue();
    }
    addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || !enabled()) return;
      goal.set(event.clientX / innerWidth, 1 - event.clientY / innerHeight);
      goalInfluence = 1;
      queue();
    }, { passive: true });
    theme.addEventListener('pointerleave', reset, { passive: true });
    addEventListener('blur', reset);
    addEventListener('resize', resize, { passive: true });
    addEventListener('scroll', markPane, { passive: true });
    if(panel)new ResizeObserver(markPane).observe(panel);
    lowTransparency.addEventListener('change', markPane);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    new MutationObserver(sync).observe(theme, { attributes: true, attributeFilter: ['data-theme'] });
    canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); contextLost = true; sync(); });
    canvas.addEventListener('webglcontextrestored', () => { contextLost = false; resize(); });
    resize();
  }
}
