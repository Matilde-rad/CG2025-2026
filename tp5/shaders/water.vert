attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform sampler2D uSampler2; // waterMap (heightmap)
uniform float uTime;

varying vec2 vTextureCoord;

void main() {

    vec2 animatedTexCoord = aTextureCoord + vec2(uTime * 0.05, uTime * 0.03);

    float height = texture2D(uSampler2, animatedTexCoord).r;

    float displacement = height * 0.3;

    vec3 newPosition = aVertexPosition + aVertexNormal * displacement;

    gl_Position = uPMatrix * uMVMatrix * vec4(newPosition, 1.0);

    vTextureCoord = animatedTexCoord;
}