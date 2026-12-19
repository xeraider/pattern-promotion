// Forms can be sent without using the page, so a field may be missing or a file.
export function textValue(formData, field) {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}
