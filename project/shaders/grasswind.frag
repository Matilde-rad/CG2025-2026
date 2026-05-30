#ifdef GL_ES
precision highp float;
#endif

varying float vHeight;
varying float vLighting;

void main() {
    float shade = 0.28 + 0.15 * vHeight;
    vec3 color = vec3(0.07, shade, 0.07);
    gl_FragColor = vec4(color * vLighting, 1.0);
}
