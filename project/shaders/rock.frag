#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vNormal;

uniform sampler2D uSampler;

// Minimal slice of WebCGF's light struct so CGFlight.update() can find
// uLight[0].position on this shader. The library transforms the world
// sun position into eye space and writes it here each frame.
struct lightProperties { vec4 position; };
uniform lightProperties uLight[1];

void main() {
    vec4 color = texture2D(uSampler, vTextureCoord);

    vec3 sunDir = normalize(uLight[0].position.xyz);
    float lambert = max(dot(normalize(vNormal), sunDir), 0.0);
    float light = 0.15 + 0.85 * lambert;

    gl_FragColor = vec4(color.rgb * light, color.a);
}
