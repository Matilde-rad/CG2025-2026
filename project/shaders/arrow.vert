attribute vec3 aVertexPosition;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

uniform float uTime;

void main() {
    float pulse = 1.0 + 0.05 * sin(uTime * 6.0);
    vec3 pos = aVertexPosition * pulse;
    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
}
