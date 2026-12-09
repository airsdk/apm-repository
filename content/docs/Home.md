

![](images/hero.png)


# AIR Package Manager (`apm`)

The AIR Package Manager allows management of AIR libraries and extensions and assists in creation of the application descriptor. 

We are taking the approach of using **convention-over-configuration** with this tool. 

It is comprised of a repository server and a command line client.


The goals of `apm` are to:

- be a command line tool for macOS, Windows, and Linux;
- read from a repository of packages (ANEs, SWCs, source libraries, and project templates);
- initialise new projects from templates (`apm init create`);
- install (download) packages and dependencies;
- update packages and dependencies;
- assist in the creation of the application descriptor (merging Android manifest additions and iOS / macOS info additions and entitlements);


This project also aims to provide a repository server to be the store for packages.


## Quick Start

To get started with APM firstly:

- [[Install apm|Installation]]
- [[Quick start|Quick Start]]



## Examples

### Create a new project from a template

```
apm init create com.example.helloworld
```

Or directly from a GitHub repository:

```
apm init create github:airsdk/airpackage-create-hello-world
```

### Search for a library

```
apm search starling
```


### Install a library:

```
apm install starling
```


### Update installed libraries:

```
apm update 
```


### Create descriptor

```
apm generate app-descriptor 
```

