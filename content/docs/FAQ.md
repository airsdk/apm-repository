Answers to common questions about how `apm` works, runtime impact, Android Gradle compatibility, modular extension architectures, CI/CD workflows, and publishing.

---

## Runtime & Performance

### Does APM add any size, startup time, or background activity to my app?

**No.** `apm` runs strictly during development and CI builds. Zero bytes from `apm` are bundled into your app binary or executed on a user's device.

Installing a package with `apm install` produces the exact same runtime footprint as copying that `.ane` or `.swc` file manually. App size and startup time depend solely on the specific libraries and native SDKs you choose to include in your project.

---

## Android Gradle & Cross-Platform Support

### If modern AIR uses Gradle on Android, why use APM?

Gradle helps resolve Android Maven dependencies during Android packaging, and `apm` works right alongside it—including as extensions transition Android libraries to internal Gradle dependencies while keeping existing apps backwards-compatible.

Beyond Android Gradle, `apm` handles the rest of your AIR project lifecycle:

- **All platforms, not just Android** — manages iOS, macOS, Windows, Linux, and tvOS extensions where Android Gradle does not apply.
- **ActionScript libraries & templates** — installs `swc` and `src` packages and scaffolds apps with `apm init create`.
- **Install-time conflict checks** — catches incompatible dependency versions before packaging rather than letting silent version overrides fail at runtime.
- **Automated `app.xml` merging** — merges Android manifests, iOS & macOS `InfoAdditions`, `Entitlements`, and `<extensionID>` lists automatically via `apm generate app-descriptor`.
- **Git hygiene & CI reproducibility** — keeps binary `.ane`/`.swc` files out of version control and verifies downloads with SHA-256 checksums.
- **AIR SDK management** — lists and installs HARMAN AIR SDK versions via `apm airsdk`.

---

## Modular Extensions & Dependencies

### Why do some extension suites use a shared Core package or modular dependency packages?

Two reasons: **runtime coordination** and **build-time safety**.

1. **Shared OS Hooks & Diagnostics:** Mobile operating systems expose single entry points such as iOS's `UIApplicationDelegate` and Android's main `Activity`. A shared Core package provides a centralized delegation bus so multiple extensions (push notifications, sign-in, deep linking, billing) can safely receive system callbacks without swizzling collisions—along with centralized native logging and shared cross-platform bridge utilities that avoid code duplication.
2. **Preventing Linker & Version Conflicts:** When multiple extensions depend on the same underlying platform SDK (such as Google Play Services, Firebase, AndroidX, or shared iOS frameworks), versioned dependencies prevent duplicate-class / duplicate-symbol build failures and catch incompatible SDK versions at install time rather than risking silent runtime crashes.

### Does APM support standalone, zero-dependency ANEs and pure ActionScript libraries?

**Yes.** Package authors can publish self-contained single-file ANEs, pure `.swc` libraries, or ActionScript source packages with zero external dependencies. Running `apm install` downloads only what the package declares—nothing more.

Packages with no dependencies are marked directly on the repository and in their **Dependencies** tab.

---

## Stability, Updates & CI/CD

### Will APM force unexpected updates or break working builds?

**Never.** Every version published to `repository.airsdk.dev` is **immutable** (see the [Repository Policy](/policy#purpose)), and `project.apm` pins the exact versions your project uses.

Nothing changes in your project until you explicitly check for updates and apply them on your own schedule:

```bash
# Inspect available updates without modifying your project
apm outdated

# Apply updates when you are ready
apm update
```

### How does APM work with Git and CI/CD pipelines?

Instead of committing megabytes of binary `.ane` and `.swc` files to Git, commit your `project.apm` file and add your deployed output directories (`ane/`, `libs/`, `apm_packages/`) to `.gitignore`.

In CI (GitHub Actions, GitLab CI, Jenkins, etc.), restore the exact pinned packages and generate your descriptor before compiling:

```bash
apm install
apm -b production generate app-descriptor
```

If your project uses private or licensed packages hosted on private GitHub repositories, provide a read-only token via `apm config set github_token <token>` or environment configuration (see [[CLI Usage & Authentication|Usage]]).

---

## Openness & Publishing

### Is APM open source and vendor-neutral?

**Yes.** Both the [`apm` CLI](https://github.com/airsdk/apm) and the [`apm-repository`](https://github.com/airsdk/apm-repository) server are open source under the **MIT License**.

Any individual developer, open-source maintainer, or commercial vendor can publish ANE, SWC, ActionScript source, or project template packages to `repository.airsdk.dev`.

### Can I publish my own packages or use a private repository?

**Yes.** Use `apm create`, `apm build`, and `apm publish` to package and publish your own libraries—whether free open-source or commercially licensed. See [[Creating & Publishing Packages|Usage-CreatingPackages]] for the full walkthrough.

Organizations that want to host internal packages privately can run their own repository server and point `apm` at it with the `APM_REPOSITORY` environment variable (see [[Package Repository|PackageRepository]]).
