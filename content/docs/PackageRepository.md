
# Package Repository

The package repository is an online source of all the available package definitions. It is not currently a store for packages and these should be hosted elsewhere. The currently suggested method is to use github releases and add your air package as a release asset.

We have created a dedicated repository for the development of the package repository:

https://github.com/airsdk/apm-repository

To point `apm` at a local or self-hosted repository instance, set the `APM_REPOSITORY` environment variable (without a trailing slash):

```shell
APM_REPOSITORY=http://localhost:3000 apm search --type template
```


