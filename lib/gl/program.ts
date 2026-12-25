const VERTEX = `attribute vec2 a; varying vec2 v; void main(){ v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

export type Program = {
  gl: WebGLRenderingContext;
  set: (name: string, ...values: number[]) => void;
  draw: () => void;
  dispose: () => void;
};

/** One full-screen triangle and a fragment shader. That is all either effect needs. */
export function createProgram(canvas: HTMLCanvasElement, fragment: string, alpha = false): Program | null {
  const gl = canvas.getContext("webgl", { alpha, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.error(gl.getShaderInfoLog(shader));
      return null;
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const locations = new Map<string, WebGLUniformLocation | null>();
  return {
    gl,
    set(name, ...values) {
      if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
      const location = locations.get(name)!;
      if (values.length === 1) gl.uniform1f(location, values[0]);
      else if (values.length === 2) gl.uniform2f(location, values[0], values[1]);
      else gl.uniform3f(location, values[0], values[1], values[2]);
    },
    draw() {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
