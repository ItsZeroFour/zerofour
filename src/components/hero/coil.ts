import * as THREE from 'three';

export type Finish = 'copper' | 'silver' | 'wire';
const count = 214;
const tau = Math.PI * 2;

class Trefoil extends THREE.Curve<THREE.Vector3> {
  constructor() { super(); }

  getPoint(u: number, target = new THREE.Vector3()) {
    const t = tau * u;
    return target.set(
      -1.14 * Math.cos(t) - 2 * Math.cos(2 * t),
      -1.14 * Math.sin(t) + 2 * Math.sin(2 * t),
      -1.14 * Math.sin(3 * t),
    );
  }
}

// A rounded, bevelled plate. The same geometry is reused along the entire knot.
function plate() {
  const shape = new THREE.Shape();
  const r = .70, corner = .18;
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2;
    const signX = i === 0 || i === 3 ? 1 : -1;
    const signY = i < 2 ? 1 : -1;
    shape.absarc(signX * (r - corner), signY * (r - corner), corner, angle, angle + Math.PI / 2);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: .024, bevelThickness: .018, bevelSize: .018, bevelSegments: 2, curveSegments: 2,
  });
  return geometry.center();
}

function metal() {
  return new THREE.ShaderMaterial({
    uniforms: {
      pulse: { value: 0 },
      origin: { value: 0 },
      silver: { value: 0 },
      wire: { value: 0 },
    },
    vertexShader: `
      uniform float pulse, origin;
      varying vec3 vNormal, vLocal;
      varying float vDepth, vEnergy;
      void main() {
        float d = abs(float(gl_InstanceID) / ${count}.0 - origin);
        float front = min(d, 1.0 - d) - pulse * .59;
        vEnergy = exp(-front * front * 380.0) * sin(pulse * 3.14159);
        float a = vEnergy * 1.3;
        mat2 spin = mat2(cos(a), sin(a), -sin(a), cos(a));
        vec3 p = position;
        p.xy = spin * p.xy * (1.0 - .52 * vEnergy);
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(p,1.);
        vLocal = position;
        vNormal = normalMatrix * mat3(instanceMatrix) * vec3(spin * normal.xy, normal.z);
        vDepth = mv.z + 12.;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vNormal, vLocal;
      varying float vDepth, vEnergy;
      uniform float silver, wire;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 r = reflect(vec3(0.,0.,-1.), n);
        vec2 q = abs(vLocal.xy) - .52;
        float edge = .198 - length(max(q,0.)) - min(max(q.x,q.y),0.);
        float rim = 1. - smoothstep(.001,.022,edge);
        float ao = mix(.22, 1., exp(-max(0.,edge)*4.5));
        float depth = smoothstep(-2.,1.3,vDepth);
        // Long, narrow studio reflectors and broad bounced light between fins.
        float left = dot(r, normalize(vec3(-.84,.46,.3)));
        float right = dot(r, normalize(vec3(.84,.24,-.48)));
        float soft = pow(max(left,0.),6.) + pow(max(right,0.),7.);
        float spec = pow(max(left,0.),60.) + pow(max(right,0.),48.);
        float strip = 1. - smoothstep(.03,.13,abs(r.y + .32*r.x - .73));
        float light = .39 + .22*n.y + .15*n.z + .35*soft + .22*strip + .22*rim;
        float l = max(.0, light * (.54 + .46*depth) * ao);
        vec3 copper = vec3(1.45*l, .36*l*l, .065*l*l);
        vec3 c = mix(copper, vec3(.91,.95,1.)*l, silver);
        c += vec3(1.,.86,.68) * (spec*.9 + rim*strip*.78) * ao;
        vec3 line = vec3(.046,.052,.065) + vec3(.95) * rim * (.35 + .65*depth);
        vec3 glow = mix(vec3(.64,.36,.1), vec3(.55,.74,1.), max(silver,wire));
        gl_FragColor = vec4(mix(c,line,wire) + vEnergy * glow,1.);
      }`,
  });
}

function knot() {
  const path = new Trefoil();
  const mesh = new THREE.InstancedMesh(plate(), metal(), count);
  const x = new THREE.Vector3(), y = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const tangent = path.getTangentAt(u);
    x.set(-tangent.y, tangent.x, 0).normalize().applyAxisAngle(tangent, .38);
    y.crossVectors(tangent, x);
    y.applyAxisAngle(x, -.89);
    tangent.applyAxisAngle(x, -.89);
    matrix.makeBasis(x, y, tangent).setPosition(path.getPointAt(u));
    mesh.setMatrixAt(i, matrix);
  }
  return mesh;
}

export function mountCoil(
  canvas: HTMLCanvasElement, button: HTMLButtonElement,
  onReady: () => void, onMove: (changed: boolean) => void, onLost: () => void,
) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, .1, 25);
  camera.position.z = 12;
  const mesh = knot();
  scene.add(mesh);
  const { pulse, origin, silver, wire } = mesh.material.uniforms;
  const home = new THREE.Quaternion().setFromEuler(new THREE.Euler(.09, .09, .09));
  const angle = home.clone();
  const target = home.clone();
  const tilt = new THREE.Vector2();
  const hover = new THREE.Vector2();
  const axis = new THREE.Vector3();
  const point = new THREE.Vector3();
  const rotation = new THREE.Quaternion();
  const bounds = new THREE.Box3();
  const speed = new THREE.Vector2();
  let finish: Finish = 'copper';
  let frame = 0, last = 0, visible = true, disposed = false;
  let drag: { id: number; x: number; y: number; time: number; scale: number } | null = null;
  let dragged = false, rendered = false;

  function turn(dx: number, dy: number) {
    axis.set(dy, dx, 0);
    const distance = axis.length();
    if (distance) target.premultiply(rotation.setFromAxisAngle(axis.normalize(), distance)).normalize();
  }

  // Recenter the projected spine without changing the lens as the knot turns.
  function center() {
    bounds.makeEmpty();
    for (let i = 0; i < count; i++) {
      point.fromArray(mesh.instanceMatrix.array, i * 16 + 12).applyQuaternion(mesh.quaternion);
      bounds.expandByPoint(point);
    }
    bounds.getCenter(mesh.position).negate();
    mesh.position.z = 0;
  }

  function wake() {
    if (!frame && visible && !disposed && !document.hidden) frame = requestAnimationFrame(render);
  }

  function render(now: number) {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60;
    const instant = reduced.matches;
    last = now;
    if (!drag && !instant && speed.lengthSq() > .001) {
      turn(speed.x * dt, speed.y * dt);
      speed.multiplyScalar(Math.exp(-4.4 * dt));
    }
    const k = instant ? 1 : 1 - Math.exp(-dt * 13);
    angle.slerp(target, drag || instant ? 1 : 1 - Math.exp(-dt * 19));
    tilt.lerp(hover, k);
    mesh.rotation.set(tilt.y, tilt.x, 0);
    mesh.quaternion.multiply(angle);
    center();
    const s = Number(finish === 'silver'), w = Number(finish === 'wire');
    silver.value += (s - silver.value) * k;
    wire.value += (w - wire.value) * k;
    if (pulse.value) {
      pulse.value += dt / 1.15;
      if (pulse.value >= 1 || instant) pulse.value = 0;
    }
    renderer.render(scene, camera);
    if (!rendered) {
      rendered = true;
      onReady();
    }
    if (pulse.value || (!drag && speed.lengthSq() > .001) || angle.angleTo(target) > .0005 ||
        tilt.distanceToSquared(hover) > 1e-7 || Math.abs(silver.value - s) + Math.abs(wire.value - w) > .001) {
      wake();
    } else last = 0;
  }

  function ripple(event: MouseEvent) {
    if (dragged && event.detail) return;
    onMove(true);
    if (reduced.matches) {
      turn(Math.PI / 4, 0);
    } else {
      // Start on the nearest visible run of plates, including when clicked through a gap.
      const box = canvas.getBoundingClientRect();
      const x = event.detail ? ((event.clientX - box.left) / box.width - .5) * 8 : 0;
      const y = event.detail ? (.5 - (event.clientY - box.top) / box.height) * 8 : 0;
      let nearest = Infinity;
      for (let i = 0; i < count; i++) {
        point.fromArray(mesh.instanceMatrix.array, i * 16 + 12).applyMatrix4(mesh.matrixWorld);
        const distance = (point.x - x) ** 2 + (point.y - y) ** 2 - point.z * .3;
        if (distance < nearest) {
          nearest = distance;
          origin.value = i / count;
        }
      }
      pulse.value = .001;
      speed.set(x < 0 ? -2.4 : 2.4, -y * .42);
    }
    wake();
  }

  function reset() {
    onMove(false);
    target.copy(home);
    speed.set(0, 0);
    hover.set(0, 0);
    pulse.value = 0;
    wake();
  }

  const events = new AbortController();
  const { signal } = events;
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button || drag) return;
    button.setPointerCapture(event.pointerId);
    dragged = false;
    target.copy(angle);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, scale: 5 / button.clientWidth };
    speed.set(0, 0);
    hover.set(0, 0);
    wake();
  }, { signal });
  button.addEventListener('pointermove', event => {
    if (!drag) {
      if (event.pointerType === 'mouse' && !reduced.matches) {
        hover.set(event.offsetX / button.clientWidth - .5, event.offsetY / button.clientHeight - .5).multiplyScalar(.32);
        wake();
      }
      return;
    }
    if (event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    if (!dragged && event.pointerType === 'touch' && Math.abs(dx) <= Math.abs(dy)) return;
    if (!dragged) onMove(true);
    dragged = true;
    turn(dx * drag.scale, dy * drag.scale);
    const v = drag.scale * 1000 / Math.max(8, event.timeStamp - drag.time);
    speed.set(dx * v, dy * v).clampLength(0, 7);
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.time = event.timeStamp;
    wake();
  }, { signal });
  function release(event: PointerEvent) {
    if (event.pointerId !== drag?.id) return;
    if (event.type !== 'pointerup' || event.timeStamp - drag.time > 70 || reduced.matches) speed.set(0, 0);
    drag = null;
    wake();
  }
  button.addEventListener('pointerup', release, { signal });
  button.addEventListener('pointercancel', release, { signal });
  button.addEventListener('lostpointercapture', release, { signal });
  button.addEventListener('pointerleave', () => { hover.set(0, 0); wake(); }, { signal });
  button.addEventListener('click', ripple, { signal });
  button.addEventListener('keydown', event => {
    const step = Math.PI / 8;
    switch (event.key) {
      case 'ArrowLeft': turn(-step, 0); break;
      case 'ArrowRight': turn(step, 0); break;
      case 'ArrowUp': turn(0, -step); break;
      case 'ArrowDown': turn(0, step); break;
      case 'Home': event.preventDefault(); reset(); return;
      default: return;
    }
    event.preventDefault();
    onMove(true);
    speed.set(0, 0);
    hover.set(0, 0);
    wake();
  }, { signal });

  function pause() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    speed.set(0, 0);
    hover.set(0, 0);
    drag = null;
  }
  reduced.addEventListener('change', () => { pause(); wake(); }, { signal });
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : wake(), { signal });
  canvas.addEventListener('webglcontextlost', onLost, { signal });
  const resize = new ResizeObserver(() => {
    const ratio = coarse.matches ? Math.min(devicePixelRatio, 1.5) : THREE.MathUtils.clamp(devicePixelRatio, 1.25, 2);
    const size = Math.min(1254, Math.round(canvas.clientWidth * ratio));
    if (!size) return;
    renderer.setSize(size, size, false);
    wake();
  });
  resize.observe(canvas);
  return {
    reset,
    setFinish(value: Finish) { finish = value; wake(); },
    setVisible(value: boolean) { visible = value; if (visible) wake(); else pause(); },
    dispose() {
      disposed = true;
      pause();
      events.abort();
      resize.disconnect();
      mesh.geometry.dispose();
      mesh.material.dispose();
      mesh.dispose();
      renderer.dispose();
    },
  };
}
