attribute vec3 aVertexPosition;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float uTime;

void main() {
    float sway = sin(uTime * 2.0) * 0.5 * aVertexPosition.y;
    vec3 pos = aVertexPosition + vec3(sway, 0.0, 0.0);
    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
}
