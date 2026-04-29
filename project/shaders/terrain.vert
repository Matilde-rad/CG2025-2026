attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

uniform sampler2D heightMap;

varying vec2 vTextureCoord;

void main() {
    vTextureCoord = aTextureCoord;

    float height = texture2D(heightMap, vTextureCoord).r;

    float scale = 15.0;

    vec3 pos = aVertexPosition;
    pos.y += height * scale;

    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
}