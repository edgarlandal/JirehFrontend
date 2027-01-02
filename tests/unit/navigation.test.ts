import { expect, test } from "vitest";
import { sections } from "@/components/navigation";
import { config } from "@/middleware";
import { safeReturnPath } from "@/modules/auth/domain/redirect";

const paths = [...sections.map(({ href }) => href), "/perfil"];

test.each(paths)("%s requires a session and survives the login", (href) => {
  expect(config.matcher).toContain(`${href}/:path*`);
  expect(safeReturnPath(`${href}?search=a&offset=20`)).toBe(`${href}?search=a&offset=20`);
});
