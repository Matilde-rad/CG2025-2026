import {CGFobject} from '../lib/CGF.js';
/**
 * MyUnitCube
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCube extends CGFobject {
	constructor(scene) {
		super(scene);
		this.initBuffers();
	}

	initBuffers() {
		this.vertices = [
			// Front face (z = +0.5)
			-0.5, -0.5,  0.5,	//0
			 0.5, -0.5,  0.5,	//1
			 0.5,  0.5,  0.5,	//2
			-0.5,  0.5,  0.5,	//3
			// Back face (z = -0.5)
			 0.5, -0.5, -0.5,	//4
			-0.5, -0.5, -0.5,	//5
			-0.5,  0.5, -0.5,	//6
			 0.5,  0.5, -0.5,	//7
			// Top face (y = +0.5)
			-0.5,  0.5,  0.5,	//8
			 0.5,  0.5,  0.5,	//9
			 0.5,  0.5, -0.5,	//10
			-0.5,  0.5, -0.5,	//11
			// Bottom face (y = -0.5)
			-0.5, -0.5, -0.5,	//12
			 0.5, -0.5, -0.5,	//13
			 0.5, -0.5,  0.5,	//14
			-0.5, -0.5,  0.5,	//15
			// Right face (x = +0.5)
			 0.5, -0.5,  0.5,	//16
			 0.5, -0.5, -0.5,	//17
			 0.5,  0.5, -0.5,	//18
			 0.5,  0.5,  0.5,	//19
			// Left face (x = -0.5)
			-0.5, -0.5, -0.5,	//20
			-0.5, -0.5,  0.5,	//21
			-0.5,  0.5,  0.5,	//22
			-0.5,  0.5, -0.5	//23
		];

		//Counter-clockwise reference of vertices
		this.indices = [
			// Front face
			0, 1, 2,
			0, 2, 3,
			// Back face
			4, 5, 6,
			4, 6, 7,
			// Top face
			8, 9, 10,
			8, 10, 11,
			// Bottom face
			12, 13, 14,
			12, 14, 15,
			// Right face
			16, 17, 18,
			16, 18, 19,
			// Left face
			20, 21, 22,
			20, 22, 23
		];

		this.normals = [
			// Front face
			0, 0, 1,
			0, 0, 1,
			0, 0, 1,
			0, 0, 1,
			// Back face
			0, 0, -1,
			0, 0, -1,
			0, 0, -1,
			0, 0, -1,
			// Top face
			0, 1, 0,
			0, 1, 0,
			0, 1, 0,
			0, 1, 0,
			// Bottom face
			0, -1, 0,
			0, -1, 0,
			0, -1, 0,
			0, -1, 0,
			// Right face
			1, 0, 0,
			1, 0, 0,
			1, 0, 0,
			1, 0, 0,
			// Left face
			-1, 0, 0,
			-1, 0, 0,
			-1, 0, 0,
			-1, 0, 0
		];


		//The defined indices (and corresponding vertices)
		//will be read in groups of three to draw triangles
		this.primitiveType = this.scene.gl.TRIANGLES;

		this.initGLBuffers();
	}
}
