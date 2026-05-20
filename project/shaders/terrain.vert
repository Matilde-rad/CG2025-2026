attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform sampler2D heightMap;

varying vec2 vTextureCoord;
varying float vLighting;

void main() {
    vTextureCoord = aTextureCoord;

    float h = texture2D(heightMap, vTextureCoord).r;
    float scale = 7.0;

    // Calculate simple normal from height neighbors
    float step = 0.01;
    float hL = texture2D(heightMap, vTextureCoord - vec2(step, 0.0)).r;
    float hR = texture2D(heightMap, vTextureCoord + vec2(step, 0.0)).r;
    float hD = texture2D(heightMap, vTextureCoord - vec2(0.0, step)).r;
    float hU = texture2D(heightMap, vTextureCoord + vec2(0.0, step)).r;

    vec3 N = normalize(vec3((hL - hR) * scale, 2.0, (hD - hU) * scale));
    vec3 L = normalize(vec3(50.0, 70.0, 30.0));

    // Calculate lighting in vertex shader
    vLighting = 0.3 + 0.7 * max(dot(N, L), 0.0);

    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition.x, aVertexPosition.y + h * scale, aVertexPosition.z, 1.0);
}