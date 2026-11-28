# Laboratorio 13 Catálogo de comercio electrónico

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
