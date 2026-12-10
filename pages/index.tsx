import type { GetStaticProps } from "next";
import Link from "next/link";
import Layout from "components/layout/Layout";
import SearchBar from "components/search/SearchBar";
import WorkflowShowcase from "components/home/WorkflowShowcase";
import PackageIcon from "components/packages/PackageIcon";
import {
  getRepositoryHighlights,
  type RepositoryHighlights,
} from "lib/server/packages";
import styles from "./index.module.css";

interface HomePageProps {
  highlights: RepositoryHighlights;
}

const quickQueries = [
  { label: "Starling", href: "/packages?q=starling" },
  { label: "Adverts", href: "/packages?q=adverts" },
  { label: "Firebase", href: "/packages?q=firebase" },
  { label: "Push Notifications", href: "/packages?q=push" },
  { label: "Templates", href: "/packages?type=template" },
];

const features = [
  {
    title: "Install-Time Conflict Detection",
    desc: "Install standalone single-file ANEs, pure ActionScript SWCs, Gradle-backed Android extensions, or modular suites. SemVer checks catch version mismatches up front instead of letting silent overrides fail at runtime.",
    href: "/docs/projects-and-packages",
    cta: "Package management →",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16.5 9.4 7.55 4.24" />
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.29 7 12 12 20.71 7" />
        <line x1="12" x2="12" y1="22" y2="12" />
      </svg>
    ),
  },
  {
    title: "App Descriptor Generation",
    desc: "Stop hand-maintaining 100+ lines of brittle XML across OS updates. Generate your AIR application descriptor with merged Android manifests, iOS & macOS InfoAdditions, Entitlements, Gradle settings, and extension IDs.",
    href: "/docs/generate",
    cta: "Descriptor merging →",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
        <path d="m10 13-2 2 2 2" />
        <path d="m14 17 2-2-2-2" />
      </svg>
    ),
  },
  {
    title: "Instant Project Templates",
    desc: "Scaffold complete AIR apps in seconds with apm init create from the repository, local .airpackage files, or any GitHub repository—complete with {{placeholder}} expansion.",
    href: "/docs/templates",
    cta: "Explore templates →",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
        <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
        <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
      </svg>
    ),
  },
  {
    title: "Build Types & Platform Filtering",
    desc: "Define development, staging, and production overrides in one project.apm file, and filter deployed ANEs and assets to only your target platforms (iOS, Android, macOS, Windows, Linux).",
    href: "/docs/projects-and-packages#build-types",
    cta: "Build variants →",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="4" x2="4" y1="21" y2="14" />
        <line x1="4" x2="4" y1="10" y2="3" />
        <line x1="12" x2="12" y1="21" y2="12" />
        <line x1="12" x2="12" y1="8" y2="3" />
        <line x1="20" x2="20" y1="21" y2="16" />
        <line x1="20" x2="20" y1="12" y2="3" />
        <line x1="2" x2="6" y1="14" y2="14" />
        <line x1="10" x2="14" y1="8" y2="8" />
        <line x1="18" x2="22" y1="16" y2="16" />
      </svg>
    ),
  },
  {
    title: "Pinned Versions & Safe Updates",
    desc: "Every published release is immutable and verified with SHA-256 checksums. Pin exact versions in project.apm, inspect changes with apm outdated, and upgrade strictly on your schedule with apm update.",
    href: "/docs/versioning",
    cta: "Versioning & updates →",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
  {
    title: "Clean Git & Open Publishing",
    desc: "Keep binary .ane and .swc files out of Git for fast clones and reproducible CI builds. Licensed under MIT—bundle .airpackage releases with apm build and use open-source, commercial, or private repositories side by side.",
    href: "/docs/creating-packages",
    cta: "Publish a package →",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
];

const architecturePillars = [
  {
    badge: "0 Bytes in Your App",
    title: "Zero Runtime Footprint",
    desc: "APM runs strictly on developer machines and CI runners—never on users' devices. Nothing from APM is packaged into your binary, adds startup latency, or runs background activity. Installing a single-file ANE with apm produces the exact same runtime output as copying it manually.",
  },
  {
    badge: "Android, iOS, Desktop & SWC",
    title: "Works With Gradle & Beyond",
    desc: "Android Gradle resolves Maven artifacts on one platform, and APM works right alongside it as extensions adopt modern Gradle dependencies without breaking existing apps. Across Android, iOS, macOS, Windows, and ActionScript SWCs, APM handles version pinning, install-time conflict checks, clean Git repos, and automated app.xml generation.",
  },
  {
    badge: "Coexistence at Scale",
    title: "Safe Multi-Extension Foundations",
    desc: "Production apps combine push notifications, billing, sign-in, deep links, media, and analytics in one binary. Modular architectures and shared Core foundations let extensions safely share single-instance OS hooks (like iOS UIApplicationDelegate and Android Activity lifecycles), centralized native logging, and common native utilities without colliding.",
  },
];

const faqItems = [
  {
    question: "Does APM add any size, startup time, or background activity to my app?",
    answer:
      "No. APM runs strictly during development and CI builds. Zero bytes from APM are bundled into your compiled app or executed on a user's device. Installing a package with apm install produces the exact same runtime footprint as copying the file manually.",
  },
  {
    question: "If modern AIR uses Gradle on Android, why use APM?",
    answer:
      "Gradle helps resolve Android Maven dependencies during packaging, and APM works alongside it—including as extensions transition Android libraries to internal Gradle dependencies while preserving backwards compatibility. Beyond Android Gradle, APM handles discovering and pinning ANE and ActionScript SWC versions, managing iOS/macOS/Windows packages where Gradle does not apply, keeping binary files out of Git, catching cross-extension version conflicts before runtime, and generating your app.xml descriptor automatically.",
  },
  {
    question: "Why do some extension suites use a shared Core package or modular dependency packages?",
    answer:
      "Two reasons: coordination and safety. Mobile OSes expose single entry points such as iOS's UIApplicationDelegate and Android's main Activity—a shared Core provides a unified delegation bus so push notifications, sign-in, and deep links coexist without colliding, plus centralized logging and shared native utilities. Modular versioned dependencies prevent duplicate-class or duplicate-symbol linker errors and catch incompatible SDK versions at install time rather than risking silent runtime crashes.",
  },
  {
    question: "Does APM support standalone, zero-dependency ANEs and pure ActionScript libraries?",
    answer:
      "Yes. Package authors can publish self-contained single-file ANEs, pure .swc libraries, or ActionScript source packages with zero extra dependencies. Running apm install fetches only what the package declares—nothing more.",
  },
  {
    question: "Will APM force unexpected updates or break working builds?",
    answer:
      "Never. Every version published to the repository is immutable, and project.apm pins the exact versions your project uses. Nothing changes until you explicitly inspect available updates with apm outdated and choose to run apm update.",
  },
  {
    question: "Is APM open source and vendor-neutral?",
    answer:
      "Yes. airsdk/apm is open source under the MIT License. Any developer or organization can publish free open-source or commercial AIR packages to the public repository, or point APM_REPOSITORY at private internal repositories.",
  },
];

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export default function HomePage({ highlights }: HomePageProps) {
  return (
    <Layout home>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className={`pageContainer ${styles.heroInner}`}>
          <div className={styles.heroCopy}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span>AIR Package Manager &amp; Repository</span>
              <span className={styles.eyebrowSep} aria-hidden="true">·</span>
              <Link href="/docs/templates" className={styles.eyebrowLink}>
                New: Project Templates →
              </Link>
            </div>

            <h1 className={styles.heroTitle}>
              Modern package management for{" "}
              <span className={styles.heroAccent}>AIR applications</span>.
            </h1>

            <p className={styles.heroLead}>
              Discover and install ANEs, SWCs, ActionScript source libraries,
              and project templates from one repository. Let <code>apm</code>{" "}
              resolve dependencies, manage build variants, and merge Android
              manifests &amp; iOS/macOS plists automatically.
            </p>

            <div className={styles.heroSearch}>
              <SearchBar variant="hero" />
              <div className={styles.quickRow} aria-label="Popular searches">
                <span className={styles.quickLabel}>Try:</span>
                {quickQueries.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={styles.quickChip}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link href="/packages?page=1" className={styles.quickAll}>
                  Browse all →
                </Link>
              </div>
            </div>

            <div className={styles.heroActions}>
              <Link href="/docs/installation" className={styles.btnPrimary}>
                Install APM
              </Link>
              <Link href="/docs/quick-start" className={styles.btnSecondary}>
                Quick Start Guide
              </Link>
              <Link href="/docs" className={styles.btnGhost}>
                Full Documentation
              </Link>
            </div>
          </div>

          <div className={styles.heroDemo}>
            <WorkflowShowcase />
          </div>
        </div>
      </section>

      {/* Ecosystem Metrics / Trust Bar */}
      <section className={styles.statsStrip} aria-label="Ecosystem highlights">
        <div className={`pageContainer ${styles.statsGrid}`}>
          <div className={styles.statItem}>
            <span className={styles.statValue}>
              {highlights.totalPackages > 0
                ? `${highlights.totalPackages}+`
                : "ANEs & SWCs"}
            </span>
            <span className={styles.statLabel}>Published AIR Packages</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>
              {highlights.totalDownloads > 0
                ? `${formatNumber(highlights.totalDownloads)}+`
                : "SemVer"}
            </span>
            <span className={styles.statLabel}>
              {highlights.totalDownloads > 0
                ? "Repository Downloads"
                : "Dependency Resolution"}
            </span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>6 Platforms</span>
            <span className={styles.statLabel}>
              iOS · Android · macOS · Windows · Linux · tvOS
            </span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>0 B Overhead</span>
            <span className={styles.statLabel}>
              Build-time CLI only · MIT open source
            </span>
          </div>
        </div>
      </section>

      {/* Power of APM — Feature Grid */}
      <section className={styles.section}>
        <div className="pageContainer">
          <div className={styles.sectionHeader}>
            <span className={styles.sectionKicker}>Why APM</span>
            <h2 className={styles.sectionTitle}>
              Everything you need to build and ship modern AIR apps
            </h2>
            <p className={styles.sectionLead}>
              Built on convention-over-configuration, <code>apm</code> brings
              the ergonomics of <code>npm</code> and <code>gradle</code> to the
              AIR SDK ecosystem.
            </p>
          </div>

          <div className={styles.featureGrid}>
            {features.map((f) => (
              <div key={f.title} className={styles.featureCard}>
                <div className={styles.featureIcon}>{f.icon}</div>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.desc}</p>
                <Link href={f.href} className={styles.featureLink}>
                  {f.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Declarative Project -> Automated Descriptor Showcase */}
      <section className={`${styles.section} ${styles.sectionSubtle}`}>
        <div className="pageContainer">
          <div className={styles.sectionHeader}>
            <span className={styles.sectionKicker}>Convention over configuration</span>
            <h2 className={styles.sectionTitle}>
              One clean project file. Zero XML copy-pasting.
            </h2>
            <p className={styles.sectionLead}>
              Declare your dependencies, target platforms, and configuration
              parameters in <code>project.apm</code>—then let{" "}
              <code>apm generate app-descriptor</code> assemble a valid,
              conflict-free application descriptor every time you install or
              update an extension.
            </p>
          </div>

          <div className={styles.compareGrid}>
            <div className={styles.codePanel}>
              <div className={styles.codePanelHeader}>
                <span className={styles.codePanelBadge}>Input</span>
                <span className={styles.codePanelFile}>project.apm</span>
              </div>
              <pre className={styles.codePanelBody} tabIndex={0}>
                <code>{`{
  "identifier": "com.acme.galaxy",
  "name": "Galaxy Runner",
  "version": "1.2.0",
  "platforms": ["android", "ios"],
  "platformConfigurations": {
    "android": { "gradleVersion": "9.2" },
    "ios": { "deploymentTarget": "14.0" }
  },
  "dependencies": [
    { "id": "starling", "version": "2.7.0" },
    { "id": "com.distriqt.IDFA", "version": "5.0.31" }
  ],
  "configuration": {
    "userTrackingUsageDescription": {
      "value": "Deliver relevant rewards & ads."
    }
  }
}`}</code>
              </pre>
            </div>

            <div className={styles.compareArrow} aria-hidden="true">
              <div className={styles.arrowBadge}>
                <code>apm generate app-descriptor</code>
              </div>
            </div>

            <div className={styles.codePanel}>
              <div className={styles.codePanelHeader}>
                <span className={`${styles.codePanelBadge} ${styles.badgeGreen}`}>
                  Generated
                </span>
                <span className={styles.codePanelFile}>src/GalaxyRunner-app.xml</span>
              </div>
              <pre className={styles.codePanelBody} tabIndex={0}>
                <code>{`<application xmlns="http://ns.adobe.com/air/application/51.1">
  <id>com.acme.galaxy</id>
  <versionNumber>1.2.0</versionNumber>
  <android>
    <gradleVersion>9.2</gradleVersion>
    <manifestAdditions><![CDATA[
      <!-- Auto-merged permissions, providers & services -->
      <uses-permission android:name="android.permission.INTERNET"/>
      <provider android:authorities="air.com.acme.galaxy.androidx-startup" .../>
    ]]></manifestAdditions>
  </android>
  <iPhone>
    <InfoAdditions><![CDATA[
      <key>MinimumOSVersion</key><string>14.0</string>
      <key>NSUserTrackingUsageDescription</key>
      <string>Deliver relevant rewards &amp; ads.</string>
    ]]></InfoAdditions>
  </iPhone>
  <extensions>
    <extensionID>com.distriqt.IDFA</extensionID>
    <extensionID>com.distriqt.Core</extensionID>
    <extensionID>androidx.core</extensionID>
  </extensions>
</application>`}</code>
              </pre>
            </div>
          </div>

          <p className={styles.compareNote}>
            Keep binary <code>.ane</code> and <code>.swc</code> files out of
            Git—commit your concise <code>project.apm</code> and reproduce
            identical builds across teammates and CI runners with{" "}
            <code>apm install &amp;&amp; apm generate app-descriptor</code>.
          </p>
        </div>
      </section>

      {/* Architecture & Reliability Section */}
      <section className={styles.section} aria-labelledby="architecture-heading">
        <div className="pageContainer">
          <div className={styles.sectionHeader}>
            <span className={styles.sectionKicker}>
              Architecture &amp; Reliability
            </span>
            <h2 id="architecture-heading" className={styles.sectionTitle}>
              Designed for real multi-extension apps
            </h2>
            <p className={styles.sectionLead}>
              Whether you ship a single zero-dependency extension or a full
              production app combining push notifications, billing, sign-in, and
              platform UI, <code>apm</code> keeps builds predictable from
              development through App Store and Google Play release.
            </p>
          </div>

          <div className={styles.archGrid}>
            {architecturePillars.map((pillar) => (
              <div key={pillar.title} className={styles.archCard}>
                <span className={styles.archBadge}>{pillar.badge}</span>
                <h3 className={styles.archTitle}>{pillar.title}</h3>
                <p className={styles.archDesc}>{pillar.desc}</p>
              </div>
            ))}
          </div>

          <div className={styles.archFooter}>
            <Link href="/docs/concept" className={styles.featureLink}>
              Read the Concept &amp; Architecture guide →
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Packages Spotlight (Live from DB when available) */}
      {highlights.popularPackages.length > 0 && (
        <section className={`${styles.section} ${styles.sectionSubtle}`}>
          <div className="pageContainer">
            <div className={styles.spotlightHeader}>
              <div>
                <span className={styles.sectionKicker}>Package Repository</span>
                <h2 className={styles.sectionTitle}>Popular AIR Packages</h2>
              </div>
              <Link href="/packages?page=1" className={styles.viewAllLink}>
                Explore all {highlights.totalPackages} packages →
              </Link>
            </div>

            <div className={styles.packageGrid}>
              {highlights.popularPackages.map((pkg) => {
                const latest = pkg.versions?.[0];
                return (
                  <Link
                    key={pkg.identifier}
                    href={`/packages/${pkg.identifier}`}
                    className={styles.packageCard}
                  >
                    <div className={styles.packageCardTop}>
                      <div className={styles.packageCardIdentity}>
                        <PackageIcon type={pkg.type} />
                        <div className={styles.packageCardNames}>
                          <h3 className={styles.packageCardTitle}>{pkg.name}</h3>
                          <span className={styles.packageCardId}>
                            {pkg.identifier}
                          </span>
                        </div>
                      </div>
                      <span className="typeBadge" data-type={pkg.type}>
                        {pkg.type}
                      </span>
                    </div>

                    <p className={styles.packageCardDesc}>
                      {pkg.description || "AIR package available via apm."}
                    </p>

                    <div className={styles.packageCardFoot}>
                      {latest && (
                        <span className={styles.packageCardVer}>
                          v{latest.version}
                        </span>
                      )}
                      {pkg.publisher?.name && (
                        <span className={styles.packageCardPub}>
                          by {pkg.publisher.name}
                        </span>
                      )}
                      {pkg.analytics && pkg.analytics.downloads > 0 && (
                        <span className={styles.packageCardDownloads}>
                          ↓ {formatNumber(pkg.analytics.downloads)}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            {highlights.templates.length > 0 && (
              <div className={styles.templatesBlock}>
                <div className={styles.spotlightHeader}>
                  <div>
                    <span className={styles.sectionKicker}>Starter Templates</span>
                    <h2 className={styles.sectionTitle}>
                      Start fast with <code>apm init create</code>
                    </h2>
                  </div>
                  <Link
                    href="/packages?type=template"
                    className={styles.viewAllLink}
                  >
                    Browse all templates →
                  </Link>
                </div>

                <div className={styles.templateGrid}>
                  {highlights.templates.map((tpl) => (
                    <Link
                      key={tpl.identifier}
                      href={`/packages/${tpl.identifier}`}
                      className={styles.packageCard}
                    >
                      <div className={styles.packageCardTop}>
                        <div className={styles.packageCardIdentity}>
                          <PackageIcon type="template" />
                          <div className={styles.packageCardNames}>
                            <h3 className={styles.packageCardTitle}>
                              {tpl.name}
                            </h3>
                            <span className={styles.packageCardId}>
                              {tpl.identifier}
                            </span>
                          </div>
                        </div>
                        <span className="typeBadge" data-type="template">
                          template
                        </span>
                      </div>
                      <p className={styles.packageCardDesc}>
                        {tpl.description}
                      </p>
                      <code className={styles.templateCmd}>
                        apm init create {tpl.identifier}
                      </code>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Frequently Asked Questions */}
      <section className={styles.section} aria-labelledby="faq-heading">
        <div className="pageContainer">
          <div className={styles.faqHeader}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionKicker}>FAQ</span>
              <h2 id="faq-heading" className={styles.sectionTitle}>
                Common questions about APM
              </h2>
              <p className={styles.sectionLead}>
                How <code>apm</code> works with runtime footprints, Android
                Gradle, modular extension suites, and reproducible builds.
              </p>
            </div>
            <Link href="/docs/faq" className={styles.viewAllLink}>
              Full FAQ &amp; CI guide →
            </Link>
          </div>

          <div className={styles.faqList}>
            {faqItems.map((item) => (
              <details key={item.question} className={styles.faqItem}>
                <summary className={styles.faqSummary}>{item.question}</summary>
                <div className={styles.faqAnswer}>
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className={styles.ctaSection}>
        <div className="pageContainer">
          <div className={styles.ctaCard}>
            <div className={styles.ctaContent}>
              <h2 className={styles.ctaTitle}>
                Ready to supercharge your AIR workflow?
              </h2>
              <p className={styles.ctaText}>
                Install <code>apm</code> in two minutes, explore the complete
                CLI documentation, or package and publish your own ANEs and SWCs
                for the AIR community.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <Link href="/docs/installation" className={styles.btnPrimary}>
                Get Started with APM
              </Link>
              <Link href="/docs/creating-packages" className={styles.btnDarkOutline}>
                Publish a Package
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<HomePageProps> = async () => {
  const highlights = await getRepositoryHighlights();
  return {
    props: { highlights },
    revalidate: highlights.totalPackages > 0 ? 300 : 10,
  };
};
