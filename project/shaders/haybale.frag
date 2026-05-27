#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

uniform sampler2D uSampler;

void main() {
    vec4 texColor = texture2D(uSampler, vTextureCoord);

    // Basic lighting
    vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
    float diffuse = max(0.5, dot(normalize(vNormal), lightDir));

    vec3 finalColor = texColor.rgb * diffuse;

    gl_FragColor = vec4(finalColor, texColor.a);
}
