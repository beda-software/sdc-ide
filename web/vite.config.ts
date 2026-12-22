import * as path from 'path';

import { getBaseConfig } from '../vite.config';

let cloud = false;

export default getBaseConfig({
    plugins: [
        {
            name: 'sdc-ide-config',
            config(_, { mode }) {
                cloud = mode === 'cloud';
                if (cloud) {
                    return {
                        resolve: {
                            alias: {
                                '@beda.software/emr-config': path.resolve(
                                    __dirname,
                                    '../contrib/emr-config/config.production.js',
                                ),
                            },
                        },
                    };
                }
            },
            transformIndexHtml() {
                if (cloud) {
                    return [];
                }
                return [
                    {
                        tag: 'script',
                        children: [
                            'BASE_URL',
                            'AI_BUILDER_URL',
                            'FHIR_MAPPING_LANGUAGE_URL',
                            'FHIRPATH_MAPPING_URL',
                        ]
                            .map((key) => `window.${key} = "{{${key}}}";`)
                            .join('\n'),
                        injectTo: 'head-prepend',
                    },
                ];
            },
        },
    ],
    test: {
        globals: true, // To use the Vitest APIs globally like Jest
        environment: 'jsdom', // https://vitest.dev/config/#environment
        setupFiles: 'src/setupTests.ts', //  https://vitest.dev/config/#setupfiles
    },
    build: {
        outDir: path.resolve(__dirname, 'build'),
    },
});
