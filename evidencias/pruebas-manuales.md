# Evidencias de pruebas manuales

Estas pruebas sirven como guía para registrar las evidencias de funcionamiento del proyecto.

## 1. Estado del servidor

```bash
curl.exe -i http://localhost:3000/api/health
```

Resultado esperado: `200 OK`.

## 2. Listado inicial

```bash
curl.exe -i http://localhost:3000/api/books
```

Resultado esperado: `200 OK` y los cuatro libros iniciales.

## 3. Búsqueda por autor

```bash
curl.exe -i "http://localhost:3000/api/books?author=garcia"
```

Resultado esperado: `200 OK`.

## 4. Filtro por disponibilidad

```bash
curl.exe -i "http://localhost:3000/api/books?available=false"
```

Resultado esperado: `200 OK`.

## 5. Combinación de filtros

```bash
curl.exe -i "http://localhost:3000/api/books?author=ruiz&available=true"
```

Resultado esperado: `200 OK`.

## 6. Consulta por identificador existente

```bash
curl.exe -i http://localhost:3000/api/books/3
```

Resultado esperado: `200 OK`.

## 7. Identificador inválido

```bash
curl.exe -i http://localhost:3000/api/books/abc
```

Resultado esperado: `400 Bad Request`.

## 8. Libro inexistente

```bash
curl.exe -i http://localhost:3000/api/books/999
```

Resultado esperado: `404 Not Found`.

## 9. Crear un libro

```bash
curl.exe -i -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d "{\"title\":\"El Hobbit\",\"author\":\"J. R. R. Tolkien\",\"publicationYear\":1937,\"available\":true}"
```

Resultado esperado: `201 Created`.

## 10. Actualización parcial

```bash
curl.exe -i -X PATCH http://localhost:3000/api/books/2 -H "Content-Type: application/json" -d "{\"available\":false}"
```

Resultado esperado: `200 OK`.

## 11. Intento de modificar el id

```bash
curl.exe -i -X PATCH http://localhost:3000/api/books/2 -H "Content-Type: application/json" -d "{\"id\":50}"
```

Resultado esperado: `400 Bad Request`.

## 12. Eliminación

```bash
curl.exe -i -X DELETE http://localhost:3000/api/books/4
```

Resultado esperado: `204 No Content`.

## 13. Ruta inexistente

```bash
curl.exe -i http://localhost:3000/api/otra-ruta
```

Resultado esperado: `404 Not Found`.
