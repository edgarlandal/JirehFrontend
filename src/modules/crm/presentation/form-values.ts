export function textValue(data: FormData, name: string) {
  return String(data.get(name) ?? "").trim();
}

export function requiredText(data: FormData, name: string, label: string) {
  const value = textValue(data, name);
  if (!value) throw new Error(`Completa el campo ${label.toLowerCase()}.`);
  return value;
}

function isOption<T extends string>(
  value: string,
  options: Record<T, string>,
): value is T {
  return Object.hasOwn(options, value);
}

export function optionValue<T extends string>(
  data: FormData,
  name: string,
  options: Record<T, string>,
) {
  const value = textValue(data, name);
  if (!isOption(value, options))
    throw new Error("Selecciona una opción válida de la lista.");
  return value;
}

export function dateValue(data: FormData, name: string) {
  const value = new Date(textValue(data, name));
  if (Number.isNaN(value.getTime()))
    throw new Error("Ingresa una fecha y hora válidas.");
  return value.toISOString();
}
