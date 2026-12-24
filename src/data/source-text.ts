// Preserve a literal BOM, as Node's UTF-8 string reads do. Reject malformed bytes
// before they can turn into indistinguishable replacement characters.
export const sourceText = (bytes: Uint8Array, path: string) => {
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch (error) {
    throw new Error(`Invalid UTF-8 in ${path}`, { cause: error });
  }
};
