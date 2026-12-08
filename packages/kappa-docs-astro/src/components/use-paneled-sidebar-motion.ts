import { nextTick, onBeforeUnmount, watch, type Ref } from "vue";

type TransitionScope = HTMLElement & {
  startViewTransition?: (update: () => Promise<void>) => ViewTransition;
};

export function usePaneledSidebarMotion(root: Ref<HTMLElement | undefined>, enabled: Ref<boolean>, open: Ref<boolean>) {
  let active: { transition: ViewTransition; target: boolean; scope: TransitionScope } | undefined;

  function clear() {
    if (!active) return;
    active.scope.removeEventListener("pointerdown", stop, true);
    active.scope.removeEventListener("focusin", stop, true);
    delete active.scope.dataset.paneledSnapshot;
    active = undefined;
  }
  function stop() {
    if (!active) return;
    open.value = active.target;
    active.transition.skipTransition();
    clear();
  }
  watch(enabled, stop);
  onBeforeUnmount(stop);

  return function setOpen(next: boolean) {
    const scope = root.value?.querySelector<TransitionScope>(".kappa-sidebar__shell");
    if (active) {
      // A second toggle before capture still reads the previous sidebar state.
      if (next === active.target && document.activeElement?.matches(".paneled-brand-toggle__button")) next = !active.target;
      stop();
    }
    if (open.value === next) return;
    if (!enabled.value || !scope?.startViewTransition || scope.matches("[data-resizing], :has(.kappa-sidebar__resize-handle:focus)") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      open.value = next;
      return;
    }

    // Capture only navigation. The brand, focusable toggle and page stay live.
    scope.dataset.paneledSnapshot = "";
    const transition = scope.startViewTransition(async () => {
      if (active?.transition !== transition) return;
      open.value = next;
      await nextTick();
    });
    active = { transition, target: next, scope };
    scope.addEventListener("pointerdown", stop, true);
    scope.addEventListener("focusin", stop, true);
    const finish = () => { if (active?.transition === transition) clear(); };
    void transition.finished.then(finish, finish);
  };
}
