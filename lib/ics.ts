/** Escapes text for an ICS property value (RFC 5545): backslash, semicolon, comma and line breaks. */
export function icsEscape(t: string): string {
  return t.split("\\").join("\\\\").split(";").join("\\;").split(",").join("\\,").split("\r").join("").split("\n").join("\\n");
}
