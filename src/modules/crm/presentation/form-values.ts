import { localDateTime, localDay } from "./labels";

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

/** Keeps the saved instant when the control was not touched, because it does not show seconds. */
export function editedDate(data: FormData, name: string, original: string) {
  return textValue(data, name) === localDateTime(new Date(original))
    ? original
    : dateValue(data, name);
}

export const invertedRangeMessage =
  "La fecha «desde» debe ser anterior o igual a la fecha «hasta».";

function localMidnight(day: string, offset = 0) {
  const [year, month, date] = (/^(\d{4})-(\d{2})-(\d{2})$/.exec(day) ?? [])
    .slice(1)
    .map(Number);
  if (year === undefined || month === undefined || date === undefined)
    return undefined;
  const start = new Date(year, month - 1, date);
  // Date turns February 31 into March 3, and the year 50 into 1950.
  if (start.getFullYear() !== year || start.getDate() !== date) return undefined;
  return new Date(year, month - 1, date + offset);
}

/** Local days that delimit the week of `day`, Monday to Sunday. An invalid day means today. */
export function weekOf(day: string) {
  const date = localMidnight(day) ?? new Date();
  const monday = date.getDate() - ((date.getDay() + 6) % 7);
  const shift = (days: number) =>
    localDay(new Date(date.getFullYear(), date.getMonth(), monday + days));
  return { previous: shift(-7), from: shift(0), until: shift(6), next: shift(7) };
}

/** Instants that cover whole local days, both included. An invalid day is left out. */
export function dayRange(from: string, until: string) {
  const nextDay = localMidnight(until, 1);
  return {
    from: localMidnight(from)?.toISOString(),
    // The API compares with microseconds and includes the limit.
    until:
      nextDay &&
      new Date(nextDay.getTime() - 1).toISOString().replace("Z", "999Z"),
  };
}
