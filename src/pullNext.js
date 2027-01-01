/**
 * Mobile pager: pulling a page up past its end lifts it a little with the finger. Once its
 * "next" row lights up, letting go opens the next page; letting go earlier drops it back.
 *
 * Built so that ordinary scrolling can never trigger it:
 * - the pull has to begin with the page already resting at its end
 * - the finger has to travel PULL px and take at least HOLD ms, which a flick does not
 */
const PULL = 120;
const HOLD = 600; // an ordinary scroll swipe touches the screen for 0.1 to 0.4s
const REST = 150; // how long the page must have been still
const SLOP = 10;
const LIFT = 40; // px the page can rise; it gets heavier on the way there

export function createPullNext(onOpen) {
  let pull = null;
  let scrolledAt = 0;

  const atEnd = (page) => page.scrollTop >= page.scrollHeight - page.clientHeight - 2;

  function paint() {
    if (!pull) return;
    const { page, distance, since } = pull;
    // Reading back up, or swiping to a neighbour: this is no longer a pull
    if (!atEnd(page) || Math.abs(page.parentElement.scrollLeft - pull.left) > 2) return stop();

    const amount = Math.max(0, Math.min(1, distance / PULL, (performance.now() - since) / HOLD));
    pull.armed = amount === 1;
    page.style.setProperty("--lift", `${(LIFT * (Math.exp(-Math.max(0, distance) / 110) - 1)).toFixed(1)}px`);
    page.style.setProperty("--pull", amount.toFixed(3));
    page.classList.toggle("is-ready", pull.armed);
    pull.frame = requestAnimationFrame(paint);
  }

  function stop() {
    if (!pull) return;
    cancelAnimationFrame(pull.frame);
    pull.page.classList.remove("is-pulling", "is-ready");
    pull.page.style.removeProperty("--lift");
    pull.page.style.removeProperty("--pull");
    pull = null;
  }

  return {
    scrolled() {
      scrolledAt = performance.now();
    },
    start(e, index) {
      stop();
      const page = e.currentTarget;
      if (!page.querySelector(".next-page") || e.touches.length > 1) return;
      if (!atEnd(page) || performance.now() - scrolledAt < REST) return;
      const { clientX: x, clientY: y } = e.touches[0];
      pull = { page, index, x, y, left: page.parentElement.scrollLeft, distance: 0, armed: false, frame: 0 };
    },
    move(e) {
      if (!pull) return;
      if (e.touches.length > 1) return stop();
      const up = pull.y - e.touches[0].clientY;
      const across = Math.abs(pull.x - e.touches[0].clientX);
      if (!pull.frame) {
        if (Math.max(Math.abs(up), across) < SLOP) return;
        if (up <= across) return stop();
        pull.since = performance.now();
        pull.page.classList.add("is-pulling");
        pull.frame = requestAnimationFrame(paint);
      }
      pull.distance = up - SLOP;
    },
    end() {
      const next = pull?.armed ? pull.index + 1 : 0;
      stop();
      // Started inside touchend, a smooth scroll is cut short by the browser finishing the gesture
      if (next) setTimeout(() => onOpen(next), 60);
    },
    stop,
  };
}
