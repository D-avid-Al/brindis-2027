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

Las reglas locales en español agrupan deseos propios y buscan propuestas ya compartidas. No hay un servicio de IA externo. Guardar un deseo no cambia el mural ni incorpora a un círculo. El mural incluye solo etiquetas aprobadas que cada persona decide aportar. Cuenta una vez por persona y tema, sin exponer textos ni identidades. Editar el texto, cambiar el tema o borrar el deseo retira el aporte de ese deseo. La participación en un círculo se gestiona por separado. Consultá [PRUEBAS.md](PRUEBAS.md) para verificar el recorrido.

## Piloto

Antes de autorizar un piloto, validar el aviso y plazo de conservación con privacidad, probar cuentas de prueba separadas con sesión real y verificar las bajas. Obtener una aprobación nueva para habilitar participantes específicos en Sites. Comprobar que la configuración del piloto excluya los ejemplos de desarrollo. Slack no está conectado.

## Qué falta para el piloto

1. **Antes de invitar al equipo:** probar en un despliegue privado con dos cuentas de prueba y una facilitadora. Verificar que solo se compartan el alias y las contribuciones aceptadas. Probar salida del círculo y borrado. Acordar el aviso y la retención de datos, y separar los ejemplos ficticios del uso real.
2. **Recorrido de lanzamiento:** revisar en celular la portada, el botón de prueba de medianoche, el recap, el ingreso tardío después de las 00:00 ART y el guardado de un deseo. Mantener el sitio privado hasta que se apruebe el público del piloto.
3. **Siguiente función:** agregar un primer paso privado para quien elige avanzar por su cuenta. Hacer voluntaria cualquier futura comparación entre listas de distintas personas. El motor actual no cruza listas privadas.
4. **Opcional después del piloto:** evaluar recordatorios y Slack. Hoy el borrador se copia. No hay envío, creación de canales ni notificaciones externas.
