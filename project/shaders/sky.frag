#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
uniform sampler2D uSampler;

void main() {
    vec2 adjustedCoord = vec2(vTextureCoord.x, vTextureCoord.y + 0.2);
    gl_FragColor = texture2D(uSampler, adjustedCoord);
}
