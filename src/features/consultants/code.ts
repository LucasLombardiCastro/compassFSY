/**
 * Consultant code: first letter of the first name + first letter of the last
 * surname + a sequential number, e.g. "Ana Souza" -> AS1, "Ana Silva" -> AS2.
 * The number keeps codes unique when initials repeat.
 */
export function splitConsultantName(fullName: string): {
  firstName: string;
  lastName: string;
} {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) {
    return { firstName: parts[0] ?? "", lastName: "" };
  }
  return {
    firstName: parts[0] ?? "",
    lastName: parts[parts.length - 1] ?? "",
  };
}

function initial(value: string): string {
  const normalized = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z]/g, "");
  return (normalized.charAt(0) || "X").toUpperCase();
}

export function buildConsultantCode(
  firstName: string,
  lastName: string,
  existingCodes: Iterable<string> = []
): string {
  const lastSurname = lastName.trim().split(/\s+/).filter(Boolean).pop() ?? "";
  const prefix = `${initial(firstName)}${initial(lastSurname || firstName)}`;
  const pattern = new RegExp(`^${prefix}(\\d+)$`);
  let highest = 0;

  for (const code of existingCodes) {
    const match = pattern.exec(code.trim().toUpperCase());
    if (!match) continue;
    highest = Math.max(highest, Number(match[1]));
  }

  return `${prefix}${highest + 1}`;
}
