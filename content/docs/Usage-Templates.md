# Project Templates (`apm init create`)

`apm init create` bootstraps a new AIR application from a starter template. Templates can come from the APM repository, a local `.airpackage` file, or a GitHub repository.

Once a template is used to initialise a project, **the template itself is not stored in `project.apm` or `apm_packages/`** — it is only used to scaffold the starting files and install the project's declared dependencies.

---

## Finding Templates

Template packages use `"type": "template"` in the APM repository. They are excluded from default `apm search` queries so they don't mix with installable libraries (`ane`, `swc`, `src`).

To list or search available templates in the repository, pass `--type template`:

```shell
# List all published templates
apm search --type template

# Search templates matching a keyword
apm search starling --type template
```

---

## Initialising a Project from a Template

Run `apm init create` inside an empty (or target) project directory. No existing `project.apm` file is required.

### From the APM Repository

```shell
# Latest version
apm init create <package>

# Specific version or SemVer range
apm init create <package> <version>

# Include pre-release versions
apm init create <package> --include-prerelease
```

Example:

```shell
apm init create com.example.helloworld
```

### From a Local `.airpackage`

```shell
apm init create path/to/com.example.helloworld_1.0.0.airpackage
```

### From a GitHub Repository

You can initialise directly from any public or private GitHub repository (private repositories use your configured `github_token` — see [[Authentication|Usage#authentication]]):

```shell
# Default: resolves the latest GitHub Release tag (falls back to default branch if no releases exist)
apm init create github:<owner>/<repo>
apm init create https://github.com/<owner>/<repo>
apm init create https://github.com/<owner>/<repo>/releases/latest

# Specific tag, branch, or commit SHA
apm init create github:<owner>/<repo> v1.0.0
apm init create github:<owner>/<repo>#v1.0.0
apm init create https://github.com/<owner>/<repo>/releases/tag/v1.0.0
apm init create https://github.com/<owner>/<repo>/tree/develop
```

---

## What `apm init create` Does

1. **Resolves & downloads** the template (from the repository into the user cache, directly from a local `.airpackage`, or via GitHub's zipball API into a temporary directory).
2. **Validates** that an APM package has `"type": "template"` (library packages of type `ane`, `swc`, or `src` are rejected).
3. **Prompts for project details** (`Application Identifier`, `Application Name`, `Application Version`), plus any custom `parameters` defined by the template.
4. **Applies placeholders** (`{{...}}`) to staged text files, filenames, and directory names.
5. **Checks for path conflicts** and copies the template files (such as `src/`, `assets/`, `config/`, `README.md`, `.gitignore`, etc.) into the working directory — excluding APM package metadata (`package.json`, `CHANGELOG.md`, `LICENSE.md`).
6. **Installs dependencies** declared in the template's `package.json` (for `.airpackage` / APM template repos) or `project.apm` (for raw GitHub repos) automatically.

> Note: Template packages cannot be installed as library dependencies with `apm install` — always use `apm init create`.

---

## Template Placeholders

Templates can use `{{placeholder}}` tokens in **text file contents**, **filenames**, and **directory names**.

### Built-in Placeholders

| Placeholder | Example | Description |
| --- | --- | --- |
| `{{applicationId}}` | `com.my.app` | Application identifier entered during `init` |
| `{{applicationName}}` | `My App` | Application name entered during `init` |
| `{{applicationFilename}}` | `MyApp` | Sanitized filename derived from `applicationName` |
| `{{version}}` | `1.0.0` | Application version entered during `init` |
| `{{packagePath}}` | `com/my/app` | `applicationId` converted to directory path segments (`/`-separated) |

When `{{packagePath}}` is used as a directory name (for example `src/{{packagePath}}/Main.as`), `apm` automatically expands it into nested directories (`src/com/my/app/Main.as`).

### Custom Placeholders

An `.airpackage` template (or GitHub repo with an APM `package.json` of `"type": "template"`) can define custom placeholders using the standard `parameters` array in `package.json`:

```json
"parameters": [
  {
    "name": "authorName",
    "defaultValue": "Your Name",
    "description": "Author name for source headers",
    "required": false
  }
]
```

During `apm init create`, the user is prompted for each parameter and its value is substituted for `{{authorName}}`.

### Substitution Rules

- **Binary files are skipped automatically** (detected via null-byte inspection) so images, fonts, SWCs, and ANEs are never modified.
- **Unknown `{{...}}` tokens** and **GitHub Actions `${{ ... }}` expressions** are left untouched.
- **Runtime `${...}` tokens** used by `apm generate app-descriptor` (such as `${applicationId}` in `config/android/AndroidManifest.xml` or `config/ios/InfoAdditions.xml`) are left untouched so build types continue to work dynamically.

---

## Creating a Template Package

### Option 1: APM Template Package (`type: "template"`)

Create a package directory with `apm create` and select `template` as the type (or set `"type": "template"` in `package.json`).

Example structure:

```
|____ package.json
|____ README.md
|____ CHANGELOG.md
|____ .gitignore
|____ src/
|   |____ {{applicationFilename}}.as
|   |____ {{applicationFilename}}-app.xml
|   |____ {{packagePath}}/
|       |____ Main.as
|____ assets/          (optional — copied to working directory)
|____ config/          (optional — copied to working directory)
```

Example `package.json`:

```json
{
  "id": "com.example.helloworld",
  "name": "Hello World Starling Template",
  "url": "https://github.com/airsdk/airpackage-create-hello-world",
  "description": "A simple Hello World AIR application template using Starling.",
  "type": "template",
  "version": "1.0.0",
  "sourceUrl": "https://github.com/airsdk/airpackage-create-hello-world/releases/download/v1.0.0/com.example.helloworld_1.0.0.airpackage",
  "publishedAt": "2026-12-07T00:00:00.000Z",
  "dependencies": [
    {
      "id": "starling",
      "version": "2.7.0"
    }
  ],
  "parameters": [],
  "tags": ["template", "starling"],
  "license": {
    "url": "",
    "type": "none",
    "public": true
  },
  "purchaseUrl": "",
  "status": "release"
}
```

Requirements for `apm build` / `apm publish`:
- `"type": "template"` in `package.json`
- A `README.md` file
- At least one `.as` file under `src/`
- Any additional directories (`assets/`, `config/`, etc.) and files (such as `.gitignore` or build files) in the package directory are bundled by `apm build` and copied into the user's project directory on `apm init create`.

Build and test locally:

```shell
apm build my-template-dir
mkdir test-app && cd test-app
apm init create ../com.example.helloworld_1.0.0.airpackage
```

> **Dual-use GitHub repositories:** If you push a `type: "template"` package directory to GitHub, the same repository works both when built/published as an `.airpackage` **and** directly via `apm init create github:<owner>/<repo>` (including pulling the latest GitHub Release tag by default).

### Option 2: Raw GitHub Project Repository (`project.apm`)

You can also use a regular runnable AIR project repository on GitHub (containing a `project.apm` instead of `package.json`):

- When `apm init create github:<owner>/<repo>` runs on a repo containing `project.apm`:
  - `apm` loads the template's `project.apm`, prompts for `Application Identifier`, `Application Name`, and `Application Version`, updates those fields, and preserves the template's `platforms`, `platformConfigurations`, `dependencies`, `configuration`, `deployOptions`, `buildTypes`, and `repositories`.
  - It strips `.git/`, `apm_packages/`, and `project-lock.apm`, applies any `{{...}}` placeholders, copies files into the working directory, and installs all dependencies declared in `project.apm`.
