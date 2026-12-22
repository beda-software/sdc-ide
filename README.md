## SDC IDE

Reactive IDE for Advanced Clinical Forms Builder based on Structured Data Capture Implementation Guide from HL7 ([SDC](https://build.fhir.org/ig/HL7/sdc/))

Live demo [SDC IDE](https://sdc-ide.cloud.beda.software/).

Devdays talk about SDC and SDC IDE https://www.youtube.com/watch?v=6zzpfb7az_c.

### local launch

To check the app please go to [examples](examples) folder and follow readme.

## Development mode

### yarn start

```sh
yarn start           # start watch all workspaces
yarn start:web       # start watch web workspace
```

### yarn test

```sh
yarn test            # launch tests for all workspaces
yarn test:web        # launch tests for web workspace
```

## Firebase Hosting release

The production configuration is `contrib/emr-config/config.production.js`. It uses the shared Aidbox, authenticated FHIRPath mapping proxy and existing Scribe AI Builder at their cloud hostnames. The StructureMap-based FHIR Mapping Language action is available when its service URL is configured. Beda Forms retains its existing renderer deployment.

`yarn build:web` uses local configuration (including optional Docker runtime values). `yarn build:cloud` selects static cloud configuration. The frontend build is written to `web/build`.

To run the integration test suite locally, provide an Aidbox test license using the existing `.env.test.local` mechanism and run `CI=true ./run_test.sh`. The test Compose stack loads the bundled synthetic data archive through an internal HTTP service and runs FHIRPath mapping 2.0.0. The archive and Docker entrypoint are excluded from Firebase Hosting.

### Release procedure

1. Confirm the dedicated Hosting site, DNS/TLS, mapper proxy and Aidbox OAuth Client are ready. The shared Aidbox OAuth client seed requires scheduled maintenance.
2. Configure the GitHub environment `sdc-ide-hosting` with the `SDC_IDE_HOSTING_WIF_PROVIDER` variable from the infrastructure output. The deployer identity is `sdc-ide-hosting-deploy@beda-production.iam.gserviceaccount.com`.
3. Merge reviewed application changes with the desired version in `web/package.json`. The first Firebase release is planned as `v0.3.18`.
4. Publish a stable GitHub Release pointing to the reviewed commit and using the package version as its tag. The release workflow checks out the released SHA, installs locked dependencies, typechecks, tests, builds once, and uploads the verified artifact. The deployment job obtains short-lived Google credentials and publishes that artifact to Hosting target `sdc-ide`.
5. Check the GitHub Actions result and Firebase Hosting release history, which records the version and commit. Verify the home page and direct questionnaire links, fresh OAuth sign-in, callback and refresh, questionnaire creation/save/render, manual mapper creation/edit/save/extraction, and both AI Builder prompts using synthetic data.

Branch pushes run CI. A published stable release triggers deployment only after verification. Drafts, prereleases and tag pushes do not deploy production.

### Rollback

In [Firebase Hosting release history](https://console.firebase.google.com/project/beda-production/hosting/sites/beda-production-sdc-ide), select the previous retained release and roll back. Hosting retains two live releases, including the current release. The first Firebase release has no earlier version on this site; the existing DigitalOcean endpoint remains available. The previously published `bedasoftware/sdc-ide:master` image remains available for existing Docker consumers.

The bundled demo mappings now contain FHIRPath templates. Legacy mappings lacking the explicit FHIRPath type cannot be executed. Existing data in external Aidbox instances is unaffected by this change.
