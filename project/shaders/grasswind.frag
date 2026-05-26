#ifdef GL_ES
precision highp float;
#endif

varying float vHeight;

void main() {
    float shade = 0.28 + 0.15 * vHeight;
    gl_FragColor = vec4(0.07, shade, 0.07, 1.0);
}
