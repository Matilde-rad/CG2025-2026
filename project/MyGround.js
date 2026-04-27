import { CGFobject, CGFappearance } from '../lib/CGF.js';

export class MyGround extends CGFobject {
    constructor(scene, size, divs) {
        super(scene);
        this.size = size; this.divs = divs;
        this.initBuffers();
        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.6, 0.6, 0.6, 1);
        this.material.setDiffuse(0.8, 0.8, 0.8, 1);
        this.material.setSpecular(0.05, 0.05, 0.05, 1);
        this.material.setShininess(5);
        this.material.loadTexture('textures/mineTop.png');
        this.material.setTextureWrap('REPEAT', 'REPEAT');
    }
    initBuffers() {
        this.vertices = []; this.indices = []; this.normals = []; this.texCoords = [];
        const step = this.size / this.divs, half = this.size / 2, rep = 20;
        for (let i = 0; i <= this.divs; i++) {
            for (let j = 0; j <= this.divs; j++) {
                this.vertices.push(-half + j*step, 0, -half + i*step);
                this.normals.push(0, 1, 0);
                this.texCoords.push(j/this.divs*rep, i/this.divs*rep);
            }
        }
        const cols = this.divs + 1;
        for (let i = 0; i < this.divs; i++)
            for (let j = 0; j < this.divs; j++) {
                const tl = i*cols+j;
                this.indices.push(tl, tl+cols, tl+1, tl+1, tl+cols, tl+cols+1);
            }
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    display() { this.material.apply(); super.display(); }
}
