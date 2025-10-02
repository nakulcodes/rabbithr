# `@template/shared`

This package contains modular shared code for the Template project.
It is designed to be used by other packages in the Template ecosystem.

## Exports

This package exports commonly used types, utilities, and interfaces that are shared between the API and web applications.

## Build

This package is built using [`tsup`](https://github.com/egoist/tsup).
We compile the code to `ESM` and `CJS` formats.
The `CJS` format is required for `jest` in the `@template/api` package, while the `ESM` format is used in the modern environments of the `@template/api` build and `@template/web` build.
