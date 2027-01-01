export function textValue(data: FormData, name: string) {
  return String(data.get(name) ?? "").trim();
}

export function requiredText(data: FormData, name: string, label: string) {
  const value = textValue(data, name);
  if (!value) throw new Error(`Completa el campo ${label.toLowerCase()}.`);
  return value;
}

export function dateValue(data: FormData, name: string) {
  const value = new Date(textValue(data, name));
  if (Number.isNaN(value.getTime()))
    throw new Error("Ingresa una fecha y hora válidas.");
  return value.toISOString();
}
