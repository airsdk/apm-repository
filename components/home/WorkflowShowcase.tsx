import { useState, useRef, useId, KeyboardEvent } from "react";
import CopyButton from "components/common/CopyButton";
import styles from "./WorkflowShowcase.module.css";

interface WorkflowTab {
  id: string;
  label: string;
  command: string;
  caption: string;
  output: Array<{ text: string; tone?: "muted" | "success" | "accent" | "code" }>;
}

const workflows: WorkflowTab[] = [
  {
    id: "scaffold",
    label: "1. Scaffold",
    command: "apm init create github:airsdk/airpackage-create-hello-world",
    caption:
      "Bootstrap a runnable AIR project from a template package or GitHub repo with placeholder substitution and automatic dependency install.",
    output: [
      { text: "✓ Downloaded template: airsdk/airpackage-create-hello-world@1.0.0", tone: "success" },
      { text: "Application Identifier [com.my.app]: com.acme.galaxy", tone: "muted" },
      { text: "Application Name [My Application]: Galaxy Runner", tone: "muted" },
      { text: "✓ Expanded src/com/acme/galaxy/Main.as", tone: "success" },
      { text: "✓ Installed & deployed dependency: starling@2.7.0", tone: "success" },
      { text: "✓ Project initialised and ready to build", tone: "accent" },
    ],
  },
  {
    id: "install",
    label: "2. Install",
    command: "apm install com.distriqt.IDFA",
    caption:
      "Works for standalone single-file ANEs, pure SWCs, and modular suites alike—catching version conflicts at install time with zero runtime footprint.",
    output: [
      { text: "Resolving dependency tree for com.distriqt.IDFA@5.0.31…", tone: "muted" },
      { text: "├── androidx.core@1.13.1", tone: "code" },
      { text: "├── com.distriqt.Core@7.4.0", tone: "code" },
      { text: "└── com.distriqt.playservices.AdsIdentifier@18.1.0", tone: "code" },
      { text: "✓ Verified compatible versions & SHA-256 checksums", tone: "success" },
      { text: "✓ Deployed 4 ANEs to ./ane/ and pinned project.apm", tone: "accent" },
    ],
  },
  {
    id: "descriptor",
    label: "3. App Descriptor",
    command: "apm generate app-descriptor",
    caption:
      "Never hand-edit fragile AndroidManifest or iOS InfoAdditions XML again. APM merges every extension's manifests, entitlements, and variables.",
    output: [
      { text: "Android package name: air.com.acme.galaxy", tone: "muted" },
      { text: "✓ Merged Android manifestAdditions & Gradle settings", tone: "success" },
      { text: "✓ Merged iOS InfoAdditions & Entitlements", tone: "success" },
      { text: "✓ Merged macOS InfoAdditions & Entitlements", tone: "success" },
      { text: "✓ Injected 5 <extensionID> entries", tone: "success" },
      { text: "✓ App descriptor generated: src/GalaxyRunner-app.xml", tone: "accent" },
    ],
  },
  {
    id: "variants",
    label: "4. Build Variants",
    command: "apm -b production generate app-descriptor src/Galaxy-prod-app.xml",
    caption:
      "Switch app IDs, API keys, push environments, and platform parameters per build type from a single project.apm file.",
    output: [
      { text: "Using buildType: production", tone: "muted" },
      { text: "  identifier      = com.acme.galaxy", tone: "code" },
      { text: "  apsEnvironment  = production", tone: "code" },
      { text: "  platforms       = [android, ios]", tone: "code" },
      { text: "✓ App descriptor generated: src/Galaxy-prod-app.xml", tone: "accent" },
    ],
  },
  {
    id: "updates",
    label: "5. Safe Updates",
    command: "apm outdated",
    caption:
      "Every published version is immutable and pinned in project.apm. Inspect available updates anytime and upgrade strictly on your schedule with apm update.",
    output: [
      { text: "Checking pinned dependencies against repository.airsdk.dev…", tone: "muted" },
      { text: "  starling                2.7.0  →  2.7.1  (patch)", tone: "code" },
      { text: "  com.distriqt.IDFA       5.0.31 →  5.1.0  (minor)", tone: "code" },
      { text: "  com.distriqt.Core       7.4.0  ✓  up to date", tone: "success" },
      { text: "Run `apm update` when you are ready to apply updates.", tone: "accent" },
    ],
  },
];

export default function WorkflowShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId();
  const active = workflows[activeIndex];
  const cmdId = `${baseId}-cmd-${active.id}`;

  const selectTab = (nextIndex: number, moveFocus = false) => {
    const normalized = (nextIndex + workflows.length) % workflows.length;
    setActiveIndex(normalized);
    if (moveFocus) {
      tabRefs.current[normalized]?.focus();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        selectTab(index + 1, true);
        break;
      case "ArrowLeft":
        e.preventDefault();
        selectTab(index - 1, true);
        break;
      case "Home":
        e.preventDefault();
        selectTab(0, true);
        break;
      case "End":
        e.preventDefault();
        selectTab(workflows.length - 1, true);
        break;
    }
  };

  return (
    <div className={styles.terminal}>
      <div className={styles.chrome}>
        <div className={styles.dots} aria-hidden="true">
          <span className={styles.dotRed} />
          <span className={styles.dotYellow} />
          <span className={styles.dotGreen} />
        </div>

        <div
          className={styles.tablist}
          role="tablist"
          aria-label="APM workflow examples"
        >
          {workflows.map((tab, i) => {
            const selected = i === activeIndex;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`${baseId}-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                className={styles.tab}
                onClick={() => selectTab(i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active.id}`}
        className={styles.panel}
      >
        <div className={styles.commandRow}>
          <div className={styles.commandLine}>
            <span className={styles.prompt} aria-hidden="true">
              $
            </span>
            <code id={cmdId} className={styles.commandText}>
              {active.command}
            </code>
          </div>
          <CopyButton
            targetId={cmdId}
            label={`Copy ${active.label} command`}
          />
        </div>

        <div className={styles.output} aria-label="Command output example">
          {active.output.map((line, idx) => (
            <div
              key={idx}
              className={`${styles.line} ${
                line.tone ? styles[`tone_${line.tone}`] : ""
              }`}
            >
              {line.text}
            </div>
          ))}
        </div>

        <p className={styles.caption}>{active.caption}</p>
      </div>
    </div>
  );
}
