#ifdef GL_ES
precision highp float;
#endif

uniform float uTime;

void main() {
    float g = 0.35 + 0.25 * sin(uTime * 2.0);
    gl_FragColor = vec4(0.08, g, 0.08, 1.0);
}
