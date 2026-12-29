# Despliegue independiente en Vercel

Esta rama conserva la misma aplicación y el mismo servicio de deseos. En Vercel, el acceso requiere una identidad de Firebase verificada por el servidor (no se confía en cabeceras de identidad de Sites). La base es una D1 dedicada a este piloto, con sus propias migraciones. No reutilizar la base privada de Sites.

## Variables del servidor

Configurar `FIREBASE_PROJECT_ID`, `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_APP_ID` para la aplicación Web Firebase del piloto. Autorizar el dominio exacto del despliegue en Firebase Authentication. `BRINDIS_FACILITATOR_EMAIL` es opcional; dejarlo vacío salvo que se autorice específicamente un facilitador.

Configurar `CLOUDFLARE_ACCOUNT_ID`, `BRINDIS_D1_DATABASE_ID` y `BRINDIS_D1_API_TOKEN` en Vercel. El token debe ser específico para D1, secreto, con el menor alcance disponible y nunca almacenarse en Git ni enviarse al navegador. Aplicar `drizzle/0000_exotic_maria_hill.sql` y `drizzle/0001_temas_voluntarios.sql` a una base nueva, una sola vez. No ejecutar migraciones sobre otra base. La API REST tiene límites de frecuencia: este modo está pensado para un piloto acotado.

Sin configuración completa la API falla de forma explícita y no simula guardados. Antes de compartir, verificar el ingreso con una cuenta de prueba, guardar un deseo ficticio, cerrar sesión y volver a entrar, y confirmar que otro usuario no puede leerlo. No compartir todavía un enlace como versión funcional si esas pruebas no se completaron.

## Revisión voluntaria por IA

Aplicar también una sola vez `drizzle/0002_revision_ia.sql`. Activar `BRINDIS_AI_REVIEW=1` únicamente en el entorno de producción con D1 y Firebase configurados y el proceso de revisión autorizado. El usuario decide expresamente si permite revisión de su deseo; la clasificación inmediata sigue funcionando sin IA. `node scripts/review-ai.mjs queue` obtiene exclusivamente deseos compartidos pendientes con consentimiento y sin identidad; `node scripts/review-ai.mjs apply` acepta por stdin un JSON con decisiones de categoría. Guardar solo categorías generales, nunca frases ni datos personales. El proceso durante dos semanas depende de la disponibilidad del equipo autorizado de Windows y no garantiza revisión continua.
