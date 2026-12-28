# Storefront

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.27.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Deploying to Cloudflare Pages

The GitHub Actions workflow at `.github/workflows/deploy-cloudflare.yml` builds the Angular app and deploys `dist/storefront/browser` to Cloudflare Pages on pushes to any branch. The configured production branch deploys to production; other branches create preview deployments. It can also be started manually from the Actions tab.

Before the first deployment:

1. Confirm the existing Cloudflare Pages project `morning-wave-fa8a` is in the account referenced by `CLOUDFLARE_ACCOUNT_ID` and uses `main` as its production branch.
2. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as GitHub Actions repository secrets. The API token needs permission to deploy Cloudflare Pages projects.
3. Push changes to any branch, or run **Deploy to Cloudflare Pages** manually from the Actions tab.

The workflow deploys the prerendered browser output; it does not deploy the generated Node.js SSR server bundle.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
