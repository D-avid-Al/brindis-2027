# Brindis · Deseos 2027

Prototipo privado de Año Nuevo para TELUS Digital. El vínculo con el Site existente está en el archivo local ignorado por Git `.openai/hosting.json`. Conservá ese vínculo al restaurar el proyecto.

## Restauración desde el ZIP

Descomprimir en una carpeta vacía. El ZIP contiene el árbol de fuentes del commit indicado en el nombre. Ejecutar el instalador de Sites con node <plugin-root>/scripts/install-dependencies.mjs, después los controles de PRUEBAS.md y node <plugin-root>/scripts/build-site.mjs. Para integrarlo con el historial, abrir primero el mismo proyecto con el asistente de fuentes de Sites y restaurar los cambios sobre ese checkout sin sustituir .git. Conservar el identificador, las migraciones y el acceso privado. El ZIP no contiene personas, datos de producción, dependencias instaladas ni secretos.

## Datos y permisos

D1 con binding DB, autenticación en Sites. BRINDIS_FACILITATOR_EMAIL se configura como secreto del Site y nunca se emite al cliente. La lista se filtra por el identificador autenticado. El panel trabaja con datos agregados y textos publicados voluntariamente. Los operadores de la base tienen acceso técnico a datos sin cifrado de aplicación. Usar exclusivamente datos ficticios en esta prueba.

## Prueba local

1. Usá Node 24 y las dependencias bloqueadas del proyecto. Para el build de Sites, recuperá la configuración local de este mismo Site desde su checkout autorizado. La configuración no se incluye en Git.
2. Desde el proyecto ejecutá `node <plugin-root>/scripts/build-site.mjs`. Para una D1 local vacía aplicá las dos migraciones, en orden y una sola vez.

       node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_exotic_maria_hill.sql
       node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_temas_voluntarios.sql

   En una base local ya inicializada verificá las columnas e índices antes de aplicar solo lo pendiente. La segunda migración agrega `shared_topic`, inicialmente nulo, e indexa el tema y la persona. Nunca borres datos para repetir una migración.
3. Ejecutá `npm run dev` y abrí la URL local indicada. El perfil portátil de Sites simula una identidad. La lista de ejemplos y el ensayo de medianoche se habilitan en desarrollo. No uses cuentas ni secretos de producción en pruebas locales.

## Afinidad y mural

Las reglas locales en español agrupan deseos similares. No hay un servicio de IA externo. Al guardar, el formulario ofrece sumar automáticamente al mural el tema reconocido y no sensible (opción visible, activada inicialmente); cada persona puede desactivarla o retirar su aporte desde Mis deseos. Cuenta una vez por persona y tema, sin exponer textos ni identidades, con los temas más elegidos primero. Editar el texto, cambiar el tema o borrar el deseo retira su aporte anterior. La interfaz principal ya no ofrece círculos; se conservan las tablas y datos históricos sin migraciones destructivas. Consultá [PRUEBAS.md](PRUEBAS.md) para verificar el recorrido.

## Portada y tipografías

La portada horizontal usa el primer fotograma del video mientras carga o si falla, con el mismo encuadre. En pantallas verticales estrechas y con movimiento reducido se evita descargar el video. Las fuentes latinas de la portada (Playfair Display, Cormorant Garamond y Plus Jakarta Sans) se sirven con el proyecto, igual que Fraunces y DM Sans en el interior. Los archivos WOFF2 y sus licencias SIL OFL están en `public/tipografia`.

## Antes de un piloto

1. Validar el aviso de privacidad y el plazo de conservación. Mantener el acceso privado hasta que se autorice a cada participante.
2. En un entorno de pruebas privado y autorizado, verificar el estado de las migraciones y aplicar solo las pendientes. La versión del mural requiere `0001_temas_voluntarios.sql`. El código por sí solo no migra D1.
3. Probar con dos sesiones independientes y una de facilitación. Verificar que el mural solo cuente aportes voluntarios, que el grupo vea únicamente los alias y las contribuciones autorizadas, y que funcionen la salida y el borrado.
4. Revisar la portada y el ingreso después de las 00:00 de Buenos Aires en un teléfono. El ensayo de medianoche y los círculos de ejemplo se prueban en desarrollo. El build de distribución debe ocultar los controles de prueba y conservar el acceso de quienes ya participaban en un ejemplo anterior.
5. Slack se limita a un borrador que se puede copiar. No se envían mensajes, se crean canales ni se administran invitaciones desde Brindis.

## Referencias del recap

Las imágenes del recap son ilustrativas. Hitos públicos: [Expansión en Argentina y Asia-Pacífico](https://www.telusdigital.com/about/newsroom/telus-digital-expands-in-asia-and-argentina-to-meet-growing-demand-for-ai-and-cx-solutions), [alianza con Cresta](https://www.telusdigital.com/about/newsroom/telus-digital-partners-with-cresta-to-deliver-ai-agents-and-augment-human-agents-in-customer-experience), [reconocimiento en habilitación de IA](https://www.telusdigital.com/about/newsroom/telus-digital-named-leader-in-2026-nelsonhall-neat-evaluation-for-ai-enablement-services) y [premios](https://www.telusdigital.com/about/awards).
