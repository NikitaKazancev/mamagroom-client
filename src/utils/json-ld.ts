// Keep editable text inside the JSON-LD script element.
export const jsonLd = (schema: unknown) =>
	JSON.stringify(schema).replace(/</g, '\\u003c')
