# Contratos de la API

## GET /api/health

Permite confirmar que el servidor se encuentra activo.

**Respuesta:** `200 OK`

---

## GET /api/books

Devuelve la colección completa.

**Respuesta:** `200 OK`

La respuesta contiene:

```json
{
  "data": [],
  "total": 0
}
```

### Filtro por autor

```text
GET /api/books?author=garcia
```

La búsqueda no diferencia entre mayúsculas y minúsculas y permite coincidencias parciales.

### Filtro por disponibilidad

```text
GET /api/books?available=true
```

El parámetro solamente admite `true` o `false`.

Los dos filtros pueden utilizarse juntos.

---

## GET /api/books/:bookId

Consulta un libro utilizando su identificador.

Ejemplo:

```text
GET /api/books/3
```

- `200`: libro encontrado.
- `400`: identificador inválido.
- `404`: identificador válido pero inexistente.

---

## POST /api/books

Crea un nuevo libro.

El cliente debe enviar:

```json
{
  "title": "El Hobbit",
  "author": "J. R. R. Tolkien",
  "publicationYear": 1937,
  "available": true
}
```

El servidor genera automáticamente el `id`.

**Respuesta:** `201 Created`

---

## PATCH /api/books/:bookId

Realiza una modificación parcial.

Ejemplo:

```json
{
  "available": false
}
```

No es necesario enviar todos los campos.

El campo `id` no puede modificarse.

**Respuesta:** `200 OK`

---

## DELETE /api/books/:bookId

Elimina un libro existente.

Ejemplo:

```text
DELETE /api/books/4
```

**Respuesta:** `204 No Content`

No se envía contenido en el cuerpo de la respuesta.

---

## Validaciones

La API comprueba:

- `title` y `author` como textos no vacíos.
- `publicationYear` como entero entre 1450 y el año actual.
- `available` como booleano.
- `id` como entero positivo.
- Body JSON como objeto.
- Propiedades permitidas durante PATCH.
- Existencia del libro antes de actualizar o eliminar.
