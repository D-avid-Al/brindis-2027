# Cómo verificar Brindis

## En un minuto

Recorrido vigente: guardar dos deseos similares con el aporte automático activado; comprobar que el mural los agrupa en un tema y cuenta una sola persona. Desactivar el aporte antes de guardar otro deseo, comprobar que queda privado, y probar una frase ambigua o sensible. La lista de deseos permite retirar aportes. El recorrido de círculos de la versión anterior ya no se ofrece en la interfaz; sus pruebas históricas siguen comprobando que no se alteren datos previos.

Usá solo datos ficticios. La vista previa local de Sites ofrece una identidad simulada. El acceso real requiere el proveedor configurado para ese entorno.

1. Elegí **Entrar**. En la primera visita recorré los tres pasos o elegí **Saltar**. Usá **Guía** para repetirlos. Probá las flechas, Tab y Escape. Al cerrarla, el borrador o el alias que estabas editando deben seguir ahí.
2. Guardá «Quiero soltarme hablando inglés» y «Tener más fluidez en las calls en inglés». Probá también «Cultivar tomates en el balcón». En **Mis deseos** hay dos de inglés y uno de huerta. Al guardar, el mural queda igual.
3. Elegí **Sumar «Hablar inglés» al mural** en un deseo o **Sumar al mural** junto al tema en **Mis deseos**. La etiqueta cuenta una vez por persona. Probá editar el deseo aportado y después borrarlo. Una edición real retira su aporte y el nuevo texto queda privado. «Tener tiempo para lo que importa», «Quiero correr y nadar» y «No tengo ganas de nadar» quedan sin sugerencia.
4. En el ejemplo **Café en inglés**, **Conocer el círculo** permite revisar el objetivo y el alias. Cambiar el alias anula la aceptación anterior. **Seguir por mi cuenta** no incorpora a nadie.
5. Para probar el plan, aceptá compartir el alias y elegí **Confirmar y sumarme**. Usá la idea sugerida, marcá **Me encargo**, agregá un paso y completalo. Recargá para comprobar la fecha, el estado y la persona responsable.
6. Para retirar los datos de prueba, borrá tus propios mensajes y pasos, salí del círculo y eliminá tus deseos. Salir quita tu alias y tus mensajes. Si quedan otras personas, los pasos del grupo permanecen sin atribución a quien salió.

La portada usa el video horizontal de Antigravity y su primer fotograma con el mismo encuadre como fondo de carga. En vertical estrecho y con movimiento reducido se conserva el encuadre estático. El botón **Probar medianoche** solo está disponible en desarrollo y no cambia el reloj del servidor.

## Revisión visual

- Repetí la entrada desde la portada en escritorio y a 390 px. Con el campo vacío, **Dame ideas** abre sugerencias. Elegir una deja la frase lista para editar. En desarrollo, **Ejemplos ficticios** abre los casos de prueba.
- Con varios temas, verificá que la cantidad de personas figure junto a cada intención. Si hay más de cinco temas, expandí la lista. El foco pasa al sexto y vuelve al tema elegido al regresar desde su recomendación.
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
