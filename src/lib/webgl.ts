let supported: boolean | undefined;

/**
 * Whether this browser can create a WebGL 2 context, which three.js needs.
 * The answer is kept: browsers limit how many contexts a page may open.
 */
export function supportsWebGL(): boolean {
  if (supported !== undefined) return supported;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    supported = gl !== null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    supported = false;
  }
  return supported;
}
