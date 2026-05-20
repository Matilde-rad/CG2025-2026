#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vNormal;

uniform sampler2D uSampler;

void main() {
    vec4 color = texture2D(uSampler, vTextureCoord);
    
    // Simple lighting based on normal to emphasize the rock shape
    float light = max(0.4, dot(normalize(vNormal), normalize(vec3(1.0, 1.0, 1.0))));
    
    gl_FragColor = vec4(color.rgb * light, color.a);
}
