// A single clock for the guide. Keep layout reads out of the settling frames.
export function pipMotion(button: HTMLButtonElement) {
  const body = button.querySelector<HTMLElement>(".buddy-body")!;
  const boots = button.querySelectorAll<HTMLElement>(".buddy-boot");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let y = 0,
    target = 0,
    velocity = 0;
  let previous = 0,
    lastScroll = 0,
    phase = 0,
    gait = 0;
  let frame = 0,
    greeting = 0;
  let initialized = false;
  let scroll = window.scrollY;

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.05, Math.max(0, (now - previous) / 1000));
    previous = now;
    // Exact solution of a critically damped spring, preserving velocity when
    // the destination changes. Same trajectory on 60, 90 and 120 Hz panels.
    const delta = y - target;
    const rate = 14;
    const decay = Math.exp(-rate * dt);
    const v = velocity + rate * delta;
    velocity = (velocity - rate * v * dt) * decay;
    y = target + (delta + v * dt) * decay;
    const walking = now - lastScroll < 110;
    gait +=
      (Number(walking) - gait) * (1 - Math.exp(-dt * (walking ? 14 : 11)));
    if (reduced.matches || button.hidden) {
      y = target;
      gait = 0;
      velocity = 0;
    }
    const moving = Math.abs(y - target) > 0.25 || Math.abs(velocity) > 3;
    if (!moving) {
      y = target;
      velocity = 0;
    }
    button.toggleAttribute("data-travel", Math.abs(y - target) > 24);
    button.style.transform = "translate3d(0," + y.toFixed(2) + "px,0)";
    if (!walking || reduced.matches) delete button.dataset.moving;

    // Ease the stride amplitude to zero rather than cutting off the last step.
    if (gait > 0.002 || (walking && !reduced.matches)) {
      phase += dt * 10;
      const stride = Math.sin(phase);
      const bounce = stride * stride * gait;
      body.style.transform =
        "translateY(" + -5 * bounce + "%) rotate(" + stride * gait * 3 + "deg)";
      boots.forEach((boot, i) => {
        const step = (i ? -stride : stride) * gait;
        boot.style.transform =
          "translateY(" +
          -15 * Math.max(0, step) +
          "%) rotate(" +
          step * 18 +
          "deg)";
      });
    } else {
      gait = 0;
      body.style.removeProperty("transform");
      boots.forEach((boot) => boot.style.removeProperty("transform"));
    }
    if (moving || gait > 0) frame = requestAnimationFrame(tick);
  }

  function land(lift: number, clear: boolean) {
    const now = performance.now();
    const first = !initialized && clear;
    const wasHidden =
      clear &&
      button.hasAttribute("data-blocked") &&
      getComputedStyle(button).visibility === "hidden";
    button.toggleAttribute("data-blocked", !clear);
    if (!clear) return;
    if (first) {
      initialized = true;
      if (!reduced.matches) {
        button.setAttribute("data-greet", "");
        greeting = window.setTimeout(
          () => button.removeAttribute("data-greet"),
          1730,
        );
      }
    }
    if (scrollY !== scroll && !reduced.matches) {
      button.dataset.moving = scrollY > scroll ? "down" : "up";
      lastScroll = now;
    }
    scroll = scrollY;
    target = lift;
    if (first || reduced.matches || wasHidden) {
      y = target;
      velocity = 0;
      button.style.transform = "translate3d(0," + y + "px,0)";
    }
    if (!frame && !reduced.matches) {
      previous = now;
      frame = requestAnimationFrame(tick);
    }
    if (reduced.matches) button.removeAttribute("data-travel");
  }

  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(greeting);
    delete button.dataset.greet;
    delete button.dataset.moving;
    delete button.dataset.travel;
  }
  return { land, stop };
}
