#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying float vLighting;

uniform sampler2D uSampler;

void main() {
    // V already carries the tiling (running arc-length * textureDensity).
    // U just goes 0->1 across the strip width.
    vec4 texColor = texture2D(uSampler, fract(vTextureCoord));
    gl_FragColor = vec4(texColor.rgb * vLighting, texColor.a);
}
