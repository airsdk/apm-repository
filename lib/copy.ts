// Global copy-button handler following Invoker Commands (`command="--copy"` + `commandfor`)
// with progressive-enhancement fallback for browsers without CommandEvent.

const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
let lastAnnouncement = "";
let initialized = false;

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement("textarea"), {
    value: text,
  });
  field.setAttribute("readonly", "");
  field.style.cssText =
    "position:fixed;inset-block-start:0;inset-inline-start:0;opacity:0;pointer-events:none;";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function report(button: HTMLElement, ok: boolean): void {
  const tip = button.nextElementSibling as HTMLElement | null;
  const existing = timers.get(button);
  if (existing) clearTimeout(existing);

  button.removeAttribute("data-copied");
  button.removeAttribute("data-failed");

  let message = ok ? "Copied" : "Copy failed";
  if (message === lastAnnouncement) {
    message += "\u00A0";
  }
  lastAnnouncement = message;

  if (tip) tip.textContent = "";
  void button.offsetWidth;
  button.setAttribute(ok ? "data-copied" : "data-failed", "");

  requestAnimationFrame(() => {
    if (tip) tip.textContent = message;
  });

  timers.set(
    button,
    setTimeout(() => {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      if (tip) tip.textContent = "";
    }, 2000)
  );
}

async function copyFromTarget(
  button: HTMLElement,
  target: HTMLElement
): Promise<void> {
  const text = target.matches("input, textarea")
    ? (target as HTMLInputElement | HTMLTextAreaElement).value
    : (target.innerText || target.textContent || "").trim();

  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    report(button, true);
  } catch {
    if (legacyCopy(text)) {
      report(button, true);
    } else {
      report(button, false);
    }
  }
}

export function initCopyCommandListener(): () => void {
  if (typeof window === "undefined" || initialized) {
    return () => {};
  }
  initialized = true;

  if ("CommandEvent" in window) {
    const onCommand = (event: Event) => {
      const cmdEvent = event as Event & {
        command?: string;
        source?: HTMLElement;
      };
      if (
        cmdEvent.command?.startsWith("--copy") &&
        cmdEvent.source &&
        cmdEvent.target instanceof HTMLElement
      ) {
        void copyFromTarget(cmdEvent.source, cmdEvent.target);
      }
    };
    document.addEventListener("command", onCommand, true);
    return () => {
      document.removeEventListener("command", onCommand, true);
      initialized = false;
    };
  }

  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented) return;
    const origin = event.target as HTMLElement | null;
    const button = origin?.closest<HTMLElement>('button[command^="--copy"]');
    if (!button) return;
    const targetId = button.getAttribute("commandfor");
    if (!targetId) return;
    const target = document.getElementById(targetId);
    if (target) {
      void copyFromTarget(button, target);
    }
  };

  document.addEventListener("click", onClick);
  return () => {
    document.removeEventListener("click", onClick);
    initialized = false;
  };
}
