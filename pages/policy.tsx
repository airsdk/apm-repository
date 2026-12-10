import Link from "next/link";
import Layout from "components/layout/Layout";
import styles from "./policy.module.css";

export default function PolicyPage() {
  return (
    <Layout
      title="Repository Policy"
      description="Publishing, identifier naming, content, and copyright policies for the AIR Package Repository."
    >
      <div className={`pageContainer ${styles.wrapper}`}>
        <article className={styles.article}>
          <header className={styles.header}>
            <span className={styles.kicker}>Governance &amp; Trust</span>
            <h1 className={styles.title}>AIR Package Repository Policy</h1>
            <p className={styles.lead}>
              Guidelines governing package publication, identifier naming,
              allowed content, and copyright enforcement on{" "}
              <code>repository.airsdk.dev</code>.
            </p>
          </header>

          <div className="prose">
            <h2 id="purpose">Purpose &amp; Immutability</h2>
            <p>
              This site facilitates the sharing via publication of AIR packages
              via{" "}
              <Link href="/docs">
                <code>apm</code>
              </Link>
              . It is central to this service that consumers of packages can
              trust that their dependencies do not suddenly disappear.{" "}
              <strong>
                Thus, once a package has been published it cannot be unpublished
                or deleted.
              </strong>{" "}
              This applies to all versions of a published package. If something
              has been published that is no longer relevant or maintained, as a
              publisher, you can mark the package as{" "}
              <code>discontinued</code>, which removes it from default searches
              while keeping it available to projects that already depend on it.
            </p>
            <p>
              We do grant exceptions to this policy at the discretion of the
              repository moderators. To request an exception, email{" "}
              <a href="mailto:distriqt@distriqt.com">distriqt@distriqt.com</a>{" "}
              outlining your issue and why the package should be removed. For
              example:
            </p>
            <ul>
              <li>
                If you publish a package by mistake and contact the moderators
                quickly, the moderators will check that no widespread usage of
                the package has begun and may remove the package.
              </li>
              <li>
                If a package violates the Naming, Content, or Copyright policies
                below, and a user files a moderation request.
              </li>
            </ul>

            <h2 id="naming">Identifier Naming Policy</h2>
            <p>
              The package identifier plays an essential role in the ecosystem
              and must be unique. When a developer installs your package they
              reference it by this unique identifier.
            </p>

            <h3>Squatting</h3>
            <p>
              Packages may not be published solely to reserve an identifier for
              future use. A package is considered to be name squatting if it
              contains no code or libraries that serve a useful purpose. We rely
              on the community and moderators to identify name squatting. If you
              believe a package is name squatting:
            </p>
            <ul>
              <li>
                Contact the publisher (via email) as shown on the site and copy{" "}
                <a href="mailto:distriqt@distriqt.com">distriqt@distriqt.com</a>
                .
              </li>
              <li>
                Politely ask the publisher to explain their intended purpose.
              </li>
              <li>
                If the publisher does not respond, forward the thread to{" "}
                <a href="mailto:distriqt@distriqt.com">distriqt@distriqt.com</a>{" "}
                and a moderator will review.
              </li>
            </ul>

            <h3>Trademark Infringement</h3>
            <p>
              We respect trademarks and other proprietary rights and prohibit
              intellectual property infringement. Publishers are solely
              responsible for the packages and package names they use. We are
              not in a position to mediate disputes and encourage owners to
              resolve disputes directly with publishers by contacting them.
            </p>

            <h2 id="content">Content Policy</h2>
            <p>
              This repository is intended to enable developers to share AIR
              packages with other developers. Packages are expected to contain
              AIR libraries (ANE/SWC), ActionScript source code, project
              templates, and assets (images, audio, etc.) directly related to
              the functionality of the package. Any other content is not allowed
              and may be subject to moderation at the discretion of the
              moderators and may result in the unpublishing of a package.
            </p>

            <h2 id="copyright">Copyright Policy</h2>
            <p>
              We respect the rights of copyright holders, and we do not allow
              packages or package names that are unauthorized to use copyrighted
              content. If you have a complaint about a copyright infringement,
              email the moderators at{" "}
              <a href="mailto:distriqt@distriqt.com">distriqt@distriqt.com</a>.
              Include the name and role of the person initiating the complaint
              and details around the infringement (including description, URLs,
              and examples).
            </p>
          </div>
        </article>
      </div>
    </Layout>
  );
}
