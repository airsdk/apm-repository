Modern cross-platform mobile and desktop development relies on standardized package management and configuration merging (`npm`, `gradle`, `mvn`, `pip`, `swift package`, `haxelib`) so teams can adopt libraries, keep builds reproducible, and track platform updates without manual file wrangling.

The **AIR Package Manager (`apm`)** brings those same open standards to the Adobe / HARMAN AIR ecosystem—covering ActionScript libraries (`swc`, `src`), Native Extensions (`ane`), starter project templates (`template`), application descriptor generation, and AIR SDK installation from a single declarative `project.apm` file.

---

## Zero Runtime Footprint

`apm` is strictly a **build-time command-line tool**. It runs on developer machines and CI/CD runners—never inside your compiled app or on users' devices.

- **0 bytes added to your binary** — nothing from `apm` is compiled into your APK, AAB, IPA, or desktop executable.
- **0 ms startup overhead & zero background activity** — your app's size and runtime performance depend solely on the packages and SDKs you choose to ship.
- **Identical output for standalone packages** — installing a single-file, zero-dependency ANE or pure ActionScript SWC with `apm install` produces the exact same build artifact as copying that file manually, while adding version pinning, SHA-256 verification, clean Git history, and automated updates.

---

## Install-Time Safety Alongside Android Gradle

Modern HARMAN AIR supports Gradle dependencies (`<gradle><dependencies>`) when packaging Android apps. `apm` is designed to work cleanly alongside Gradle—and solves the large set of build and cross-platform problems that Android Gradle does not address.

### Why Install-Time Version Resolution Matters

When an app combines multiple native extensions that share underlying Android libraries (such as AndroidX, Google Play Services, Firebase, or Kotlin), two failure modes arise:

1. **Duplicate classes or symbols** when libraries are bundled inconsistently across extensions.
2. **Silent runtime version skew** — by default, Gradle resolves conflicting transitive versions silently ("highest version wins"). If one extension was compiled against library `1.x` and another pulls `2.x` with a breaking API change, packaging can succeed while crashing at runtime with `NoSuchMethodError` or `IncompatibleClassChangeError`.

Modeling shared dependencies explicitly through `apm` allows incompatible versions to be caught deterministically at **install time** rather than surfacing on users' devices. At the same time, as AIR's Gradle pipeline has matured, extensions can progressively adopt extension-internal Gradle dependencies while `apm` preserves backwards compatibility for existing production projects and CI workflows.

### What APM Covers Beyond Android Gradle

| Capability | Android Gradle | `apm` |
| --- | --- | --- |
| Android Maven transitive artifacts | Yes | Works seamlessly alongside Gradle |
| iOS, macOS, Windows, Linux & tvOS packages | No | Yes — all 6 AIR platforms |
| ActionScript `swc` & `src` libraries | No | Yes |
| Project scaffolding (`apm init create`) | No | Yes — templates & GitHub repos |
| Automated `app.xml` merging (Android, iOS & macOS) | Partial (Android only) | Yes — manifests, `InfoAdditions`, entitlements & extension IDs |
| Clean Git repos (no binary `.ane`/`.swc` blobs) | No | Yes — commit `project.apm`, run `apm install` |
| Opt-in update discovery (`apm outdated` / `apm update`) | No | Yes — pinned immutable versions |
| HARMAN AIR SDK installation (`apm airsdk`) | No | Yes |

---

## Designed for Real Multi-Extension Apps

Production AIR applications rarely ship just a single native feature—they typically combine push notifications, in-app purchases, authentication, deep linking, media, analytics, and platform UI inside the same app. That creates two engineering challenges that manual file copying cannot solve:

### 1. Build-Time Consistency & Automated Descriptors

Every OS release brings new manifest and privacy requirements (Android `android:exported`, foreground service types, notification permissions; iOS usage descriptions, URL schemes, associated domains, and entitlements). Hand-editing 100+ lines of XML across multiple build variants invites subtle copy-paste errors.

With `apm generate app-descriptor`, your project declares concise values in `project.apm`, and `apm` deterministically merges every installed package's `<extensionID>`, `<manifestAdditions>`, `<InfoAdditions>`, and `<Entitlements>`—including per-environment overrides via [[Projects & Packages|Usage-ProjectsAndPackages#build-types]].

### 2. Clean Runtime Coexistence & Shared Core Foundations

Mobile operating systems expose single-instance application entry points—such as **one `UIApplicationDelegate` on iOS** and **one primary `Activity` lifecycle on Android**. Push tokens, OAuth `openURL` callbacks, Universal Links, and app lifecycle transitions all pass through those single hooks.

When multiple independent extensions each attempt to hook or swizzle OS singletons on their own, initialization order becomes fragile and callbacks can be silently dropped. Modular extension suites often rely on a shared **Core** package to solve this cleanly:

- **Unified event & delegate bus** — hooks the native app delegate once and dispatches events safely to every registered extension.
- **Centralized native logging** — consistent log levels and diagnostics across platforms.
- **Shared native primitives** — avoids duplicating common bridge utilities into every `.ane`.

`apm` works equally well whether a publisher ships a **single-file, zero-dependency ANE**, a **pure ActionScript SWC**, or a **modular Core-based extension suite**.

---

## Clean Git Repositories & Reproducible CI/CD

Checking megabytes of binary `.ane` and `.swc` files into Git bloats repository history, slows clones, and makes dependency diffs unreadable. With `apm`:

1. **Commit `project.apm`** (a small, readable JSON file pinning exact versions).
2. **Ignore deployed binaries** (`ane/`, `libs/`, `apm_packages/`) in `.gitignore`.
3. **Reproduce identical builds** on any teammate's machine or CI runner:

```bash
apm install
apm generate app-descriptor
```

Every package version published to `repository.airsdk.dev` is **immutable** and verified with **SHA-256 checksums**. Your builds never change until you inspect available updates with `apm outdated` and choose to run `apm update`.

---

## Open Source & Open to Every Publisher

`airsdk/apm` is open source under the **MIT License** and built for the entire AIR community. Any developer or organization can:

- Install open-source libraries, community ANEs, and commercial extensions side by side.
- Publish standalone ANEs, modular extension suites, pure ActionScript libraries, or starter templates using [[Creating & Publishing Packages|Usage-CreatingPackages]].
- Host private or internal repositories by configuring `APM_REPOSITORY` (see [[Package Repository|PackageRepository]]).
