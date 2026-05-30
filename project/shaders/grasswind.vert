attribute vec3 aVertexPosition;   // already world-space (blade base + scaled local vert)
attribute vec2 aTextureCoord;     // .s = blade phase, .t = height weight (0 base, 1 tip)

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform float uTime;
uniform float uWindStrength;
uniform float uWindSpeed;

// Minimal slice of WebCGF's light struct so CGFlight.update() can find
// uLight[0].position on this shader. The library transforms the world
// sun position into eye space and writes it here each frame.
struct lightProperties { vec4 position; };
uniform lightProperties uLight[1];

const float AMBIENT_FLOOR = 0.25;

varying float vHeight;
varying float vLighting;

void main() {
    float phase  = aTextureCoord.s;
    float weight = aTextureCoord.t;

    vHeight = weight;

    // Primary slow sway following the traveling wave front; secondary faster
    // micro-turbulence breaks up the regular sine. Both weighted by height so
    // tips swing while bases stay anchored.
    float primary = sin(uTime * uWindSpeed - phase);
    float turb    = sin(uTime * uWindSpeed * 2.3 - phase * 1.7 + 0.9) * 0.25;
    float sway = (primary + turb) * uWindStrength * weight;

    // Small constant lean in +X so blades look under steady pressure.
    float lean = uWindStrength * 0.25 * weight;

    vec3 pos = aVertexPosition;
    pos.x += lean + sway;
    pos.z += lean * 0.2;

    // Blade faces are vertical so dot(N, sun) is ~0 overhead. Use up
    // instead so grass lights like the ground.
    vec3 Nworld = vec3(0.0, 1.0, 0.0);
    vec3 N = normalize((uNMatrix * vec4(Nworld, 0.0)).xyz);
    vec3 sunDir = normalize(uLight[0].position.xyz);
    vLighting = AMBIENT_FLOOR + (1.0 - AMBIENT_FLOOR) * max(dot(N, sunDir), 0.0);

    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
}
