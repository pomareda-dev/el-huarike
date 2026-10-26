# Sitio público — contrato de construcción en Figma (DSL y celdas)

Hoja de ejecución de `sitio-publico-wireframes.md`. La página `publico-inicio-desktop` ya está construida con este mismo DSL; el resto se ejecuta con este contrato, sin decisiones nuevas.

Archivo `Hyig90ji56hAW0vmwhYuD5` · página `01 Wireframes` (`7:4`) · lienzo `11:2` (FRAME VERTICAL, spacing 64, padding 96, ancho 4738, alto AUTO).

## 1. Bloque de helpers (copiar tal cual al inicio de cada llamada `use_figma`)

```js
const G={0:'#FFFFFF',50:'#FAFAFA',100:'#F0F0F0',200:'#E0E0E0',300:'#C7C7C7',400:'#A8A8A8',500:'#8A8A8A',600:'#5F5F5F',700:'#3F3F3F',800:'#242424',900:'#111111'};
const RGB=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const P=h=>({type:'SOLID',color:RGB(h)});
await figma.loadFontAsync({family:'Inter',style:'Bold'});await figma.loadFontAsync({family:'Inter',style:'Semi Bold'});await figma.loadFontAsync({family:'Inter',style:'Medium'});await figma.loadFontAsync({family:'Inter',style:'Regular'});
const S={};for(const s of figma.getLocalTextStyles())S[s.name]=s.id;
const T=(c,st,col,w,al)=>{const t=figma.createText();t.textStyleId=S['wire/'+st];t.characters=c;t.fills=[P(col||G[900])];if(w){t.textAutoResize='HEIGHT';t.resize(w,t.height);}if(al)t.textAlignHorizontal=al;return t;};
const AL=(d,sp)=>{const f=figma.createFrame();f.layoutMode=d||'VERTICAL';f.primaryAxisSizingMode='AUTO';f.counterAxisSizingMode='AUTO';f.itemSpacing=sp||0;f.fills=[];f.name='Frame';return f;};
const SZ=(f,w,h)=>{const H=f.layoutMode==='HORIZONTAL';f.resize(w||f.width,h||f.height);if(!w){if(H)f.primaryAxisSizingMode='AUTO';else f.counterAxisSizingMode='AUTO';}if(!h){if(H)f.counterAxisSizingMode='AUTO';else f.primaryAxisSizingMode='AUTO';}return f;};
const PAD=(f,t,r,b,l)=>{f.paddingTop=t;f.paddingRight=r;f.paddingBottom=b;f.paddingLeft=l;};
const RECT=(w,h,o)=>{o=o||{};const r=figma.createRectangle();r.resize(w,h);r.name=o.name||'rect';r.fills=o.fill?[P(o.fill)]:[];if(o.radius)r.cornerRadius=o.radius;if(o.stroke){r.strokes=[P(o.stroke)];r.strokeWeight=o.sw||1;}if(o.dash)r.dashPattern=[4,4];return r;};
const BOTTOM=f=>{f.strokes=[P(G[200])];f.strokeWeight=1;f.strokeTopWeight=0;f.strokeRightWeight=0;f.strokeBottomWeight=1;f.strokeLeftWeight=0;f.strokeAlign='INSIDE';};
const TOP=f=>{f.strokes=[P(G[200])];f.strokeWeight=1;f.strokeTopWeight=1;f.strokeRightWeight=0;f.strokeBottomWeight=0;f.strokeLeftWeight=0;f.strokeAlign='INSIDE';};
const ICO=(s,c)=>RECT(s||24,s||24,{fill:c||G[300],radius:2,name:'icono'});
const SP=()=>{const s=figma.createFrame();s.resize(4,0);s.fills=[];s.name='spacer';return s;};
const SPF=(parent)=>{const s=SP();parent.appendChild(s);s.layoutSizingHorizontal='FILL';return s;};
const BTN=(l,k,o)=>{k=k||'primary';o=o||{};const b=AL('HORIZONTAL',8);PAD(b,0,o.pad===undefined?20:o.pad,0,o.pad===undefined?20:o.pad);b.counterAxisAlignItems='CENTER';b.primaryAxisAlignItems='CENTER';b.cornerRadius=8;b.name='botón '+l;let fill=G[800],col=G[0];if(k==='secondary'){fill=G[0];col=G[900];b.strokes=[P(G[300])];b.strokeWeight=1;}else if(k==='ghost'){fill=null;col=G[700];}else if(k==='dashed'){fill=G[0];col=G[700];b.strokes=[P(G[400])];b.strokeWeight=1;b.dashPattern=[4,4];}else if(k==='disabled'){fill=G[200];col=G[500];}b.fills=fill?[P(fill)]:[];b.appendChild(T(l,'boton',col));SZ(b,o.w,o.h||48);return b;};
const BADGE=(t,k)=>{k=k||'neutral';const b=AL('HORIZONTAL',4);PAD(b,0,8,0,8);b.counterAxisAlignItems='CENTER';b.cornerRadius=4;b.name='badge '+t;let fill=G[100],col=G[700];if(k==='strong'){fill=G[800];col=G[0];}else if(k==='outline'){fill=G[0];b.strokes=[P(G[400])];b.strokeWeight=1;}b.fills=fill?[P(fill)]:[];b.appendChild(T(t,'etiqueta',col));SZ(b,null,24);return b;};
const CARD=(o)=>{o=o||{};const c=AL(o.dir||'VERTICAL',o.sp===undefined?16:o.sp);const pd=o.pad===undefined?24:o.pad;PAD(c,pd,pd,pd,pd);c.fills=[P(o.fill||G[0])];if(o.stroke!==false){c.strokes=[P(o.stroke||G[200])];c.strokeWeight=1;}c.cornerRadius=o.radius===undefined?8:o.radius;c.name=o.name||'card';if(o.w)SZ(c,o.w);return c;};
const PHOTO=(w,h,l)=>{const p=AL('VERTICAL',6);p.fills=[P(G[200])];p.primaryAxisAlignItems='CENTER';p.counterAxisAlignItems='CENTER';p.name='foto '+l;p.appendChild(ICO(28,G[400]));p.appendChild(T(l,'caption',G[600],Math.max(w-32,120),'CENTER'));p.appendChild(T(w+' × '+h,'caption',G[500],Math.max(w-32,120),'CENTER'));p.resize(w,h);p.primaryAxisSizingMode='FIXED';p.counterAxisSizingMode='FIXED';return p;};
const KV=(k,v,w)=>{const r=AL('HORIZONTAL',12);r.name='fila '+k;r.appendChild(T(k,'cuerpo',G[600],132));r.appendChild(T(v,'cuerpo-fuerte',G[900],w?w-144:undefined));if(w)SZ(r,w);return r;};
const DIV=(w)=>RECT(w,1,{fill:G[200],name:'divisor'});
const NOTE=(parent,text,x,y,w)=>{const n=AL('VERTICAL',2);PAD(n,6,8,6,8);n.fills=[P(G[0])];n.strokes=[P(G[500])];n.strokeWeight=1;n.dashPattern=[4,4];n.cornerRadius=4;n.name='anotación';n.appendChild(T(text,'caption',G[700],w-16));parent.appendChild(n);n.resize(w,n.height);n.primaryAxisSizingMode='AUTO';n.layoutPositioning='ABSOLUTE';n.x=x;n.y=y;return n;};
const BAND=(fill,o)=>{o=o||{};const s=AL('VERTICAL',o.sp===undefined?24:o.sp);s.fills=[P(fill)];PAD(s,o.pt===undefined?72:o.pt,0,o.pb===undefined?72:o.pb,0);s.counterAxisAlignItems='CENTER';s.name=o.name||'sección';SZ(s,1440);return s;};
const INNER=(sp)=>{const i=AL('VERTICAL',sp===undefined?24:sp);SZ(i,1248);return i;};
const SPEC=(w,o)=>{const c=CARD({w:w,fill:G[50],sp:10,pad:16,name:'spec · '+o.name});const rows=[['Objetivo',o.objetivo],['Rol',o.rol],['Estados cubiertos',o.estados],['Decisión de usabilidad',o.decision],['Reglas marcadas',o.reglas]];for(const kv of rows){const f=AL('VERTICAL',2);f.appendChild(T(kv[0],'etiqueta',G[600]));f.appendChild(T(kv[1],'cuerpo',G[700],w-32));SZ(f,w-32);c.appendChild(f);}return c;};
const ROWHEAD=(t,n)=>{const r=AL('VERTICAL',4);r.appendChild(T(t,'titulo-l',G[900],1600));r.appendChild(T(n,'cuerpo',G[600],1600));SZ(r,1600);return r;};
const TOPBAR=()=>{const f=AL('HORIZONTAL',24);f.fills=[P(G[800])];PAD(f,0,96,0,96);f.counterAxisAlignItems='CENTER';f.name='topbar';const a=AL('HORIZONTAL',8);a.counterAxisAlignItems='CENTER';a.appendChild(ICO(14,G[400]));a.appendChild(T('Av. San Borja Norte 401, Lima, Perú','caption',G[0]));f.appendChild(a);const b=AL('HORIZONTAL',8);b.counterAxisAlignItems='CENTER';b.appendChild(ICO(14,G[400]));b.appendChild(T('(01) 225-1616','caption',G[0]));f.appendChild(b);const c=AL('HORIZONTAL',8);c.counterAxisAlignItems='CENTER';c.appendChild(ICO(14,G[400]));c.appendChild(T('+51 985 117488','caption',G[0]));f.appendChild(c);SPF(f);f.appendChild(T('Facebook','caption',G[300]));f.appendChild(T('Instagram','caption',G[300]));SZ(f,1440,40);return f;};
const HEADER=(active)=>{const f=AL('HORIZONTAL',32);f.fills=[P(G[0])];PAD(f,0,96,0,96);f.counterAxisAlignItems='CENTER';f.name='header';const logo=AL('HORIZONTAL',12);logo.counterAxisAlignItems='CENTER';logo.appendChild(RECT(32,32,{fill:G[900],radius:6,name:'logo'}));const lt=AL('VERTICAL',0);lt.appendChild(T('EL HUARIKE','titulo-m',G[900]));lt.appendChild(T('Cocina marina peruana','caption',G[600]));logo.appendChild(lt);f.appendChild(logo);const nav=AL('HORIZONTAL',28);nav.counterAxisAlignItems='CENTER';for(const n of ['Inicio','Carta','Promociones','Nosotros','Contacto']){const i=AL('VERTICAL',4);i.appendChild(T(n,'cuerpo-fuerte',n===active?G[900]:G[600]));if(n===active)i.appendChild(RECT(72,2,{fill:G[900]}));nav.appendChild(i);}f.appendChild(nav);SPF(f);f.appendChild(BTN('WhatsApp','secondary'));f.appendChild(BTN('Reservar','primary'));SZ(f,1440,88);BOTTOM(f);return f;};
const FOOTER=()=>{const f=AL('VERTICAL',32);f.fills=[P(G[100])];PAD(f,56,96,24,96);f.name='footer';TOP(f);const cols=AL('HORIZONTAL',48);const c1=AL('VERTICAL',12);const lg=AL('HORIZONTAL',12);lg.counterAxisAlignItems='CENTER';lg.appendChild(RECT(28,28,{fill:G[900],radius:6,name:'logo'}));lg.appendChild(T('EL HUARIKE','titulo-m',G[900]));c1.appendChild(lg);c1.appendChild(T('“La frescura de nuestro mar en un solo lugar”','cuerpo',G[700],300));c1.appendChild(T('Desde 2006 · San Borja, Lima','caption',G[600],300));SZ(c1,320);cols.appendChild(c1);const c2=AL('VERTICAL',10);c2.appendChild(T('Contacto','etiqueta',G[900]));c2.appendChild(T('Av. San Borja Norte 401, Lima, Perú','cuerpo',G[700],260));c2.appendChild(T('(01) 225-1616','cuerpo',G[700],260));c2.appendChild(T('+51 985 117488','cuerpo',G[700],260));c2.appendChild(T('reservas@elhuarike.com','cuerpo',G[700],260));SZ(c2,280);cols.appendChild(c2);const c3=AL('VERTICAL',10);c3.appendChild(T('Navegación','etiqueta',G[900]));for(const n of ['Inicio','Carta','Promociones','Nosotros','Contacto','Mis reservas'])c3.appendChild(T(n,'cuerpo',G[700],200));SZ(c3,220);cols.appendChild(c3);const c4=AL('VERTICAL',10);c4.appendChild(T('Horarios','etiqueta',G[900]));c4.appendChild(T('Desayunos','cuerpo-fuerte',G[900],260));c4.appendChild(T('Martes a domingo · 8:00 a 12:00','cuerpo',G[700],260));c4.appendChild(T('Almuerzos','cuerpo-fuerte',G[900],260));c4.appendChild(T('Lunes a domingo · 12:00 a 17:00','cuerpo',G[700],260));SZ(c4,280);cols.appendChild(c4);SZ(cols,1248);f.appendChild(cols);f.appendChild(DIV(1248));const legal=AL('HORIZONTAL',24);legal.counterAxisAlignItems='CENTER';legal.appendChild(T('© 2024 El Huarike · Av. San Borja Norte 401, Lima','caption',G[600]));SPF(legal);legal.appendChild(T('Libro de reclamaciones','caption',G[700]));legal.appendChild(T('Términos y condiciones','caption',G[700]));SZ(legal,1248);f.appendChild(legal);SZ(f,1440);return f;};
```

## 2. Patrón de página, celda y fila

```js
// Página: VERTICAL, 1440 de ancho, alto hug. Hijos: TOPBAR(), HEADER('<activa>'), secciones BAND(...), FOOTER().
const root=AL('VERTICAL',0);root.fills=[P(G[0])];root.name='publico-<pantalla>-desktop';
root.appendChild(TOPBAR());root.appendChild(HEADER('Carta'));/* secciones */root.appendChild(FOOTER());SZ(root,1440);

// Celda: etiqueta + página + tarjeta spec, VERTICAL spacing 16, ancho 1440.
const cell=AL('VERTICAL',16);cell.name='celda · publico-<pantalla>-desktop';
const lbl=AL('HORIZONTAL',8);lbl.appendChild(T('publico-<pantalla>-desktop','cuerpo-fuerte',G[700]));
const spec=SPEC(720,{name:'publico-<pantalla>-desktop',objetivo:'…',rol:'Visitante (sitio público)',estados:'…',decision:'…',reglas:'…'});
cell.appendChild(lbl);cell.appendChild(root);cell.appendChild(spec);SZ(cell,1440);

// Fila de pantallas: HORIZONTAL spacing 120, ancho hug. Se agrega al lienzo con doc.appendChild.
const row=AL('HORIZONTAL',120);row.name='pantallas · Sitio público · desktop · N';row.appendChild(cell);SZ(row,1440);
doc.appendChild(row);
```

## 3. Reglas que ya costaron un bug

1. `strokeDashes` no existe: las líneas discontinuas se hacen con `dashPattern = [4,4]`.
2. `layoutSizingHorizontal='FILL'` solo se puede asignar **después** de `appendChild` (por eso `SPF(parent)` recibe el padre).
3. `size()`/`resize()` fija los dos ejes: después hay que devolver el eje que debe crecer con `primaryAxisSizingMode='AUTO'` (VERTICAL) o `counterAxisSizingMode='AUTO'` (HORIZONTAL). Eso hace `SZ`.
4. Todo texto que deba partirse en varias líneas necesita ancho explícito (`T(..., width)`).
5. Un `use_figma` que falla hace rollback completo: se puede reintentar el script entero.
6. Los hijos absolutos (anotaciones) usan `layoutPositioning='ABSOLUTE'` y `x`/`y` relativos al frame contenedor.
7. Prohibido: color fuera de la rampa `G`, imágenes reales, íconos distintos de `ICO()`. Las fotos son `PHOTO()`.
8. No tocar los 42 frames existentes ni el marco del mapa de navegación.

## 4. Celdas y filas ya existentes (no recrear)

- `publico-inicio-desktop` → frame raíz `2024:2`.
- Fila `pantallas · Sitio público · desktop · 1` → contiene la celda de Inicio.

## 5. Shell mobile (375 × alto completo)

Reutiliza el bloque de helpers y agrega estos cuatro constructores. No hay tab bar: el sitio público se navega por menú, no por app.

```js
const MTOP=()=>{const f=AL('HORIZONTAL',8);f.fills=[P(G[800])];PAD(f,0,16,0,16);f.counterAxisAlignItems='CENTER';f.name='topbar mobile';f.appendChild(T('San Borja · Abierto ahora','caption',G[0]));SPF(f);f.appendChild(T('(01) 225-1616','caption',G[0]));SZ(f,375,32);return f;};
const MHEAD=()=>{const f=AL('HORIZONTAL',12);f.fills=[P(G[0])];PAD(f,0,16,0,16);f.counterAxisAlignItems='CENTER';f.name='header mobile';f.appendChild(ICO(24,G[600]));f.appendChild(RECT(24,24,{fill:G[900],radius:4,name:'logo'}));f.appendChild(T('EL HUARIKE','cuerpo-fuerte',G[900]));SPF(f);f.appendChild(BTN('Reservar','primary',{h:36,pad:12}));SZ(f,375,56);BOTTOM(f);return f;};
const MBAND=(fill,o)=>{o=o||{};const s=AL('VERTICAL',o.sp===undefined?16:o.sp);s.fills=[P(fill)];PAD(s,o.pt===undefined?32:o.pt,16,o.pb===undefined?32:o.pb,16);s.name=o.name||'sección';SZ(s,375);return s;};
const MFOOT=()=>{const f=AL('VERTICAL',16);f.fills=[P(G[100])];PAD(f,32,16,16,16);f.name='footer mobile';TOP(f);const lg=AL('HORIZONTAL',10);lg.counterAxisAlignItems='CENTER';lg.appendChild(RECT(24,24,{fill:G[900],radius:4,name:'logo'}));lg.appendChild(T('EL HUARIKE','titulo-m',G[900]));f.appendChild(lg);f.appendChild(T('“La frescura de nuestro mar en un solo lugar”','cuerpo',G[700],343));for(const l of ['Contacto','Navegación','Horarios']){const a=AL('HORIZONTAL',8);a.counterAxisAlignItems='CENTER';a.appendChild(T(l,'cuerpo-fuerte',G[900]));SPF(a);a.appendChild(T('⌄','cuerpo',G[600]));SZ(a,343);f.appendChild(a);f.appendChild(DIV(343));}f.appendChild(T('© 2024 El Huarike · Av. San Borja Norte 401','caption',G[600],343));SZ(f,375);return f;};
```

Celda mobile: `AL('VERTICAL',16)`, ancho 375 — etiqueta (`wire/cuerpo-fuerte`, ancho 375), frame de la página, `SPEC(375, {...})`. Fila mobile: `AL('HORIZONTAL',48)` con 5 celdas (5×375 + 4×48 = 2067, entra en el lienzo).

Reglas mobile: todo control mide ≥ 44 de alto (botones 48, `MHEAD` usa 36 solo en el botón del header, que lleva el target del header completo); contenido a 343 de ancho; las columnas dobles del desktop se apilan (texto y después foto); las grillas de 3-4 cards pasan a 1 columna o a una fila de 2 cards + link "Ver todas"; los chips de categoría van en dos filas horizontales que quepan (no hay scroll en un wireframe); el footer usa acordeones cerrados.

## 6. Estructura mobile por página

| Frame | Orden de secciones |
|---|---|
| `publico-inicio-mobile` | `MTOP` · `MHEAD` · hero 375×420 (`PHOTO(375,420)` de fondo + card G[0] con eyebrow, `wire/titulo-xl`, caption y dos botones) · estado del día · historia apilada · especialidades (2 cards + `btn('Ver la carta completa','secondary')`) · reserva en 3 pasos apilados · promociones (2 cards) · 1 reseña + caption "Ver más reseñas" · ubicación apilada · banda CTA · `MFOOT` |
| `publico-carta-mobile` | `MTOP` · `MHEAD` · encabezado · buscador · categorías en 2 filas de chips · filtros en 2 filas · 4 platos con divider · especialidades de la casa (2 mini cards) · alergias · reservar · nota legal · `MFOOT` |
| `publico-promociones-mobile` | `MTOP` · `MHEAD` · encabezado · chips de filtro (2 filas) · promo destacada apilada (foto 343×200, badge, título, condiciones, código punteado, CTA) · 4 promos apiladas · cómo usar (3 pasos) · banda WhatsApp · `MFOOT` |
| `publico-nosotros-mobile` | `MTOP` · `MHEAD` · hero interno 375×320 · historia apilada · línea de tiempo vertical (4 hitos) · diferenciales (3 cards) · equipo (3 cards con círculo 96) · banda CTA · `MFOOT` |
| `publico-contacto-mobile` | `MTOP` · `MHEAD` · encabezado · formulario (5 campos + checkbox + CTA) · datos de contacto · horarios · mapa `PHOTO(343,240)` · libro de reclamaciones · `MFOOT` |

## 7. Mapa de navegación del sitio público (frame nuevo, no tocar el mapa de la app)

No se modifica el mapa existente `2013:2` (ya se reconstruyó una vez por un bug). Se agrega un frame hermano al principio de la sección.

Ubicación: insertar en el lienzo `11:2` **antes** de la cabecera `2025:2`, en este orden:

1. `ROWHEAD('Sitio público · mapa de navegación', 'Las cinco páginas comparten el header; cada CTA «Reservar» entra al flujo de reservas ya wireframeado.')`
2. Frame `mapa · sitio público` — 4546 × 420, `layoutMode` NONE, fill `G[50]`, borde `G[200]`, radio 12.

Contenido absoluto dentro del frame (sin auto layout, para poder flechar):

| Elemento | Posición | Contenido |
|---|---|---|
| Barra de nav | `x=0, y=16, 4546×40`, fill `G[0]`, borde `G[200]`, radio 8 | `wire/cuerpo-fuerte`: "HEADER ·  EL HUARIKE  ·  Inicio · Carta · Promociones · Nosotros · Contacto" + a la derecha `btn('Reservar','primary',{h:32})` |
| 5 cards de página | `200×72`, `y=120`, x = 1693, 1933, 2173, 2413, 2653; fill `G[0]`, borde `G[200]`, radio 8 | título `wire/cuerpo-fuerte` + caption de 60 caracteres (ver abajo) |
| Card del flujo de reservas | `1200×72` en `x=1673, y=300`, fill `G[0]`, borde `G[900]` 2 px, radio 8 | `wire/cuerpo-fuerte` "LOGIN · comun-login → disponibilidad → nueva reserva → confirmación" + caption "Flujo ya wireframeado en las filas de arriba" |
| Etiqueta de borde | `x=1693, y=64` y `x=1693, y=248` | `wire/caption` `G[600]`: "Navegación del header (5 destinos, cualquier orden)" y "CTA «Reservar» presente en header y footer" |
| Flechas | ver helper | 5 desde la barra de nav al borde superior de cada card; 5 desde el borde inferior de cada card al borde superior de la card de reservas |

Cards: Inicio ("Portada: hero, especialidades, reseñas"), Carta ("Categorías, platos y precios"), Promociones ("Vigentes, códigos y condiciones"), Nosotros ("Historia, equipo y valores"), Contacto ("Formulario, mapa y reclamos").

Helper de flecha (una llamada `use_figma`):

```js
const ARROW=(parent,x1,y1,x2,y2,id)=>{const w=Math.abs(x2-x1)+20,h=Math.abs(y2-y1)+20;const ox=Math.min(x1,x2)-10,oy=Math.min(y1,y2)-10;const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><defs><marker id="'+id+'" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#5F5F5F"/></marker></defs><path d="M'+(x1-ox)+','+(y1-oy)+' L'+(x2-ox)+','+(y2-oy)+'" stroke="#5F5F5F" stroke-width="1.5" fill="none" marker-end="url(#'+id+')"/></svg>';const n=figma.createNodeFromSvg(svg);n.name='flecha '+id;parent.appendChild(n);n.x=ox;n.y=oy;return n;};
```

Cada flecha necesita su propio `id` (`m1`…`m10`) o el `marker-end` se resuelve al primero y todas apuntan igual.

**Corrección comprobada:** el importador SVG de Figma **descarta `<marker>`**: la flecha entra como línea sin punta. Cada flecha se dibuja como frame de 20 px de ancho con dos hijos: el `VECTOR` de la línea y un triángulo relleno de 9×9 (`punta mN`, `G[600]`) cuyo vértice cae exactamente en el borde del destino. El mapa nuevo tiene 10/10 puntas; el mapa previo de la app (`2013:2`) quedó con 16 flechas sin punta por este motivo y **no se tocó** (fuera del alcance de esta feature).

## 8. Cierre de nombres
- `2025:2` quedó nombrada `Frame`: renombrar a `fila Sitio público · desktop · 1`.
- Cabeceras nuevas: `fila Sitio público · mapa de navegación`, `fila Sitio público · desktop · 2`, `fila Sitio público · desktop · 3`, `fila Sitio público · mobile`.
- Orden final del lienzo `11:2` (35 hijos): 25 cabecera del mapa, 26 `mapa · sitio público`, 27 cabecera desktop 1, 28 fila 1, 29 cabecera desktop 2, 30 fila 2, 31 cabecera desktop 3, 32 fila 3, 33 cabecera mobile, 34 fila mobile.
