# Prototipo de alta fidelidad — contrato de construcción (DSL, tokens, regiones)

Hoja de ejecución de `prototipo-alta-fidelidad.md`. **No hay decisiones abiertas**: se construye tal cual. Todo lo que no esté acá, se consulta antes de inventarlo.

Archivo `Hyig90ji56hAW0vmwhYuD5` · página `03 Prototipo` (`2048:2`) · kit en `02 UI Kit` (`7:5`).

## 0. Cómo se llama al MCP

Cada llamada es una herramienta del servidor `pi-figma-remote__figma`:

```text
mcp({ tool: "use_figma", args: {
  fileKey: "Hyig90ji56hAW0vmwhYuD5",
  sessionId: "638ececb-6dab-4eda-8413-36be49290565",
  skillNames: "figma-use,figma-generate-design",
  description: "<qué hace la llamada>",
  code: "<script JS con await y return>"
}})
```

Reglas obligatorias: `return` para devolver datos (nunca `console.log`), IDs de todo lo creado en el `return`, un solo `await figma.setCurrentPageAsync(page)` por llamada, `appendChild` **antes** de `layoutSizingHorizontal='FILL'`, `resize()` antes de los sizing modes, `insertChild` para reordenar. Si la llamada falla, hace rollback completo: se corrige y se reintenta el script entero.

## 1. Tokens (nunca escribir hex sueltos)

Colección `marca`: `primario #0B2E4F`, `primario-hover`, `accion #1668A8`, `accion-hover`, `accion-suave`, `acento #E9B10B`, `acento-suave`, `fondo #F7F9FB`, `superficie #FFFFFF`, `superficie-alterna`, `texto #0A1A26`, `texto-secundario #52646F`, `borde`, `borde-fuerte`, `foco`.
Colección `estado`: `exito`, `exito-suave`, `error`, `error-suave`, `alerta`, `alerta-suave`, `info`, `info-suave`.

Estilos de texto: `display/hero` (56), `display/titulo-pagina` (40), `display/titulo-seccion` (28), `display/cifra` (34), `ui/titulo-card` (18), `ui/subtitulo` (16), `ui/cuerpo` (15), `ui/cuerpo-fuerte` (15), `ui/etiqueta` (12, tracking 4 %), `ui/caption` (13), `ui/boton` (15), `ui/dato` (24).
Efectos: `elevacion/1`, `elevacion/2`, `elevacion/3`, `elevacion/overlay`.

Reglas de contraste ya verificadas: texto 17.7:1, secundario 5.8:1, blanco sobre acción 5.9:1, texto sobre acento 9:1, borde fuerte 3.8:1. **El amarillo nunca lleva texto blanco.** Ningún estado se comunica solo con color: siempre texto o ícono.

## 2. Prólogo JS (copiar tal cual al inicio de cada llamada)

```js
const FACES=[['Fraunces','SemiBold'],['Fraunces','Bold'],['Inter','Regular'],['Inter','Medium'],['Inter','Semi Bold']];
for (const [family,style] of FACES) await figma.loadFontAsync({ family, style });
const page = await figma.getNodeByIdAsync('2048:2');
await figma.setCurrentPageAsync(page);
const allCols = await figma.variables.getLocalVariableCollectionsAsync();
const V = {};
for (const c of allCols) if (c.name === 'marca' || c.name === 'estado') for (const id of c.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); V[v.name] = v; }
const S = {}; for (const s of await figma.getLocalTextStylesAsync()) S[s.name] = s.id;
const E = {}; for (const e of await figma.getLocalEffectStylesAsync()) E[e.name] = e.id;
const B = (n) => figma.variables.setBoundVariableForPaint({ type:'SOLID', color:{r:0,g:0,b:0} }, 'color', V[n]);
const T = (chars, style, v, w) => { const t = figma.createText(); t.textStyleId = S[style]; t.characters = chars; t.fills = [B(v)]; if (w) { t.textAutoResize = 'HEIGHT'; t.resize(w, t.height); } return t; };
const F = (dir, sp) => { const f = figma.createAutoLayout(dir || 'VERTICAL', { itemSpacing: sp || 0 }); f.fills = []; return f; };
const PAD = (f,t,r,b,l) => { f.paddingTop=t; f.paddingRight=r; f.paddingBottom=b; f.paddingLeft=l; };
const SZ = (f,w,h) => { f.resize(w, h === undefined ? f.height : h); if (h === undefined) f.layoutSizingVertical = 'HUG'; return f; };
const RECT = (w,h,o) => { o = o || {}; const r = figma.createRectangle(); r.resize(w,h); r.cornerRadius = o.radius || 0; r.fills = o.fill ? [B(o.fill)] : []; if (o.stroke) { r.strokes = [B(o.stroke)]; r.strokeWeight = o.sw || 1; } return r; };
const DIV = (w) => RECT(w, 1, { fill: 'borde' });
const CARD = (o) => { o = o || {}; const c = F(o.dir || 'VERTICAL', o.sp === undefined ? 16 : o.sp); const p = o.pad === undefined ? 24 : o.pad; PAD(c,p,p,p,p); c.fills = [B(o.fill || 'superficie')]; if (o.stroke !== false) { c.strokes = [B(o.stroke || 'borde')]; c.strokeWeight = 1; c.strokeAlign = 'INSIDE'; } c.cornerRadius = o.radius === undefined ? 14 : o.radius; c.effectStyleId = E[o.elev === undefined ? 'elevacion/1' : o.elev]; if (o.w) SZ(c, o.w); return c; };
const ICON = (name, size, colorVar) => { const comp = page.findOne(n => n.type === 'COMPONENT' && n.name === 'icono/' + name) || figma.root.findOne(n => n.type === 'COMPONENT' && n.name === 'icono/' + name); const i = comp.createInstance(); i.resize(size || 20, size || 20); if (colorVar) for (const v of i.findAll(n => n.type === 'VECTOR' || n.type === 'ELLIPSE' || n.type === 'RECTANGLE')) { v.strokes = [B(colorVar)]; } return i; };
const INST = (name, props) => { const set = page.findOne(n => n.type === 'COMPONENT_SET' && n.name === name) || figma.root.findOne(n => n.type === 'COMPONENT_SET' && n.name === name); const variants = set.children; let target = variants.find(v => (!props || !props.estado || v.name.indexOf('estado=' + props.estado) >= 0) && (!props || !props.estilo || v.name.indexOf('estilo=' + props.estilo) >= 0) && (!props || !props.tono || v.name.indexOf('tono=' + props.tono) >= 0)) || variants[0]; const i = target.createInstance(); if (props && props.label) { const key = Object.keys(i.componentProperties).find(k => k.indexOf('Label') === 0 || k.indexOf('Texto') === 0 || k.indexOf('Valor') === 0); if (key) i.setProperties({ [key]: props.label }); } return i; };
const H = (sp) => F('HORIZONTAL', sp === undefined ? 12 : sp);
const SPACER = (parent) => { const s = figma.createFrame(); s.resize(4, 0); s.fills = []; parent.appendChild(s); s.layoutSizingHorizontal = 'FILL'; return s; };
const LABEL = (txt) => T(txt, 'ui/etiqueta', 'texto-secundario');
const ROWK = (k, v, w) => { const r = H(12); r.appendChild(T(k, 'ui/cuerpo', 'texto-secundario', 160)); const t = T(v, 'ui/cuerpo-fuerte', 'texto', w ? w - 176 : undefined); r.appendChild(t); SZ(r, w); return r; };
```

Nombres de íconos disponibles: `calendar, clock, users, mesa, check, chevron-left, chevron-right, chevron-down, plus, search, x, phone, map-pin, star, user, alert, info, grid, chat, whatsapp`.

Component sets disponibles por nombre: `Button` (estilo: primario · secundario · fantasma · peligro; estado: base · hover · foco · deshabilitado), `Input` (estado: base · foco · error · deshabilitado), `Select` (estado: base · abierto · error), `Badge` (tono: neutral · acento · exito · error · alerta), `Chip` (estado: inactivo · activo · deshabilitado). Properties de texto: `Label`, `Valor`, `Texto`, `Ayuda`.

## 3. Regiones del lienzo (no invadir la región de otro)

En `03 Prototipo`, cada pantalla es una **celda**: un frame `VERTICAL` de 32 de separación con (1) etiqueta `ui/etiqueta` con el nombre del frame, (2) el frame de pantalla, (3) una tarjeta de especificación de 720 de ancho (`fill superficie`, `elevacion/1`, radio 14) con: objetivo, rol, estados cubiertos, decisión de usabilidad, reglas marcadas.

| Región | x | Ancho de celda | Contenido |
| --- | --- | --- | --- |
| A · Cliente desktop | 0 | 1500 | login, disponibilidad, nueva reserva, confirmación, mis reservas, alta demanda |
| B · Admin desktop | 1600 | 1500 | lista, calendario, nueva reserva, detalle, mesas, estados vacío/error |
| C · Mobile 375 | 3200 | 420 | las 9 pantallas en una columna vertical |

Desktop: frame 1440 de ancho, alto según contenido (min 900). Mobile: 375 × 812 fijo, `clipsContent = true`. Las celdas de una región se apilan en `VERTICAL` con 80 de separación; no se superponen.

Convención de nombres: `<rol>-<pantalla>-<variante>` con rol `cliente` o `admin` (ej. `cliente-disponibilidad-desktop`, `admin-calendario-desktop`, `cliente-reserva-mobile`).

## 4. Reglas de contenido

- Copy en **español peruano neutro**: "Elige", "Confirma", "Reserva". Nunca voseo ("Elegí", "Confirmá", "Reservá").
- Datos de prueba plausibles y consistentes entre pantallas: fecha `24/10/2024` (jueves), turno cena `20:00`, cliente `Lucía Ramírez`, teléfono `+51 987 654 321`, mesa `Mesa 4 · 4 personas · Salón`, precios `S/ 45`, `S/ 52`.
- Nada de imágenes: donde iría una foto, bloque `RECT` con fill `superficie-alterna`, borde `borde` y texto `ui/caption` con el nombre del plato. Un solo nodo por imagen para poder reemplazarse después.
- Accesibilidad obligatoria en cada pantalla: targets ≥ 44 de alto, foco visible (usar la variant `estado=foco`), ningún estado solo por color, y anotación de accesibilidad debajo del frame cuando aplique (orden de tabulación y textos alternativos).
- Cada pantalla arranca desde el mismo shell: desktop admin con sidebar 240 + topbar 72; desktop cliente con topbar 72; mobile con header 56 + tab bar 64.

## 5. Salida esperada por pantalla

`return` con `{ nombre, frameId, w, h, hijos, instancias, anotaciones }`. Después de construir una fila o región, una captura (`await celda.screenshot({ scale: 0.35 })`) para verificar que no haya texto recortado, solapes ni botones vacíos. Corregir puntualmente, sin reconstruir.
