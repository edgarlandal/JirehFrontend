import { expect, test } from "vitest";
import { translateBackendError } from "@/lib/api/backend-error";

test("a known business error explains itself and names its field", () => {
  expect(translateBackendError(422, { detail: "Assigned user must be active" })).toEqual({
    status: 422,
    message: "El responsable ya no está activo. Elige a otra persona.",
    fields: ["assigned_to_id"],
  });
  expect(translateBackendError(409, { detail: "Record was modified" }).message).toBe("Otra persona modificó este registro.");
  expect(translateBackendError(403, { detail: "Only the author or an administrator can edit it" })).toMatchObject({
    status: 403,
    message: "Solo el autor o un administrador puede editar este comentario.",
  });
  expect(translateBackendError(409, { detail: "Cannot transition from OPEN to CLOSED" }).message).toMatch(/cambió de estado/);
});

test("validation details become field names", () => {
  const body = {
    error: "Validation Error",
    details: [
      { field: "body -> subject", message: "String should have at least 1 character" },
      { field: "body -> subject", message: "Another issue" },
      { field: "query -> limit", message: "Input should be less than 100" },
    ],
  };
  expect(translateBackendError(422, body).fields).toEqual(["subject", "limit"]);
});

test("a validator error without a field is still recognized", () => {
  const body = { details: [{ field: "body", message: "Value error, ends_at must be after starts_at" }] };
  expect(translateBackendError(422, body)).toMatchObject({
    message: "La hora de término debe ser posterior a la hora de inicio.",
    fields: ["ends_at"],
  });
});

test("a deactivated account ends the session", () => {
  expect(translateBackendError(400, { detail: "User inactive o disabled" }).status).toBe(401);
});

test.each([
  [409, { detail: "duplicate key value violates constraint users_pkey" }],
  [429, { error: "Rate limit exceeded: 100 per 1 minute" }],
  [422, { details: [{ field: "body -> <script>", message: "secret" }, null, "x"] }],
  [418, { detail: { nested: "secret" } }],
  [400, null],
])("unknown error %s never exposes the API text", (status, body) => {
  const result = translateBackendError(status, body);
  expect(result.status).toBe(status);
  expect(result.fields).toEqual([]);
  expect(result.message).not.toMatch(/secret|violates|limit|script/i);
  expect(result.message).not.toBe("");
});
