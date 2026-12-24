import React from 'react';
import { mkdir, writeFile } from 'node:fs/promises';
import { renderToStaticMarkup } from 'react-dom/server';
import { Arcade, Icon } from '../src/components/Art';
await mkdir('public/images', { recursive: true });
await writeFile('public/images/cover.svg', renderToStaticMarkup(<Arcade />));
await writeFile('public/icons/icon.svg', renderToStaticMarkup(<Icon />));
