#ifdef GL_ES
precision highp float;
#endif

uniform vec3 uColorBase;
uniform vec3 uColorTip;

varying float vHeight;
varying float vLighting;

void main() {
    vec3 color = mix(uColorBase, uColorTip, vHeight);
    gl_FragColor = vec4(color * vLighting, 1.0);
}
