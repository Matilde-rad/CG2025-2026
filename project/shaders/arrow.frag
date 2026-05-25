#ifdef GL_ES
precision highp float;
#endif

uniform vec4 uArrowColor;
uniform float uTime;

void main() {
    float brightness = 0.75 + 0.25 * sin(uTime * 4.0);
    gl_FragColor = vec4(uArrowColor.rgb * brightness, uArrowColor.a);
}
