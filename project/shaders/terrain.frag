#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying float vLighting;

uniform sampler2D uSampler;
uniform float uTileFactor;

void main() {
    vec4 texColor = texture2D(uSampler, fract(vTextureCoord * uTileFactor));
    gl_FragColor = vec4(texColor.rgb * vLighting, texColor.a);
}