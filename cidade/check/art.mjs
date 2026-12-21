import './loader.mjs';
import {globSync} from 'node:fs';
for(const f of globSync('base2d/client/src/art/**/*.test.ts').sort())await import(new URL('../'+f,import.meta.url));
