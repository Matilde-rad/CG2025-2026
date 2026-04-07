import {CGFobject, CGFappearance} from '../lib/CGF.js';
import {MyQuad} from './MyQuad.js';

/**
 * MyUnitCubeQuad
 * @constructor
 * @param scene - Reference to MyScene object
 * @param texTop - Texture for top face (+Y)
 * @param texFront - Texture for front face (+Z)
 * @param texRight - Texture for right face (+X)
 * @param texBack - Texture for back face (-Z)
 * @param texLeft - Texture for left face (-X)
 * @param texBottom - Texture for bottom face (-Y)
 */
export class MyUnitCubeQuad extends CGFobject {
	constructor(scene, texTop, texFront, texRight, texBack, texLeft, texBottom) {
		super(scene);
		this.quad = new MyQuad(scene);

		// Store textures
		this.texTop = texTop;
		this.texFront = texFront;
		this.texRight = texRight;
		this.texBack = texBack;
		this.texLeft = texLeft;
		this.texBottom = texBottom;

		// Create material for applying textures
		this.material = new CGFappearance(scene);
		this.material.setAmbient(0.1, 0.1, 0.1, 1);
		this.material.setDiffuse(0.9, 0.9, 0.9, 1);
		this.material.setSpecular(0.1, 0.1, 0.1, 1);
		this.material.setShininess(10.0);
	}

	display() {
		// Top face (y = +0.5)
		this.scene.pushMatrix();
		this.scene.translate(0, 0.5, 0);
		this.scene.rotate(-Math.PI / 2, 1, 0, 0);
		if (this.texTop) {
			this.material.setTexture(this.texTop);
			this.material.apply();
			// Apply NEAREST filtering for pixelated textures
			this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
		}
		this.quad.display();
		this.scene.popMatrix();

		// Front face (z = +0.5)
		this.scene.pushMatrix();
		this.scene.translate(0, 0, 0.5);
		if (this.texFront) {
			this.material.setTexture(this.texFront);
			this.material.apply();
			this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
		}
		this.quad.display();
		this.scene.popMatrix();

		// Right face (x = +0.5)
		this.scene.pushMatrix();
		this.scene.translate(0.5, 0, 0);
		this.scene.rotate(Math.PI / 2, 0, 1, 0);
		if (this.texRight) {
			this.material.setTexture(this.texRight);
			this.material.apply();
			this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
		}
		this.quad.display();
		this.scene.popMatrix();

		// Back face (z = -0.5)
		this.scene.pushMatrix();
		this.scene.translate(0, 0, -0.5);
		this.scene.rotate(Math.PI, 0, 1, 0);
		if (this.texBack) {
			this.material.setTexture(this.texBack);
			this.material.apply();
			this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
		}
		this.quad.display();
		this.scene.popMatrix();

		// Left face (x = -0.5)
		this.scene.pushMatrix();
		this.scene.translate(-0.5, 0, 0);
		this.scene.rotate(-Math.PI / 2, 0, 1, 0);
		if (this.texLeft) {
			this.material.setTexture(this.texLeft);
			this.material.apply();
			this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
		}
		this.quad.display();
		this.scene.popMatrix();

		// Bottom face (y = -0.5)
		this.scene.pushMatrix();
		this.scene.translate(0, -0.5, 0);
		this.scene.rotate(Math.PI / 2, 1, 0, 0);
		if (this.texBottom) {
			this.material.setTexture(this.texBottom);
			this.material.apply();
			this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
		}
		this.quad.display();
		this.scene.popMatrix();
	}
}
