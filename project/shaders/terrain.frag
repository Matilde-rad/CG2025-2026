#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying float vLighting;

uniform sampler2D uSampler;
uniform sampler2D uDirt;
uniform sampler2D uPathMask;
uniform float uTileFactor;
uniform float uDirtTile;

void main() {
    vec3 grass = texture2D(uSampler, fract(vTextureCoord * uTileFactor)).rgb;
    vec3 dirt  = texture2D(uDirt,    fract(vTextureCoord * uDirtTile)).rgb;
    float w    = texture2D(uPathMask, vTextureCoord).r;
    vec3 color = mix(grass, dirt, w);
    gl_FragColor = vec4(color * vLighting, 1.0);
}
