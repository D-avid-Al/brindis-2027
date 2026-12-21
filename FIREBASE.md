# Acceso con Firebase para Brindis

Este modo es opt-in. Sin cambiar BRINDIS_AUTH_PROVIDER, Brindis sigue usando su acceso actual de Sites.
El acceso del hosting se administra por separado: un Site privado puede pedir ChatGPT antes de que cargue
Brindis. Para un piloto que no dependa de ChatGPT, usar un entorno separado que permita llegar al login de Brindis
sin abrir la demo existente ni compartir su base. Usar una D1 de pruebas propia con ambas migraciones.

1. En un proyecto de Firebase dedicado a Brindis, registrá una app Web. En Authentication habilitá Google y
   Email/Password con Email link. Agregá el dominio HTTPS del piloto a Authorized domains. Para pruebas
   locales, usá un proyecto de pruebas y autorizá el host local que realmente uses.
2. En el Worker del piloto configurá BRINDIS_AUTH_PROVIDER=firebase y FIREBASE_PROJECT_ID,
   FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN y FIREBASE_APP_ID con los campos de la app Web.
   Para npm run dev, usá un archivo local ignorado (.dev.vars) con esos mismos nombres.
   No se necesita una cuenta de servicio, una contraseña ni una clave privada.
3. Probá Google, el enlace por mail en el mismo navegador y en otro navegador, cierre de sesión,
   dos listas aisladas y el acceso desde móvil. Usá solo cuentas y deseos de prueba.

Los usuarios se identifican por el ID verificado por Firebase y no por el correo que escribe el visitante.
Los deseos anteriores de Sites no se trasladan ni se enlazan automáticamente. No cambiar el proveedor
sobre la base de un piloto real sin decidir antes cómo migrar identidades y conservar sus listas.
