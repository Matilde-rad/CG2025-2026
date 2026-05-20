import { CGFobject } from '../../../lib/CGF.js';

export class MyCube extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -0.5, 0, -0.5,  0.5, 0, -0.5,  0.5, 0,  0.5, -0.5, 0,  0.5,
            -0.5, 1,  0.5,  0.5, 1,  0.5,  0.5, 1, -0.5, -0.5, 1, -0.5,
            -0.5, 0, -0.5, -0.5, 0,  0.5, -0.5, 1,  0.5, -0.5, 1, -0.5,
             0.5, 0,  0.5,  0.5, 0, -0.5,  0.5, 1, -0.5,  0.5, 1,  0.5,
            -0.5, 0,  0.5,  0.5, 0,  0.5,  0.5, 1,  0.5, -0.5, 1,  0.5,
             0.5, 0, -0.5, -0.5, 0, -0.5, -0.5, 1, -0.5,  0.5, 1, -0.5,
        ];

        this.normals = [
             0, -1,  0,  0, -1,  0,  0, -1,  0,  0, -1,  0,
             0,  1,  0,  0,  1,  0,  0,  1,  0,  0,  1,  0,
            -1,  0,  0, -1,  0,  0, -1,  0,  0, -1,  0,  0,
             1,  0,  0,  1,  0,  0,  1,  0,  0,  1,  0,  0,
             0,  0,  1,  0,  0,  1,  0,  0,  1,  0,  0,  1,
             0,  0, -1,  0,  0, -1,  0,  0, -1,  0,  0, -1,
        ];

        this.indices = [];
        for (let face = 0; face < 6; face++) {
            const base = face * 4;
            this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }

        this.texCoords = [];
        for (let face = 0; face < 6; face++) {
            this.texCoords.push(0, 1,  1, 1,  1, 0,  0, 0);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
