# Quick Start

This guide walks you through creating a new AIR project, installing a native extension (`com.distriqt.IDFA`) along with its transitive dependencies, wiring the deployed files into your IDE, configuring extension parameters, generating your application descriptor, and writing your first lines of ActionScript.

The goal of `apm` is to simplify setting up and updating AIR applications—particularly mobile apps where native SDKs, permissions, and extensions evolve rapidly.

> **Prerequisite:** Make sure you have [[installed apm|Installation]] and can run `apm -version` in your terminal before starting.

## Initialise

Create a new project directory (or open an existing project created by your IDE) and navigate in your terminal to the project root—typically alongside your `src` directory. Run:

```shell
apm init
```

`apm` will prompt you for basic project details and create a `project.apm` file in the current directory:

```shell
$ apm init
Creating new project definition file
Application Identifier [com.my.app]: com.example.app
Application Name [My Application]: Example App
Application Version [1.0.0]: 1.0.0
```

Your directory now contains `project.apm`—a JSON file storing your project metadata, installed packages, versions, and configuration parameters. You rarely need to edit it manually, as `apm` commands keep it updated automatically.

> **Starting from scratch?** You can also bootstrap a complete runnable starter project (source files, app descriptor, and dependencies pre-configured) from a template using `apm init create <package>` or `apm init create github:<owner>/<repo>`. See [[Project Templates|Usage-Templates]] for details.

## Search

Find packages in the repository using `apm search <query>`:

```shell
apm search IDFA
```

This searches the AIR Package Repository and prints matching packages:

```shell
$ apm search IDFA
✓ Search complete
found [1] matching package(s) for search 'IDFA'
└──com.distriqt.IDFA@5.0.31   The IDFA extension gives you simple access to the advertising identifiers on Android and iOS.
```

## Install

Install a package (and all of its dependencies automatically) using `apm install`:

```shell
apm install com.distriqt.IDFA
```

`apm` resolves the full dependency graph, downloads and verifies each package, and deploys the files into your project:

```shell
$ apm install com.distriqt.IDFA
com.distriqt.IDFA@5.0.31
androidx.core@1.3.2
com.distriqt.playservices.AdsIdentifier@17.0.0
com.distriqt.playservices.Base@17.5.1
com.distriqt.Core@6.4.3
Installing package : com.distriqt.Core@6.4.3
✓ downloaded
✓ extracted
Installed package : com.distriqt.Core@6.4.3
Installing package : com.distriqt.IDFA@5.0.31
✓ downloaded
✓ extracted
Installed package : com.distriqt.IDFA@5.0.31
Installing package : com.distriqt.playservices.Base@17.5.1
✓ downloaded
✓ extracted
Installed package : com.distriqt.playservices.Base@17.5.1
Installing package : androidx.core@1.3.2
✓ downloaded
✓ extracted
Installed package : androidx.core@1.3.2
Installing package : com.distriqt.playservices.AdsIdentifier@17.0.0
✓ downloaded
✓ extracted
Installed package : com.distriqt.playservices.AdsIdentifier@17.0.0
✓ Deployed: com.distriqt.Core@6.4.3
✓ Deployed: com.distriqt.IDFA@5.0.31
✓ Deployed: com.distriqt.playservices.Base@17.5.1
✓ Deployed: androidx.core@1.3.2
✓ Deployed: com.distriqt.playservices.AdsIdentifier@17.0.0
```

Notice that `com.distriqt.IDFA` automatically pulled in its 4 required dependencies:

- `com.distriqt.Core`
- `androidx.core`
- `com.distriqt.playservices.Base`
- `com.distriqt.playservices.AdsIdentifier`

After installation, your project directory structure looks like this:

```text
.
├── apm_packages/
├── ane/
│   ├── androidx.core.ane
│   ├── com.distriqt.Core.ane
│   ├── com.distriqt.IDFA.ane
│   ├── com.distriqt.playservices.AdsIdentifier.ane
│   └── com.distriqt.playservices.Base.ane
├── project.apm
└── src/
    └── ExampleApp.as
```

### Understanding `apm_packages` & Deployed Folders

- **`apm_packages/`** is `apm`'s local package cache and metadata directory. Do not edit files inside it manually. Because it can always be recreated by running `apm install`, you should add `apm_packages/` to your `.gitignore` (and any team member cloning the repository simply runs `apm install` to restore all dependencies).
- **`ane/`** contains deployed AIR Native Extensions (`.ane`).
- **`libs/`** contains deployed compiled libraries (`.swc`), created when SWC packages are installed.
- **`libs_src/`** contains ActionScript source libraries, created when `src` packages are installed.
- **`assets/`** contains static assets required by packages, created only when needed.

## Add to Your IDE

Wire the deployed directories into your IDE build configuration:

- Add **`ane/`** as an extensions / native library directory;
- Add **`libs/`** as a library directory (for `.swc` packages, if present);
- Add **`libs_src/`** as a source directory (for ActionScript source packages, if present);
- Package the contents of **`assets/`** at the root of your application (if present).

For example, in **IntelliJ IDEA**, open **Project Structure → Modules → Dependencies** and add the `ane` folder as a dependency:

![Adding the apm ane directory in IntelliJ IDEA module settings](images/intellij-ane-dependency.png)

## Configure

Packages often declare configuration parameters—such as iOS usage strings, App IDs, or SDK options—that `apm` injects into your application descriptor.

List the current configuration parameters for your project:

```shell
$ apm project config
userTrackingUsageDescription=Allows us to deliver personalized ads for you.
```

To see what a parameter does and which package requires it, run `apm project config describe`:

```shell
$ apm project config describe
# [com.distriqt.IDFA]: Usage description presented on iOS when authorisation is requested
userTrackingUsageDescription=Allows us to deliver personalized ads for you. (required)
```

Update any parameter using `apm project config set <param> <value>`:

```shell
apm project config set userTrackingUsageDescription "Better advertising for you."
```

Confirm the updated value:

```shell
$ apm project config
userTrackingUsageDescription=Better advertising for you.
```

## Application Descriptor

After installing, updating, or configuring packages, generate your application descriptor so all Android manifest additions, iOS/macOS InfoAdditions and Entitlements, and `<extensionID>` entries are merged automatically:

```shell
$ apm generate app-descriptor
Android package name: air.com.example.app
✓ Android manifest merge
✓ iOS additions merge complete
✓ iOS entitlements merge complete
✓ App descriptor generated: src/ExampleApp-app.xml
```

> **Preserving existing descriptors:** If an application descriptor already exists at `src/ExampleApp-app.xml`, `apm` uses it as a template and only updates the managed sections (`id`, `versionNumber`, `manifestAdditions`, `InfoAdditions`, `Entitlements`, and `extensions`)—leaving custom sections like `<icons>` and `<initialWindow>` intact.

The generated `src/ExampleApp-app.xml` contains all merged permissions, providers, usage descriptions, and extension IDs:

```xml
<application xmlns="http://ns.adobe.com/air/application/33.1">
  <id>com.example.app</id>
  <versionNumber>1.0.0</versionNumber>
  <filename>ExampleApp</filename>
  <name>Example App</name>
  <initialWindow>
    <content>[]</content>
    <visible>true</visible>
    <fullScreen>false</fullScreen>
    <autoOrients>false</autoOrients>
    <renderMode>direct</renderMode>
  </initialWindow>
  <android>
    <manifestAdditions><![CDATA[<manifest android:installLocation="auto" >
  <uses-sdk android:minSdkVersion="19" android:targetSdkVersion="30"/>
  <!-- Required permission for App measurement to run. -->
  <uses-permission android:name="android.permission.INTERNET"/>
  <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE"/>
  <uses-permission android:name="android.permission.WAKE_LOCK"/>
  <uses-permission android:name="com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE"/>
  <!-- Required by older versions of Google Play services to create IID tokens -->
  <uses-permission android:name="com.google.android.c2dm.permission.RECEIVE"/>
  <application android:appComponentFactory="androidx.core.app.CoreComponentFactory">
    <provider android:name="androidx.lifecycle.ProcessLifecycleOwnerInitializer" android:authorities="air.com.example.app.lifecycle-process" android:exported="false" android:multiprocess="true"/>
    <provider android:name="androidx.startup.InitializationProvider" android:authorities="air.com.example.app.androidx-startup" android:exported="false"/>
    <receiver android:name="com.google.android.gms.measurement.AppMeasurementReceiver" android:enabled="true" android:exported="false"/>
    <service android:name="com.google.android.gms.measurement.AppMeasurementService" android:enabled="true" android:exported="false"/>
    <service android:name="com.google.android.gms.measurement.AppMeasurementJobService" android:enabled="true" android:exported="false" android:permission="android.permission.BIND_JOB_SERVICE"/>
    <activity android:name="com.google.android.gms.common.api.GoogleApiActivity" android:exported="false" android:theme="@android:style/Theme.Translucent.NoTitleBar"/>
    <meta-data android:name="com.google.android.gms.version" android:value="@integer/google_play_services_version"/>
    <service android:name="com.google.firebase.components.ComponentDiscoveryService" android:exported="false">
      <meta-data android:name="com.google.firebase.components:com.google.firebase.analytics.connector.internal.AnalyticsConnectorRegistrar" android:value="com.google.firebase.components.ComponentRegistrar"/>
    </service>
  </application>
</manifest>
]]></manifestAdditions>
    <containsVideo>true</containsVideo>
  </android>
  <iPhone>
    <InfoAdditions><![CDATA[
<key>NSUserTrackingUsageDescription</key>
<string>Better advertising for you.</string>]]></InfoAdditions>
    <Entitlements><![CDATA[
]]></Entitlements>
  </iPhone>
  <extensions>
    <extensionID>com.distriqt.IDFA</extensionID>
    <extensionID>androidx.core</extensionID>
    <extensionID>com.distriqt.playservices.Base</extensionID>
    <extensionID>com.distriqt.playservices.AdsIdentifier</extensionID>
    <extensionID>com.distriqt.Core</extensionID>
  </extensions>
</application>
```

## Get Coding

All the manual work of tracking down transitive dependencies, downloading ANEs, and merging platform manifests is reduced to two commands:

```shell
apm install com.distriqt.IDFA
apm generate app-descriptor
```

You can now open your IDE and start using the extension right away in ActionScript:

```actionscript
package
{
	import com.distriqt.extension.idfa.IDFA;
	import com.distriqt.extension.idfa.TrackingAuthorisationStatus;
	import com.distriqt.extension.idfa.events.IDFAEvent;
	import flash.display.Sprite;

	public class ExampleApp extends Sprite
	{
		public function ExampleApp()
		{
			IDFA.service.addEventListener( IDFAEvent.COMPLETE, idfaCompleteHandler );

			IDFA.service.requestAuthorisation(
				function ( status:String ):void {
					if (status == TrackingAuthorisationStatus.AUTHORISED)
					{
						IDFA.service.getIDFA();
					}
				}
			);
		}

		private function idfaCompleteHandler( event:IDFAEvent ):void
		{
			trace( "identifier: " + event.identifier );
			trace( "isLimitAdTrackingEnabled: " + event.isLimitAdTrackingEnabled );
		}
	}
}
```

## Next Steps

- Explore [[Project Templates|Usage-Templates]] to scaffold new AIR apps with `apm init create`.
- Learn about [[Build Types & Platform Filtering|Usage-ProjectsAndPackages#build-types]] for managing development vs. production builds.
- See [[Generate App Descriptor|Usage-Generate]] for custom Android, iOS, and macOS config overrides.
