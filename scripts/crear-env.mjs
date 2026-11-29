#!/usr/bin/env node
// Genera los archivos .env del frontend a partir de la plantilla env.example.
// Idempotente: nunca sobrescribe un archivo existente.
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = dirname(dirname(fileURLToPath(import.meta.url)));
const plantilla = join(raiz, 'env.example');
const objetivos = [join(raiz, '.env.development'), join(raiz, '.env')];

if (!existsSync(plantilla)) {
  console.error('Falta env.example en la raiz del proyecto.');
  process.exit(1);
}

const contenido = readFileSync(plantilla, 'utf8');
for (const destino of objetivos) {
  if (existsSync(destino)) {
    console.log(`Ya existe ${destino.replace(raiz + '/', '')}: no se toca.`);
    continue;
  }
  copyFileSync(plantilla, destino);
  console.log(`Creado ${destino.replace(raiz + '/', '')} desde env.example.`);
}
