import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { URL } from "node:url";

interface Book {
  id: number;
  title: string;
  author: string;
  publicationYear: number;
  available: boolean;
}

const PORT = Number(process.env.PORT ?? 3000);

const books: Book[] = [
  {
    id: 1,
    title: "Clean Code",
    author: "Robert C. Martin",
    publicationYear: 2008,
    available: true,
  },
  {
    id: 2,
    title: "Cien años de soledad",
    author: "Gabriel Garcia Marquez",
    publicationYear: 1967,
    available: true,
  },
  {
    id: 3,
    title: "El principito",
    author: "Antoine de Saint-Exupéry",
    publicationYear: 1943,
    available: false,
  },
  {
    id: 4,
    title: "La sombra del viento",
    author: "Carlos Ruiz Zafón",
    publicationYear: 2001,
    available: true,
  },
];

function sendJson(
  response: ServerResponse,
  statusCode: number,
  payload: unknown,
): void {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload));
}

function sendNoContent(response: ServerResponse): void {
  response.writeHead(204);
  response.end();
}

async function readJsonBody(
  request: IncomingMessage,
): Promise<unknown> {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf-8"));
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidBookId(value: string): boolean {
  return /^[1-9]\d*$/.test(value);
}

function findBook(bookId: string): Book | undefined {
  const id = Number(bookId);
  return books.find((book) => book.id === id);
}

function validationError(
  response: ServerResponse,
  message: string,
): void {
  sendJson(response, 400, {
    error: "VALIDATION_ERROR",
    message,
  });
}

function validatePublicationYear(value: unknown): boolean {
  const currentYear = new Date().getFullYear();

  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1450 &&
    value <= currentYear
  );
}

function getNextId(): number {
  return books.length === 0
    ? 1
    : Math.max(...books.map((book) => book.id)) + 1;
}

const server = createServer(async (request, response) => {
  try {
    const method = request.method ?? "GET";
    const requestUrl = new URL(
      request.url ?? "/",
      `http://${request.headers.host ?? "localhost"}`,
    );

    const { pathname, searchParams } = requestUrl;

    if (method === "GET" && pathname === "/api/health") {
      sendJson(response, 200, {
        status: "ok",
        booksInMemory: books.length,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (method === "GET" && pathname === "/api/books") {
      const authorFilter = searchParams.get("author");
      const availableFilter = searchParams.get("available");

      if (
        availableFilter !== null &&
        availableFilter !== "true" &&
        availableFilter !== "false"
      ) {
        validationError(
          response,
          "El filtro available solo acepta true o false",
        );
        return;
      }

      let result = [...books];

      if (authorFilter !== null) {
        const normalizedAuthor = authorFilter.trim().toLowerCase();

        result = result.filter((book) =>
          book.author.toLowerCase().includes(normalizedAuthor),
        );
      }

      if (availableFilter !== null) {
        const available = availableFilter === "true";
        result = result.filter((book) => book.available === available);
      }

      sendJson(response, 200, {
        data: result,
        total: result.length,
      });
      return;
    }

    const bookPathMatch = pathname.match(/^\/api\/books\/([^/]+)$/);

    if (bookPathMatch) {
      const bookId = bookPathMatch[1];

      if (!bookId || !isValidBookId(bookId)) {
        validationError(
          response,
          "El identificador del libro debe ser un entero positivo",
        );
        return;
      }

      const book = findBook(bookId);

      if (!book) {
        sendJson(response, 404, {
          error: "BOOK_NOT_FOUND",
          message: "No existe un libro con el identificador solicitado",
        });
        return;
      }

      if (method === "GET") {
        sendJson(response, 200, { data: book });
        return;
      }

      if (method === "PATCH") {
        const body = await readJsonBody(request);

        if (!isPlainObject(body)) {
          validationError(
            response,
            "El body debe ser un objeto JSON",
          );
          return;
        }

        const fields = Object.keys(body);

        if (fields.length === 0) {
          validationError(
            response,
            "Debe enviar al menos un campo para actualizar",
          );
          return;
        }

        const allowedFields = new Set([
          "title",
          "author",
          "publicationYear",
          "available",
        ]);

        if (fields.some((field) => !allowedFields.has(field))) {
          validationError(
            response,
            "El body contiene campos no permitidos",
          );
          return;
        }

        if ("id" in body) {
          validationError(
            response,
            "El identificador no puede modificarse",
          );
          return;
        }

        if ("title" in body) {
          if (
            typeof body.title !== "string" ||
            body.title.trim().length === 0
          ) {
            validationError(
              response,
              "El campo title es obligatorio y debe ser texto no vacío",
            );
            return;
          }
          book.title = body.title.trim();
        }

        if ("author" in body) {
          if (
            typeof body.author !== "string" ||
            body.author.trim().length === 0
          ) {
            validationError(
              response,
              "El campo author es obligatorio y debe ser texto no vacío",
            );
            return;
          }
          book.author = body.author.trim();
        }

        if ("publicationYear" in body) {
          if (!validatePublicationYear(body.publicationYear)) {
            validationError(
              response,
              "publicationYear debe ser un entero entre 1450 y el año actual",
            );
            return;
          }
          book.publicationYear = body.publicationYear as number;
        }

        if ("available" in body) {
          if (typeof body.available !== "boolean") {
            validationError(
              response,
              "El campo available debe ser booleano",
            );
            return;
          }
          book.available = body.available;
        }

        sendJson(response, 200, { data: book });
        return;
      }

      if (method === "DELETE") {
        const bookIndex = books.findIndex(
          (item) => item.id === book.id,
        );

        books.splice(bookIndex, 1);
        sendNoContent(response);
        return;
      }
    }

    if (method === "POST" && pathname === "/api/books") {
      const body = await readJsonBody(request);

      if (!isPlainObject(body)) {
        validationError(response, "El body debe ser un objeto JSON");
        return;
      }

      const requiredFields = [
        "title",
        "author",
        "publicationYear",
        "available",
      ];

      for (const field of requiredFields) {
        if (!(field in body)) {
          validationError(
            response,
            `El campo ${field} es obligatorio`,
          );
          return;
        }
      }

      if ("id" in body) {
        validationError(
          response,
          "El id no debe ser enviado por el cliente",
        );
        return;
      }

      if (
        typeof body.title !== "string" ||
        body.title.trim().length === 0
      ) {
        validationError(
          response,
          "El campo title debe ser texto no vacío",
        );
        return;
      }

      if (
        typeof body.author !== "string" ||
        body.author.trim().length === 0
      ) {
        validationError(
          response,
          "El campo author debe ser texto no vacío",
        );
        return;
      }

      if (!validatePublicationYear(body.publicationYear)) {
        validationError(
          response,
          "publicationYear debe ser un entero entre 1450 y el año actual",
        );
        return;
      }

      if (typeof body.available !== "boolean") {
        validationError(
          response,
          "El campo available debe ser booleano",
        );
        return;
      }

      const newBook: Book = {
        id: getNextId(),
        title: body.title.trim(),
        author: body.author.trim(),
        publicationYear: body.publicationYear as number,
        available: body.available,
      };

      books.push(newBook);

      sendJson(response, 201, { data: newBook });
      return;
    }

    sendJson(response, 404, {
      error: "ROUTE_NOT_FOUND",
      message: "La ruta solicitada no existe",
      method,
      path: pathname,
    });
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      sendJson(response, 400, {
        error: "INVALID_JSON",
        message: "El body contiene un JSON inválido",
      });
      return;
    }

    console.error("Error inesperado:", error);

    sendJson(response, 500, {
      error: "INTERNAL_SERVER_ERROR",
      message: "Ocurrió un error interno",
    });
  }
});

server.listen(PORT, () => {
  console.log(`Servidor disponible en http://localhost:${PORT}`);
});
