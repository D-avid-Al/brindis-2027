# Brindis · Deseos 2027

Prototipo privado de Año Nuevo para TELUS Digital. Proyecto de Sites conservado en .openai/hosting.json. No crear otro Site.

## Restauración desde el ZIP

Descomprimir en una carpeta vacía. El ZIP contiene el árbol de fuentes del commit indicado en el nombre. Ejecutar el instalador de Sites con node <plugin-root>/scripts/install-dependencies.mjs, después node --test tests/*.test.ts y node <plugin-root>/scripts/build-site.mjs. Para integrarlo con el historial, abrir primero el mismo proyecto con el asistente de fuentes de Sites y restaurar los cambios sobre ese checkout sin sustituir .git. Conservar el identificador, las migraciones y el acceso privado. El ZIP no contiene personas, datos de producción, dependencias instaladas ni secretos.

## Datos y permisos

D1 con binding DB, autenticación en Sites. BRINDIS_FACILITATOR_EMAIL se configura como secreto del Site y nunca se emite al cliente. La lista se filtra por el identificador autenticado. El panel trabaja con datos agregados y textos publicados voluntariamente. Los operadores de la base tienen acceso técnico a datos sin cifrado de aplicación. Usar exclusivamente datos ficticios en esta prueba.

## Prueba local

Tras el build, aplicar cada migración una vez con node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_exotic_maria_hill.sql. El entorno de desarrollo debe aportar identidad de prueba. La producción usa exclusivamente las cabeceras de Sites. No reutilizar credenciales de producción en desarrollo.

## Piloto

Antes de autorizar un piloto, validar el aviso y plazo de conservación con privacidad, probar cuentas de prueba separadas con sesión real y verificar las bajas. Obtener una aprobación nueva para habilitar participantes específicos en Sites. Retirar los ejemplos ficticios al pasar a un piloto real. Slack no está conectado.

## Qué falta para el piloto

1. **Antes de invitar al equipo:** probar en un despliegue privado con dos cuentas de prueba y una facilitadora. Verificar que solo se compartan el alias y las contribuciones aceptadas; probar salida del círculo y borrado. Acordar el aviso y la retención de datos, y separar los ejemplos ficticios del uso real.
2. **Recorrido de lanzamiento:** revisar en celular la portada, el botón de prueba de medianoche, el recap, el ingreso tardío después de las 00:00 ART y el guardado de un deseo. Mantener el sitio privado hasta que se apruebe el público del piloto.
3. **Siguiente función:** agregar un primer paso privado para quien elige avanzar por su cuenta. Hacer voluntaria cualquier futura comparación entre listas de distintas personas; el motor actual no cruza listas privadas.
4. **Opcional después del piloto:** evaluar recordatorios y Slack. Hoy el borrador se copia; no hay envío, creación de canales ni notificaciones externas.
