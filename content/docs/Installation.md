# Installing APM

The AIR Package Manager (`apm`) is the AIR SDK package manager and allows management of AIR libraries and extensions along with a range of utilities that assist in creation of an AIR application. While not required, we highly recommend installing `apm` as it makes developing and updating AIR applications much easier.

`apm` runs via `adl` from your AIR SDK installation across **macOS**, **Windows**, and **Linux**.

## Prerequisites: AIR SDK

Make sure you have a recent release of the AIR SDK installed (at least AIR SDK `33.1.1.554`, though the latest HARMAN AIR SDK is recommended) and accessible from the command line. Confirm by running:

```shell
adt -version
```

This should output the version of your AIR SDK (for example `51.1.1.3`).

If `adt` is not recognized, follow the [AIR SDK getting started guide](https://airsdk.dev/docs/basics/getting-started) to install the AIR SDK and configure your environment first.

## Download

Download the latest compiled release of `apm` from [GitHub Releases](https://github.com/airsdk/apm/releases).

The compiled version of `apm` is provided as a `.zip` release asset. Download the zip and extract it to a permanent folder on your machine (we use `~/bin/air-tools`, but you can choose any location you prefer).

We will add this folder to your system `PATH` in the next step so `apm` is accessible from any terminal window.

## Environment Setup

Add the `AIR_HOME` and `AIR_TOOLS` environment variables and include them in your `PATH` so `apm` can locate the AIR SDK and run from anywhere.

### macOS and Linux

Open your terminal application and determine which shell you are using:

```shell
echo $0
```

This typically outputs `-zsh` on modern macOS or `-bash` on Linux and older macOS installations.

Open `~/.zshrc` (for zsh) or `~/.bashrc` (for bash) and add the following to the end, replacing the paths with your AIR SDK directory (`AIR_HOME`) and the extracted `apm` directory (`AIR_TOOLS`):

```shell
export AIR_HOME=/path/to/your/air/sdk
export AIR_TOOLS=/path/to/apmfolder

export PATH="${PATH}":"${AIR_HOME}/bin":"${AIR_TOOLS}"
```

Restart your terminal (or run `source ~/.zshrc` / `source ~/.bashrc`) for the changes to take effect.

### Windows

1. Open the **System Properties** dialog by searching for *"View advanced system settings"* in the Start menu (or right-click **This PC** → **Properties** → **Advanced system settings**).

![Windows System Properties dialog](images/windows_system_properties.png)

2. On the **Advanced** tab, click **Environment Variables…** to open the environment variables dialog:

![Windows Environment Variables dialog](images/windows_environment_variables.png)

> Note: These can be added as either user or system variables depending on your setup.

3. Add two environment variables:
   - `AIR_HOME` pointing to your AIR SDK folder;
   - `AIR_TOOLS` pointing to the folder where you extracted `apm`.

4. Select the `Path` variable, click **Edit**, and add two new entries:

```text
%AIR_HOME%\bin
%AIR_TOOLS%\
```

![Windows Path environment variable entries](images/windows_path_environment_variable.png)

> On Windows we highly recommend using [Windows Terminal](https://apps.microsoft.com/detail/9n0dx20hk701) for the best experience with `apm`, as it supports ANSI escape control characters and colours for progress indicators and clear command feedback.

## Verify Installation

Open a new terminal window and run `apm -version` to confirm `apm` is installed and available on your `PATH`:

```shell
$ apm -version
2.4.0
```

Once verified, continue to the [[Quick Start|Quick Start]] guide to initialise your first project and install your first package.
