attribute vec3 aVertexPosition;   // already world-space (blade base + scaled local vert)
attribute vec2 aTextureCoord;     // .s = blade phase, .t = height weight (0 base, 1 tip)

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float uTime;
uniform float uWindStrength;
uniform float uWindSpeed;

varying float vHeight;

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
    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
}
