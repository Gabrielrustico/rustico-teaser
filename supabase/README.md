# Apartado de empleados (rusti-co.cl/equipo)

Fichas, liquidaciones, vacaciones, asistencia y documentos firmados del equipo.
Los datos viven en Supabase, no en este repositorio (que es público).

## Puesta en marcha (una sola vez)

1. Crear un proyecto en supabase.com (región São Paulo).
2. **SQL Editor**: pegar `schema.sql`, cambiar el correo de ejemplo en
   `administradores` por el del administrador y ejecutar.
3. **Authentication → URL Configuration**:
   - Site URL: `https://www.rusti-co.cl/equipo/`
   - Redirect URLs: agregar `https://www.rusti-co.cl/equipo/`
4. **Project Settings → API**: copiar Project URL y la clave `anon public`
   en `SUPABASE_URL` y `SUPABASE_ANON_KEY` de `equipo/index.html`.
   La clave `service_role` nunca va en el código.

## Cómo se usa

- El administrador entra con su correo y crea una ficha por trabajador,
  con el correo que esa persona usará para entrar.
- Cada trabajador entra con un enlace que le llega al correo, sin contraseña.
  Ve solo lo suyo: marca entrada y salida, ve sus liquidaciones publicadas,
  su saldo de vacaciones, solicita días y descarga sus documentos firmados.
- Las marcas de asistencia son control interno. El registro legal sigue
  siendo el libro mientras no se use un sistema certificado por la DT.
- Los parámetros (UF, UTM, ingreso mínimo, topes, comisiones AFP) se
  revisan cada mes. Cada liquidación guarda los que usó.

Los cálculos están en `equipo/rrhh.js`.

## Indicadores mensuales (pestaña Indicadores, solo administradores)

1. **SQL Editor**: pegar y ejecutar `migraciones/2026-11-15-indicadores.sql`.
2. **GitHub → Settings → Secrets and variables → Actions**: agregar
   `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API → `service_role`), además de
   `FUDO_API_KEY` y `FUDO_API_SECRET`. La clave `service_role` va solo como secreto, nunca en el código.
3. La acción “Indicadores mensuales desde Fudo” calcula el mes actual y el anterior
   tres veces al día. Para cargar meses pasados: Actions → Run workflow → `meses`
   (ej. `2026-01,2026-02,…`).

Las cifras viven solo en Supabase: el repositorio y los registros de Actions son públicos,
así que el script no imprime montos. Metas y reseñas de Google se escriben a mano en la pestaña.

### Reseñas de Google automáticas

1. **SQL Editor**: pegar y ejecutar `migraciones/2026-11-15-resenas-google.sql`.
2. En Google Cloud (console.cloud.google.com): crear un proyecto, activar **Places API (New)**
   y crear una clave de API restringida a esa API. Guardarla en GitHub como `GOOGLE_PLACES_API_KEY`.
3. La acción guarda cada día el total de reseñas y las estrellas. Reseñas nuevas del mes =
   último total del mes − último total antes del mes.

## Cocina y barra: producción, merma y conteo (pestaña Cocina y barra)

1. **SQL Editor**: pegar y ejecutar `migraciones/2026-12-15-movimientos-stock.sql`.
2. Los secretos `FUDO_API_KEY`, `FUDO_API_SECRET` y `SUPABASE_SERVICE_ROLE_KEY` ya existen (los usan la carta y los indicadores).
3. **Actions → Movimientos de stock a Fudo → Run workflow** una vez, para cargar la lista de insumos y platos.
4. En la pestaña, **Resumen del mes → Insumos críticos**: elegir los 5 a 10 que se cuentan cada semana.

Cómo funciona:
- **Producción**: se anota cada tanda con lo que realmente salió. Fudo suma el elaborado y descuenta sus ingredientes según la receta.
- **Merma**: lo que se bota, con motivo. Puede ser un insumo, una preparación o un plato/trago completo (descuenta su receta).
- **Vencimientos**: cada producción lleva fecha de vencimiento. Todo el equipo ve las tandas vigentes ordenadas por vencimiento y las marca como terminadas o las bota (queda como merma).
- **Conteo**: conteo rápido de cualquier insumo, con los críticos primero. No cambia Fudo; guarda la diferencia con el stock de Fudo y su valor.
- La acción corre cada 15 minutos (8:00 a 1:00) y aplica los pendientes. Mientras un registro está pendiente, quien lo hizo puede anularlo.
- La API de Fudo no tiene producción ni merma: la acción ajusta el stock de cada ingrediente. Los valores son al costo bruto de Fudo.

## Contratos de trabajo con firma online (pestaña Equipo → Contratos)

1. **SQL Editor**: pegar y ejecutar `migraciones/2026-12-21-contratos.sql`.
2. En la app, **Contratos → Empleadores**: agregar cada sociedad que contrata, con RUT, representante legal, domicilio y la firma del representante (se dibuja en pantalla).
3. **Plantillas por cargo → Crear las plantillas sugeridas** (chef pizzaiolo, bartender, garzón(a) cajero(a), copero(a)). Se pueden editar y agregar más.

Cómo funciona:
- **Nuevo contrato**: se elige empleador, trabajador y plantilla; el texto se llena con la ficha. Avisa si la jornada supera 42 horas o el sueldo base es menor que el ingreso mínimo de Parámetros.
- El texto base trae funciones polivalentes comunes (art. 10 N° 3), propinas (las reparten los trabajadores y se transfieren cada semana), descuentos dentro de la ley, confidencialidad, término, datos personales y uso de imagen revocable. Lo que falte aparece como `[FALTA: …]` y no deja enviar.
- **Enviar a firma** congela el texto y guarda su huella SHA-256. Desde ahí nadie puede cambiarlo, ni un administrador.
- El trabajador ve el contrato al entrar, lo lee, escribe su nombre y RUT (debe coincidir con la ficha), dibuja su firma y acepta.
  Se registran fecha y hora del servidor, correo de la cuenta, IP y navegador. Es firma electrónica simple (Ley 19.799),
  que la Dirección del Trabajo acepta para contratos (Ord. 844/2023 y 585/2026).
- Ambos descargan el PDF con las dos firmas y una hoja de registro de la firma. Un contrato firmado no se borra: solo se anula, y queda el registro.
- Si la ficha decía "Sin contrato", al firmar pasa a la modalidad del contrato.
- Las plantillas sugeridas son un punto de partida: conviene que las revise un abogado o el contador.
- Recuerda registrar cada contrato en Mi DT dentro de los 15 días siguientes a su firma.
