
attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform float timeFactor;

varying vec2 vTextureCoord;
uniform sampler2D uSampler2;

uniform float normScale;

void main() {
	  vec3 offset = vec3(0.0, 0.0, 0.0);
    

 
      vec4 pos = vec4(aVertexPosition + offset, 1.0);
      pos.x += sin(timeFactor) * 5.0;    // shake along X in model space

      gl_Position = uPMatrix * uMVMatrix * pos;
}

