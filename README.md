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

To run the integration test suite locally, provide an Aidbox test license using the existing `.env.test.local` mechanism and run `CI=true ./run_test.sh`. The test Compose stack loads the bundled synthetic data archive through an internal HTTP service and runs SDC 3.1.0 and FHIRPath mapping 2.0.0.

## Container deployment

Build the frontend with `yarn build:web`. The container entrypoint configures the app at startup from environment variables, so the same image can be used with different Aidbox and mapping services.

| Environment variable        | Purpose                                                             |
| --------------------------- | ------------------------------------------------------------------- |
| `BASE_URL`                  | Aidbox base URL                                                     |
| `FHIRPATH_MAPPING_URL`      | FHIRPath mapping service or authenticated proxy                     |
| `AI_BUILDER_URL`            | Scribe AI Builder URL                                               |
| `FHIR_MAPPING_LANGUAGE_URL` | StructureMap service URL (empty disables the action)                |
| `SHOW_DEMO_CREDENTIALS`     | Set to `false` to hide demo login instructions (default `true`)     |
| `DEFAULT_QUESTIONNAIRE_ID`  | Initial questionnaire ID (default `demo-1`, empty opens the picker) |

Register the SDC IDE callback in the project's Aidbox OAuth Client. Beda production uses the shared Aidbox, authenticated FHIRPath mapping proxy and existing Scribe AI Builder. The Beda Forms renderer retains its existing deployment.

## Release procedure

1. Merge the reviewed changes with the desired version in `web/package.json` (first GKE release planned as `v0.3.18`).
2. Publish a stable GitHub Release pointing to the reviewed commit and matching the package version. CI checks the exact released SHA, installs locked dependencies, typechecks, tests and builds the frontend. It publishes the verified artifact in a multi-platform Docker Hub image, tagged with the release version.
3. Flux selects stable release tags and updates the deployment image in the infrastructure repository. Verify the new deployment and image, then smoke-test HTTPS, fresh OAuth login, callback and refresh, direct questionnaire links, creation/save/render, manual mapper creation/edit/save/extraction and both AI Builder prompts using synthetic data.

Branch pushes run CI. Drafts, prereleases and tag pushes do not publish a production image.

The bundled demo mappings now contain FHIRPath templates. Legacy mappings lacking the explicit FHIRPath type cannot be executed. Existing data in external Aidbox instances is unaffected by this change.
