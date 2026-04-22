#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D uSampler;  // waterTex
uniform sampler2D uSampler2; // waterMap
uniform float uTime;

void main() {

    vec2 distortion = texture2D(uSampler2, vTextureCoord + uTime * 0.02).rg * 0.05;

    vec2 finalTexCoord = vTextureCoord + distortion;

    vec4 color = texture2D(uSampler, finalTexCoord);

    gl_FragColor = color;
}