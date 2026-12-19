# Cómo verificar Brindis

## En un minuto

1. Guardá «Quiero soltarme hablando inglés», «Tener más fluidez en las calls en inglés» y «Cultivar tomates en el balcón». La lista muestra Inglés conversacional con dos deseos y Huerta en casa con uno.
2. Abrí Café en inglés. Comprobá que la propuesta sea ficticia y el botón esté deshabilitado hasta aceptar qué compartir. Cambiar el alias invalida esa aceptación.
3. Sumate, elegí la idea sugerida, marcá Me encargo y agregá el paso. Completalo y recargá. El plan, la fecha y el estado deben persistir.
4. Para borrar la prueba eliminá los mensajes y pasos propios, salí del círculo y borrá los deseos. Salir retira el alias y los mensajes. Si quedan otras personas, los pasos del grupo permanecen sin atribución a quien salió.

## Alcance

- El reloj usa 2027-01-01T00:00:00-03:00 en Buenos Aires. El estado de Año Nuevo se prueba con instantes simulados.
- La afinidad funciona en el servidor de este Site, sin proveedores externos. Combina intenciones de un vocabulario en español, equivalencias y descartes de términos negativos, dudosos o potencialmente sensibles. Si el asunto es nuevo, compara la acción y al menos dos detalles de la lista propia o de propuestas activas. No compara listas de distintas personas.
- Dos deseos propios como «Hacer velas de soja» y «Fabricar velas de soja en casa» generan un tema privado. «Comprar velas de soja» queda aparte. Ningún tema privado crea por sí mismo un círculo.
- Las reglas pueden errar ante lenguaje figurado, frases complejas o vocabulario en otros idiomas. Cada persona puede cambiar el tema o dejarlo sin asignar. La detección de datos sensibles es parcial y conviene usar únicamente datos ficticios.
- En el círculo, **Preparar invitación** permite copiar un borrador con nombre y objetivo compartidos. Los ejemplos están marcados como ficticios. No incluye lista de integrantes, pasos, mensajes ni deseos; no se conecta con Slack ni cambia el acceso.
- **Editar paso** permite cambiar el texto o la fecha antes de completarlo, sin alterar quién se hace cargo. Solo puede editar quien se asignó el paso o quien lo creó si sigue disponible.
- No hay notificaciones externas ni actualización en tiempo real. Usá Actualizar en el plan para leer cambios de otras personas. Se muestran los 50 mensajes más recientes.
- Los perfiles de verificación y la base local de prueba no forman parte del despliegue.

## Verificación técnica

Con Node 24 se pueden ejecutar las pruebas sin credenciales ni una base remota.

    node --test tests/*.test.ts

La autorización se comprueba en el servidor. El adaptador de pruebas ejecuta las migraciones en SQLite en memoria. Incluye dos participantes y una identidad de facilitación. Las pruebas cubren la autorización por sesión, el rechazo de la incorporación sin consentimiento, la privacidad de notas, los cambios de responsable y los temas emergentes. Verificar las sesiones reales de usuarios diferentes antes de habilitar un piloto, previa autorización.

## Recuperación

Los archivos ZIP se generaron con git archive desde el commit remoto indicado en cada nombre. Para comprobar el commit completo se puede leer el comentario del ZIP con unzip -z. Comparar el SHA-256 con el registro de entrega y ejecutar unzip -t antes de extraer en una carpeta vacía. El punto de partida funcional anterior a la interfaz final está en 0c2715a9f5e6da222bdb3ef134599f105582e975. El repositorio del mismo Site conserva su historial. No se incluyen datos D1 ni secretos de producción.

Antes de publicar una restauración, confirmar que el Site sigue siendo privado, que DB está configurado y que la migración publicada coincide. No reiniciar ni vaciar D1 al recuperar código.
