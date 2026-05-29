// Cloud puff vertex shader.

attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

varying vec3 vObjPos;
varying vec3 vEyeNormal;
varying vec3 vEyePos;

void main() {
    vObjPos = aVertexPosition;
    vEyeNormal = (uNMatrix * vec4(aVertexNormal, 0.0)).xyz;
    vec4 eyePos = uMVMatrix * vec4(aVertexPosition, 1.0);
    vEyePos = eyePos.xyz;
    gl_Position = uPMatrix * eyePos;
}
