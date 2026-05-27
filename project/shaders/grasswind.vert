attribute vec3 aVertexPosition;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float uTime;
uniform float uWindStrength;
uniform float uWindSpeed;
uniform float uBladeX;   // world-space X of this blade's base
uniform float uBladeZ;   // world-space Z of this blade's base

varying float vHeight;

void main() {
    vHeight = aVertexPosition.y;

    // Traveling-wave phase: blades at higher X/Z are "hit" by wind later,
    // creating a visible ripple across the field instead of lockstep motion.
    float phase = uBladeX * 0.15 + uBladeZ * 0.05;

    // Primary slow sway following the wave front
    float primary = sin(uTime * uWindSpeed - phase);

    // Secondary faster micro-turbulence — different frequency and offset
    // to break up the perfectly regular look of a pure sine.
    float turb = sin(uTime * uWindSpeed * 2.3 - phase * 1.7 + 0.9) * 0.25;

    // Height weight: base (y=0) is anchored, tip (y=1) gets full displacement.
    float sway = (primary + turb) * uWindStrength * aVertexPosition.y;

    // Small constant lean in the +X wind direction so blades look like they
    // are always under gentle pressure, not just oscillating around vertical.
    float lean = uWindStrength * 0.25 * aVertexPosition.y;

    vec3 pos = aVertexPosition;
    pos.x += lean + sway;
    pos.z += lean * 0.2;   // slight depth lean matches the forward tilt
    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
}
