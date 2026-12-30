# Cómo verificar Brindis

## En un minuto

Para verificar aportes usá una base de prueba aislada con dos cuentas ficticias. Nunca cargues ejemplos en la base real. La ruta principal de Vercel requiere Firebase y D1. La simulación está rotulada en `/demo` y `/demo?modo=interactivo#deseos`. El enlace anterior `/?demo=1` redirige a esta última ruta.

1. Elegí **Entrar** y recorré los tres pasos o elegí **Saltar**. Podés repetirlos con **Guía**. Si aún no hay aportes, el mural muestra un mensaje de espera sin ejemplos ni totales.
2. Guardá «Cultivar tomates en el balcón» con **Guardar en privado**. Comprobá que quede en **Mis deseos** al recargar y que el mural siga vacío en ambas cuentas.
3. Desde la primera cuenta, usá **Solo sumar al mural** con «Quiero soltarme hablando inglés» y «Tener más fluidez en las calls en inglés». El tema cuenta una persona. La otra cuenta debe ver el tema, sin frases ni nombres, al volver a la pestaña o tras 20 segundos en primer plano.
4. Sumate desde la segunda cuenta con consentimiento para el mural. El mismo tema pasa a dos personas. Retirá los aportes y la adhesión en la base de prueba. Comprobá que el mural vuelva a quedar vacío y los deseos privados sigan intactos.
5. Abrí la demo. Sus aportes ficticios y las acciones de esa pestaña no deben aparecer en la aplicación real.

La portada conserva el video de Antigravity y el encuadre estático para vertical o movimiento reducido. Antes de medianoche solo ofrece **Entrar**. Comprobá la transición con el reloj simulado en pruebas. En la aplicación solo la confirma el servidor.

## Revisión visual

- Repetí la entrada desde la portada en escritorio y a 390 px. Con el campo vacío, **Dame ideas** abre sugerencias. Elegir una deja la frase lista para editar. El banco de ejemplos queda limitado a la demo interactiva en desarrollo.
- Con varios temas, verificá que la cantidad de personas figure junto a cada intención. Si hay más de 18 temas, expandí la lista. El foco pasa al siguiente y vuelve al tema elegido al regresar desde su recomendación.
- Abrí una dirección de prueba de un círculo inaccesible. La alerta ofrece volver a escribir sin revelar detalles del grupo.

## Alcance

- El reloj usa 2027-01-01T00:00:00-03:00 en Buenos Aires. El estado de Año Nuevo se prueba con instantes simulados.
- La afinidad funciona en el servidor de este Site, sin proveedores externos. Combina intenciones de un vocabulario en español, equivalencias y descartes de términos negativos, dudosos o potencialmente sensibles. Si el asunto es nuevo, compara la acción y al menos dos detalles de la lista propia o de propuestas activas. No compara listas de distintas personas.
- El mural cuenta participantes distintos por etiqueta conocida y aceptada. No recibe frases, alias ni identificadores. Los temas emergentes de una lista y los títulos libres de propuestas quedan fuera. La escala crece de forma logarítmica con referencia de al menos 16 personas o del tema más concurrido. El número visible sigue siendo el real. Se muestran cinco temas destacados y un acceso al resto.
- Dos deseos propios como «Hacer velas de soja» y «Fabricar velas de soja en casa» generan un tema privado. «Comprar velas de soja» queda aparte. Ningún tema privado crea por sí mismo un círculo.
- Las reglas pueden errar ante lenguaje figurado, frases complejas o vocabulario en otros idiomas. Cada persona puede cambiar el tema o dejarlo sin asignar. La detección de datos sensibles es parcial y conviene usar únicamente datos ficticios.
- En el círculo, **Preparar invitación** permite copiar un borrador con nombre y objetivo compartidos. Los ejemplos están marcados como ficticios. No incluye lista de integrantes, pasos, mensajes ni deseos. No se conecta con Slack ni cambia el acceso.
- **Editar paso** permite cambiar el texto o la fecha antes de completarlo, sin alterar quién se hace cargo. Solo puede editar quien se asignó el paso o quien lo creó si sigue disponible.
- No hay notificaciones externas ni actualización en tiempo real. Usá Actualizar en el plan para leer cambios de otras personas. Se muestran los 50 mensajes más recientes.
- Los perfiles de verificación y la base local de prueba no forman parte del despliegue.

## Verificación técnica

Con Node 24 se pueden ejecutar las pruebas sin credenciales ni una base remota.

    node --import ./scripts/sites-env.mjs --test tests/*.test.ts tests/local-d1.test.mjs
    node node_modules/typescript/bin/tsc --noEmit --incremental false

En PowerShell, si Node no expande los patrones, usá lo siguiente.

    $pruebas = Get-ChildItem tests -File | Where-Object Name -Match '\.test\.(ts|mjs)$' | ForEach-Object { $_.FullName }
    node --import ./scripts/sites-env.mjs --test @pruebas

Las pruebas usan SQLite en memoria y Miniflare con D1 local temporal. Dos participantes simulados y una identidad de facilitación comprueban la migración sin publicar datos previos, el consentimiento, las altas y bajas, el recuento de personas, el aislamiento y los permisos del plan. El reloj se prueba antes, durante y después de la medianoche de Buenos Aires. Verificar sesiones reales separadas antes de un piloto autorizado.

## Recuperación

Cada ZIP de código se genera con git archive desde el commit indicado en su nombre. Para comprobar el commit completo se puede leer el comentario del ZIP con unzip -z. Comparar el SHA-256 con el registro de entrega y ejecutar unzip -t antes de extraer en una carpeta vacía. El punto de partida funcional anterior a la interfaz final está en 0c2715a9f5e6da222bdb3ef134599f105582e975. El repositorio del mismo Site conserva su historial. No se incluyen datos D1 ni secretos de producción.

Antes de publicar una restauración, confirmar que el Site sigue siendo privado, que DB está configurado y que la migración publicada coincide. No reiniciar ni vaciar D1 al recuperar código.
