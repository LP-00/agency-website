import * as T from "three";
import { buildPip, type Pose } from "./pipModel";
import type { PerformanceState } from "./PipCompanion";

const { sin, PI, cos } = Math;
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
function hop(x: number) {
  return x <= 0 || x >= 1 ? 0 : 4 * x * (1 - x);
}
export function pipMotion(canvas: HTMLCanvasElement, state: PerformanceState) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1.94, 1.94, 1.94, -1.94, 0.1, 24);
  camera.position.set(0, 0.84, 8);
  camera.lookAt(0, 0.08, 0);
  const model = buildPip(scene);
  scene.add(new T.HemisphereLight(0xfffaff, 0xb2a1c9, 1.63));
  const key = new T.DirectionalLight(0xfff4dd, 2.1);
  key.position.set(-4, 6, 5);
  scene.add(key);
  const rim = new T.DirectionalLight(0xeeeaff, 2.8);
  rim.position.set(3, 3, -4);
  scene.add(rim);
  const fill = new T.DirectionalLight(0xe4e3ff, 0.67);
  fill.position.set(4, 1, 3);
  scene.add(fill);
  let request = 0,
    last = 0,
    clock = 0,
    elapsed = 0,
    phase = 0,
    prevAction = 0;
  const p: Pose = {
    time: 0,
    wave: 0,
    beat: 0,
    dance: 0,
    jump: 0,
    voice: 0,
    walk: 0,
    smile: 0,
    turn: 0,
    look: 0,
    squat: 0,
  };
  let prevSize = 0;
  function render(now: number) {
    request = 0;
    if (document.hidden || state.suspended || disposed) return;
    const dt = Math.max(0.001, Math.min(0.055, (now - last) / 1000));
    last = now;
    clock += dt;
    const kind = state.action;
    if (state.token !== prevAction) {
      prevAction = state.token;
      elapsed = 0;
    }
    const playing =
      state.audio && !state.audio.paused && state.audio.readyState >= 2;
    // A slow network should hold the first beat instead of rewinding the pose.
    elapsed = playing
      ? state.audio!.currentTime
      : state.audio && !state.audio.paused
        ? elapsed
        : elapsed + dt;
    const easing = (a: number, b: number, k = 12) =>
      a + (b - a) * (1 - Math.exp(-dt * k));
    const reduced = state.reduced;
    const t = reduced ? 0 : clock;
    const dance = kind === "dance" && !reduced,
      jump = kind === "jump" && !reduced,
      voice = kind === "voice";
    const entry = t % 13;
    p.time = t;
    p.wave = reduced
      ? 0.7
      : (1 - smooth((entry - 1.6) / 0.6)) *
        smooth(entry / 0.4) *
        (1 - p.dance) *
        (1 - p.jump) *
        (1 - p.voice);
    p.dance = easing(
      p.dance,
      dance ? 1 - smooth((elapsed - 7.5) / 0.5) : 0,
      10,
    );
    phase = dance ? elapsed * 4 * PI : phase + dt * 4 * PI;
    p.beat = phase;
    p.walk = easing(p.walk, state.moving && !reduced ? 0.8 : 0, 10);
    const j = jump
      ? hop((elapsed - 0.12) / 0.58) + 0.36 * hop((elapsed - 0.76) / 0.36)
      : 0;
    const beatHop = dance ? 0.6 * hop(((elapsed % 2) - 1.52) / 0.48) : 0;
    const solo = !kind && !reduced ? 0.45 * hop(((t % 7) - 4.4) / 0.55) : 0;
    p.jump = easing(p.jump, j + beatHop + solo, 34);
    const squash = jump
      ? hop(elapsed / 0.15) +
        hop((elapsed - 0.66) / 0.16) +
        0.45 * hop((elapsed - 1.08) / 0.2)
      : 0;
    p.squat = easing(
      p.squat,
      -0.16 * squash - 0.07 * p.dance * (1 + cos(phase)),
      22,
    );
    // One turn over the last four beats, with matching start and end headings.
    const turn = dance ? smooth((elapsed - 6) / 1.5) * 2 * PI : 0;
    p.turn +=
      Math.atan2(sin(turn - p.turn), cos(turn - p.turn)) *
      (1 - Math.exp(-dt * 20));
    p.look = easing(p.look, reduced ? 0 : state.look, 6);
    p.voice = easing(p.voice, voice && !reduced ? 1 : 0);
    const envelope = state.envelope,
      sample = elapsed * 40,
      i = Math.floor(sample);
    const level = (index: number) => parseInt(envelope[index] || "0", 16) / 15;
    p.smile = easing(
      p.smile,
      voice && !reduced
        ? level(i) + (level(i + 1) - level(i)) * (sample - i)
        : 0,
      32,
    );
    const size = state.small
      ? 192
      : Math.min(
          900,
          Math.round(state.size * Math.min(2, window.devicePixelRatio)),
        );
    if (prevSize !== size) {
      prevSize = size;
      renderer.setSize(size, size, false);
    }
    model.pose(p);
    renderer.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    if (!reduced) request = requestAnimationFrame(render);
  }
  let disposed = false;
  function wake() {
    if (!request && !disposed) request = requestAnimationFrame(render);
  }
  document.addEventListener("visibilitychange", wake);
  wake();
  return {
    wake,
    stop() {
      disposed = true;
      cancelAnimationFrame(request);
      document.removeEventListener("visibilitychange", wake);
      model.dispose();
      renderer.dispose();
    },
  };
}
