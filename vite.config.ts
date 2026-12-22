import { createRequire } from 'module';

import { viteCommonjs } from '@originjs/vite-plugin-commonjs';
import react from '@vitejs/plugin-react';
import { defineConfig, type PluginOption } from 'vite';

const require = createRequire(import.meta.url);

// https://vitejs.dev/config/
export const getBaseConfig = ({ plugins = [] as PluginOption[], build = {}, test = {} }) =>
    defineConfig(({ command }) => ({
        server: {
            port: command === 'build' ? 5000 : 3001,
        },
        plugins: [
            viteCommonjs(),
            react({
                babel: {
                    plugins: ['macros'],
                },
            }),
            ...plugins,
        ],
        resolve: {
            dedupe: ['react', 'react-dom', 'react-hook-form', 'sdc-qrf', '@babel/runtime'],
        },
        define: command === 'build' ? {} : { global: {} },
        build: {
            commonjsOptions: {
                defaultIsModuleExports(id) {
                    try {
                        const module = require(id);
                        if (module?.default) {
                            return false;
                        }
                        return 'auto';
                    } catch (error) {
                        return 'auto';
                    }
                },
                transformMixedEsModules: true,
            },
            ...build,
        },
        test,
    }));
