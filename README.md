# Laboratorio 14 Pedidos y carrito de la tienda

El laboratorio 14 continúa el catálogo de la semana 13. Django conserva los
productos y registra pedidos con sus líneas. React presenta el catálogo, el
detalle, el ingreso, el carrito y los pedidos del usuario.

## Ejecutar el laboratorio 14

Desde la raíz del proyecto, en PowerShell con Python 3.12 o superior:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:DJANGO_SECRET_KEY = [guid]::NewGuid().ToString() + [guid]::NewGuid().ToString()
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_catalog
.\.venv\Scripts\python.exe manage.py createsuperuser
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

Abre http://127.0.0.1:8000/admin/ e ingresa con el administrador para crear
dos usuarios normales de prueba. Usa credenciales propias para cada cuenta.
En otra terminal, con Node.js compatible con Vite:

```powershell
cd lab14/frontend
npm ci
npm run dev
```

Abre http://127.0.0.1:5192. Si cambias el origen de React, configúralo en
`LAB_ALLOWED_ORIGIN` antes de iniciar Django. Si cambias el puerto de Django,
configura `VITE_API_BASE_URL` con la URL completa del prefijo `/api/`.

## Diseño y observaciones

| Pieza | Servidor Django | Cliente React |
| --- | --- | --- |
| Catálogo | Modelos y API de categorías y productos | Catálogo y detalle |
| Ingreso | POST /api/auth/login/ autentica y emite token | Formulario, usuario en la cabecera y salida |
| Carrito | Verifica precio y existencias al confirmar | Context compartido y persistencia en localStorage |
| Pedidos | GET y POST /api/orders/ exigen TokenAuthentication e IsAuthenticated | Confirmación del carrito y Mis pedidos |

El carrito se guarda en el cliente para navegar y recargar sin perder las
selecciones. También funciona antes de iniciar sesión. El total en React es
provisional. Django toma el precio de cada producto de la base de datos y
guarda ese precio en la línea del pedido.

El stock se descuenta al crear el pedido porque en esta semana se confirma el
pedido con estado Pendiente. Django usa una transacción y una actualización
condicionada a que existan suficientes unidades. Si una línea falla, se
revierten el pedido y los descuentos previos. Ante dos peticiones simultáneas,
la condición de stock y los bloqueos de escritura impiden vender la misma
unidad dos veces. Si se incorpora un pago posterior, se deberá definir la
reserva y la devolución de unidades al expirar o cancelar el pedido.

Para repetir la prueba, deja un producto con stock 1 desde el administrador.
Agrégalo al carrito en dos sesiones de navegador distintas antes de confirmar.
El primer POST devuelve 201 y el segundo 409. Cada cuenta consulta únicamente
sus pedidos. Ejecuta `manage.py test catalog orders` para las pruebas de Django.

## Referencia del laboratorio 13

El catálogo del laboratorio 13 se desarrolló a partir de la rama `lab12-servicios-web`.
Django sirve la API y el administrador. React muestra el catálogo y administra
productos mediante servicios que comparten un único cliente de Axios.

## Cómo ejecutar

Desde la raíz del repositorio en PowerShell, con Python 3.12 o superior:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:DJANGO_SECRET_KEY = [guid]::NewGuid().ToString() + [guid]::NewGuid().ToString()
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_catalog
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

En otra terminal, con una versión de Node.js compatible con Vite:

```powershell
cd lab13/frontend
npm ci
npm run dev
```

Abre http://127.0.0.1:5191. Para ingresar a http://127.0.0.1:8000/admin/, crea tu usuario
con `manage.py createsuperuser`. El cliente admite `VITE_API_BASE_URL` y Django acepta
un origen adicional mediante `LAB_ALLOWED_ORIGIN` si cambian los puertos.

## Estructura y API

- `catalog/` contiene los modelos, la migración, el administrador, los serializadores,
  las vistas y los datos de demostración.
- `lab13/frontend/src/components/` contiene el catálogo, las tarjetas y el formulario.
- `lab13/frontend/src/services/` contiene el cliente de Axios y los servicios de categorías y productos.
- La API se publica bajo `/api/catalog/`. Las rutas `categories/` y `products/` aceptan
  GET y POST. Sus rutas de detalle aceptan GET, PUT, PATCH y DELETE.
- `GET products/?category=<id>` devuelve los productos de la categoría seleccionada.
  Cada producto incluye `category` con su identificador, nombre y descripción.
- Para crear un producto, usa `multipart/form-data` con `name`, `description`, `price`,
  `stock`, `category_id` e `image`. En edición, la imagen existente se conserva si no envías otra.

## Verificación

Ejecuta `manage.py test catalog` en Django y `npm run build` y `npm run lint` en el
cliente. El catálogo de muestra incluye 3 categorías y 8 productos con imágenes.
