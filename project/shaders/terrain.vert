attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform sampler2D heightMap;

// Minimal slice of WebCGF's light struct; CGFlight.update() writes the
// eye-space sun direction into uLight[0].position each frame.
struct lightProperties { vec4 position; };
uniform lightProperties uLight[1];

const float AMBIENT_FLOOR = 0.15;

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

    vec3 Nworld = normalize(vec3((hL - hR) * scale, 2.0, (hD - hU) * scale));
    // uLight[0].position is eye space; lift the heightmap normal to match.
    vec3 N = normalize((uNMatrix * vec4(Nworld, 0.0)).xyz);
    vec3 sunDir = normalize(uLight[0].position.xyz);

    vLighting = AMBIENT_FLOOR + (1.0 - AMBIENT_FLOOR) * max(dot(N, sunDir), 0.0);

    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition.x, aVertexPosition.y + h * scale, aVertexPosition.z, 1.0);
}