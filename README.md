# Mini Proyecto - API HTTP de Biblioteca

API HTTP desarrollada con Node.js y TypeScript para administrar una colección de libros almacenada temporalmente en memoria.

El proyecto utiliza únicamente el módulo nativo `node:http`, por lo que no depende de Express ni de una biblioteca externa de enrutamiento.

## Tecnologías

- Node.js
- TypeScript
- npm
- Git
- GitHub
- curl / Postman / Thunder Client

## Requisitos

- Node.js versión LTS
- npm
- Git

## Instalación

Clona el repositorio y entra en la carpeta:

```bash
git clone <URL_DEL_REPOSITORIO>
cd mini_proyecto
```

Instala las dependencias:

```bash
npm install
```

## Ejecutar en desarrollo

```bash
npm run dev
```

El servidor quedará disponible en:

```text
http://localhost:3000
```

## Verificar tipos

```bash
npm run typecheck
```

## Compilar

```bash
npm run build
```

## Ejecutar la versión compilada

```bash
npm start
```

## Comprobación completa

```bash
npm run check
```

## Libros iniciales

La API inicia con cuatro registros. El libro `Clean Code` de `Robert C. Martin` se conserva como el registro principal solicitado para el proyecto.

Los demás datos utilizados en esta versión son diferentes a los ejemplos originales de la actividad.

## Endpoints

| Método | Ruta | Descripción | Respuesta |
|---|---|---|---|
| GET | `/api/health` | Comprueba el estado del servidor | 200 |
| GET | `/api/books` | Consulta todos los libros | 200 |
| GET | `/api/books?author=...` | Busca por autor | 200 |
| GET | `/api/books?available=true` | Filtra por disponibilidad | 200 |
| GET | `/api/books/:bookId` | Consulta un libro específico | 200 / 400 / 404 |
| POST | `/api/books` | Registra un libro | 201 |
| PATCH | `/api/books/:bookId` | Modifica parcialmente un libro | 200 |
| DELETE | `/api/books/:bookId` | Elimina un libro | 204 |

## Ejemplos de prueba

### Consultar todos los libros

```bash
curl.exe -i http://localhost:3000/api/books
```

### Buscar por autor

```bash
curl.exe -i "http://localhost:3000/api/books?author=garcia"
```

### Filtrar libros disponibles

```bash
curl.exe -i "http://localhost:3000/api/books?available=true"
```

### Consultar un libro

```bash
curl.exe -i http://localhost:3000/api/books/3
```

### Crear un libro

```bash
curl.exe -i -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d "{\"title\":\"El Hobbit\",\"author\":\"J. R. R. Tolkien\",\"publicationYear\":1937,\"available\":true}"
```

### Actualizar disponibilidad

```bash
curl.exe -i -X PATCH http://localhost:3000/api/books/2 -H "Content-Type: application/json" -d "{\"available\":false}"
```

### Eliminar un libro

```bash
curl.exe -i -X DELETE http://localhost:3000/api/books/4
```

## Casos de error

La API controla situaciones como:

- Identificadores inválidos.
- Libros inexistentes.
- JSON mal formado.
- Campos obligatorios ausentes.
- Tipos de datos incorrectos.
- Años de publicación fuera del rango permitido.
- Filtros de disponibilidad diferentes de `true` o `false`.
- Intentos de modificar el `id`.
- Rutas que no existen.

## Códigos HTTP utilizados

- `200 OK`: consulta o actualización correcta.
- `201 Created`: creación correcta.
- `204 No Content`: eliminación correcta sin cuerpo.
- `400 Bad Request`: solicitud inválida.
- `404 Not Found`: libro o ruta inexistente.
- `500 Internal Server Error`: error inesperado.

## Importante

Los libros se almacenan solamente en memoria. Si el servidor se reinicia, los cambios realizados mediante POST, PATCH o DELETE se pierden.

## Autor

Luna Loaiza
