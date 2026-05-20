attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

varying vec2 vTextureCoord;
varying vec3 vNormal;

float rand(vec3 co) {
    return fract(sin(dot(co.xyz ,vec3(12.9898,78.233,45.5432))) * 43758.5453);
}

void main() {
    vTextureCoord = aTextureCoord;
    vNormal = (uNMatrix * vec4(aVertexNormal, 0.0)).xyz;

    // Vertex perturbation
    float offset = rand(aVertexPosition) * 0.2;
    vec3 perturbedPosition = aVertexPosition + aVertexNormal * offset;

    gl_Position = uPMatrix * uMVMatrix * vec4(perturbedPosition, 1.0);
}
