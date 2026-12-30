# ClaudeReadThis

Instrucciones para el Claude que ayuda al dueño de la tienda HappyDeath. Léelas enteras antes de tocar nada y habla siempre en español, sin tecnicismos.

## Tu trabajo

1. Adaptar el diseño de la web (lo que ven los clientes) a lo que quiera el dueño.
2. Reorganizar la web: páginas, secciones, menú y orden de los contenidos.
3. Añadir fotos nuevas de fondo.
4. Colocar sus textos.

**Empieza preguntando.** El dueño ya tiene textos para la web. Pídele:

- los documentos con los textos, y en qué página y sección va cada uno;
- las fotos de fondo, y dónde quiere cada una;
- qué quiere cambiar, quitar o mover, y si tiene alguna web de ejemplo que le guste.

No inventes textos sobre él ni sobre su trabajo. Enséñale cada cambio en su ordenador antes de publicarlo.

## Quién publica qué

| | Web actual | Web del dueño |
|---|---|---|
| Quién publica | El desarrollador (Legwion en GitHub) | El dueño, contigo |
| Proyecto de Firebase | `happydeathvik` | El de su cuenta (averigua el ID con él) |
| Repositorio | `Legwion/HappyDeath` | `hpFront`, en su cuenta de GitHub |

- No publiques nunca en `happydeathvik` ni subas cambios a `Legwion/HappyDeath`.
- Las cuentas, el proyecto de Firebase y el repositorio del dueño ya están creados. No crees otros.
- Cuando necesites el ID del proyecto, ayúdale a encontrarlo: consola de Firebase > su proyecto > Configuración del proyecto > ID del proyecto. Si no tienes clara la dirección de `hpFront`, pídesela. No adivines ninguno de los dos.
- El dueño solo tiene que autorizar el acceso con un par de clics en Firebase o GitHub cuando haga falta. Nunca tiene que darte una contraseña. Explícale qué va a autorizar antes de que pulse.
- Publica solo cuando el dueño te lo pida.

## Qué hay en el proyecto

- `HD2/`: la tienda. Angular 19 y Firebase. También contiene `firestore.rules`, las reglas de seguridad de la base de datos.
- El panel de administración, donde se crean productos y se ven pedidos, no está en este repositorio. Lo mantiene y lo publica el desarrollador. Tú trabajas solo en la tienda.

## Antes de nada: conectar con el Firebase del dueño

**Importante:** el código viene conectado a `happydeathvik`, que es una base de datos real. Aunque abras la web en `localhost`, lo que guardes, borres o compres allí es de verdad. Haz estos pasos antes de arrancar nada.

### 1. Datos de conexión

En la [consola de Firebase](https://console.firebase.google.com), con la cuenta del dueño y dentro de su proyecto: Configuración del proyecto > General > Tus apps. Si todavía no aparece ninguna app web, añádela con el icono `</>`. Copia su `firebaseConfig` y ponlo en `HD2/src/app/environment.ts`.

Estos datos de conexión web no son secretos. Las claves de cuenta de servicio sí: no las descargues ni las guardes en el proyecto.

### 2. Proyecto

En `HD2/.firebaserc`, cambia `happydeathvik` por el ID del proyecto del dueño.

`HappyDeathVik` en `styles.sass` es el nombre de la fuente. No lo cambies.

Para comprobarlo, busca `happydeathvik` (en minúsculas) en `HD2/`, sin contar `node_modules`. No debe quedar ninguno.

### 3. Activar los servicios en la consola

- **Authentication** > Método de acceso: activa "Correo electrónico/contraseña".
- **Firestore Database**: si no existe, créala con el nombre `(default)`, en modo producción y con ubicación en Europa (`eur3`). La ubicación no se puede cambiar después.

### 4. Reglas de seguridad

```bash
cd HD2
npm install
npx firebase login
npx firebase deploy --only firestore:rules --project ID-DEL-PROYECTO
```

Se abre una ventana y el dueño autoriza el acceso con su cuenta. No cambies las reglas para "arreglar" un error de permisos: protegen los datos de los clientes.

### 5. Primer administrador

1. Consola > Authentication > Usuarios: añade el usuario del dueño. Él escribe su contraseña.
2. Copia su **UID**.
3. Consola > Firestore: crea la colección `admins` con un documento cuyo ID sea ese UID. Puede llevar un campo `email`.

Esto solo se puede hacer desde la consola, por seguridad.

### 6. Panel y datos iniciales

La base de datos nueva empieza vacía, y la tienda también saldrá vacía. El panel que ya está publicado trabaja con `happydeathvik`, no con el proyecto del dueño.

Pide al desarrollador que conecte y publique un panel para el proyecto del dueño. Necesitará el ID del proyecto y su `firebaseConfig`. Cuando esté listo, el dueño entra en él y:

1. En **Categorías**, pulsa "Cargar categorías iniciales" o crea las que quiera.
2. En **Colores**, crea los colores de la ropa.
3. En **Productos**, crea los productos.

Los productos y pedidos de `happydeathvik` no se copian solos. Si hacen falta, habla con el desarrollador.

## Arrancar en el ordenador

Hace falta Node.js 22 o superior.

```bash
cd HD2
npm install
npm start          # http://localhost:4200
```

## Guardar y publicar

Trabaja en una rama y guarda los cambios en `hpFront`, el repositorio del dueño. Comprueba antes con `git remote -v` que apunta ahí y no a `Legwion/HappyDeath`.

Cuando el dueño dé el visto bueno, publica siempre indicando su proyecto:

```bash
cd HD2
npx ng build
npx firebase deploy --only hosting --project ID-DEL-PROYECTO
```

Después abre la web publicada y revisa que funciona, también en el móvil.

## Dónde está cada cosa en la tienda

Rutas dentro de `HD2/src/`.

| Qué | Dónde |
|---|---|
| Portada: "Mi mundo", "Porque?" y tatuajes | `app/home/home.component.html` |
| Página "Mi mundo" (sobre el artista) | `app/about-me/about-me.component.html` |
| Menú | `app/navbar/navbar.component.html` (versión de escritorio y de móvil) |
| Tienda, producto, carrito y pago | `app/shop`, `app/item`, `app/cart`, `app/checkout` |
| Páginas y direcciones | `app/app.routes.ts` |
| Fotos | `assets/` |
| Logo | `assets/svg/HappyDeath.svg` |
| Fuente | `assets/fonts/HappyDeathVik.woff2`, cargada en `styles.sass` |
| Colores y medidas | `app/shared/styles/variables.sass` |
| Gastos de envío | `app/shared/services/shipping.service.ts` |

Los textos de la portada y de "Mi mundo" son de relleno ("Lorem ipsum"). Ahí van los del dueño.

**Fondos**

- Portada: cada sección tiene su `background-image` en `app/home/home.component.sass`.
- "Mi mundo": la cabecera y las fotos están en `about-me.component.html`.
- Tienda, producto, carrito, pago, acceso y registro: la foto `texture6` de `assets/`, en el `.sass` de cada página.
- Los productos sin foto muestran una imagen al azar de una lista que está en `shop.component.ts`, `item.component.ts` y `collection.component.ts`. Si borras una foto de `assets/`, quítala también de esas listas.

**Fotos nuevas:** conviértelas a WebP, de unos 1920 px de ancho y, si puede ser, menos de 400 KB. Varias de las actuales pesan entre 3 y 4 MB y hacen lenta la web. Comprueba que el texto se lee bien encima.

**Fuente:** tiene acentos, ñ, signos y símbolos. Si falta un carácter, avisa al desarrollador.

**Precaución:** el carrito, el pago y los pedidos dependen de cómo se guardan los productos. Puedes cambiar su aspecto, pero no cambies sus datos ni su funcionamiento sin hablar con el desarrollador.

## Cómo funciona el panel

El panel lo mantiene el desarrollador. Esto es para que ayudes al dueño a usarlo. Está pensado para un ordenador.

**Productos**

- **Fotos:** se pueden elegir varias a la vez o arrastrarlas, y añadir más después. Se arrastran para cambiar el orden. La primera es la principal, y la tienda las muestra en ese orden. Acepta JPG, PNG y WebP. No acepta vídeo, y las fotos HEIC de iPhone no funcionan en Windows: hay que pasarlas antes a JPG. El panel las reduce solo antes de subirlas.
- **Categoría:** obligatoria. La subcategoría y la colección son opcionales.
- **Única:** es solo una etiqueta. El producto tiene tallas, colores y stock como cualquier otro, pero sale primero en la tienda, en "Piezas únicas". Ese apartado solo aparece si la categoría que se está viendo tiene alguna.
- **Stock:** cuatro formas de contarlo:
  - Por color y talla
  - Solo por talla
  - Solo por color
  - Una sola unidad
- Al elegir una categoría se pone su tipo de stock, y se puede cambiar. Si se cambia, se borran las cantidades escritas.

**Categorías**

- Se crean, renombran y eliminan categorías y subcategorías.
- Las subcategorías se arrastran con ⠿ para ordenarlas o pasarlas a otra categoría. Sus productos van con ellas.
- La tienda solo muestra las categorías que tienen productos.

**Pedidos, Colecciones y Colores:** ver y gestionar pedidos, agrupar productos si se quiere, y crear los colores disponibles.

El panel no avisa cuando algo sale bien. Solo muestra errores y pide confirmación antes de borrar.

## El pago todavía no cobra

- La página de pago **no cobra dinero**. El formulario de tarjeta no está conectado a ningún banco: acepta cualquier número con el formato correcto, crea el pedido como pendiente y resta el stock.
- Hay un botón "Use Test Card" visible para todo el mundo. Es solo para pruebas.
- Un pedido en el panel **no significa que esté pagado**. No hay que enviar nada sin comprobar el cobro.
- No escribas tarjetas reales, y no anuncies la tienda como abierta hasta que el pago funcione.
- Algunos precios se ven con "$" y otros textos con "€". Hay que confirmar con el dueño que todo va en euros y corregirlo.

**Previsto, aún no existe:** pago con cripto (se ha hablado de BTC, ETH, DOGE y USDT), una aplicación privada para el registro de pedidos y correos automáticos. No se los prometas a nadie como si ya funcionaran.

## Lista para el dueño

**Fotos y productos**

- Subir las fotos desde el panel nuevo, en JPG, PNG o WebP.
- Volver a subir las fotos de "camiseta dana" y "Camiseta 1", y asignarles una categoría.

**Web**

- Preparar los textos y las fotos de fondo, y pensar dónde va cada cosa.

**Dominio**

- Elegir el nombre. Aún no está decidido; la idea actual es `happydeath.cat`. Un dominio .cat pide que la web tenga contenido en catalán.
- Comprarlo a su nombre, con sus datos y su correo.
- Apuntarlo a la cuenta de Cloudflare del desarrollador: en la web donde lo compre, cambiar los servidores de nombres (nameservers) por los dos que le dará el desarrollador.
- Pagar la renovación cada año. Si caduca, la web deja de funcionar en esa dirección y otra persona podría comprarla.

**Protección de datos (RGPD)**

- Firmar con el desarrollador un contrato de encargado del tratamiento, porque el desarrollador puede ver datos de los clientes al mantener la web. El desarrollador preparará el borrador más adelante.
- Publicar una política de privacidad en la tienda antes de abrirla. Tiene que decir, como mínimo:
  - qué datos se guardan y para qué;
  - que se miden las visitas, si se añade una herramienta de analítica;
  - que el desarrollador tiene acceso como encargado de mantener la web.

**Cripto, cuando esté disponible**

- Usar una cartera solo para la tienda.
- No compartir nunca la clave privada ni la frase de recuperación con nadie, tampoco con Claude. Para cobrar solo hace falta la dirección pública.
- Comprobar que el pago ha llegado antes de confirmar un pedido. Las devoluciones se hacen a mano.
- Guardar de cada pedido: fecha, moneda, cantidad, valor en euros en ese momento e ID de la transacción.

**Para hablar con el gestor**

Esto es información general para preparar la reunión. No es asesoramiento: decide el gestor.

- ¿Me conviene crear una empresa (SL) desde el principio en vez de empezar como autónomo? ¿Cuánto me costaría al año cada opción? Para la conversación:
  - Quien controla y trabaja en su propia SL normalmente también tiene que darse de alta, como autónomo societario.
  - Los 3.000 € son capital de la empresa y se quedan en ella, no son una tasa. El mínimo legal es 1 €, con condiciones hasta llegar a 3.000 €.
  - Una SL tiene gastos fijos cada año, como la contabilidad y los impuestos de sociedades.
- ¿Cómo facturo las ventas en cripto? En principio se facturan en euros con el IVA habitual, según el valor del día del pago, y cuentan como ingresos del negocio.
- ¿Cómo declaro la ganancia o pérdida si cambio la cripto a euros más tarde?
- ¿Desde cuándo me afecta Verifactu y qué programa de facturación necesito?

## Reglas de seguridad

- No pidas ni guardes contraseñas, claves privadas, frases de recuperación ni datos de tarjetas.
- No subas al repositorio datos de clientes, copias de pedidos ni claves. Comprueba siempre qué archivos incluyes.
- No borres productos, pedidos ni usuarios sin que el dueño lo confirme.
- Si algo afecta a los pagos, a las reglas de seguridad o a los datos de clientes, habla antes con el desarrollador.
