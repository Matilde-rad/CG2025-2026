import { CGFobject } from '../../../lib/CGF.js';

export class MyPrism extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        const inv    = 1.0 / Math.sqrt(1.25);
        const nMajor = inv;
        const nZ     = 0.5 * inv;

        this.vertices = [
            -0.5, 0, 0,
             0.5, 0, 0,
             0.0, 0, 1,

            -0.5, 1, 0,
             0.0, 1, 1,
             0.5, 1, 0,

            -0.5, 0, 0,
            -0.5, 1, 0,
             0.5, 1, 0,
             0.5, 0, 0,

             0.5, 0, 0,
             0.5, 1, 0,
             0.0, 1, 1,
             0.0, 0, 1,

             0.0, 0, 1,
             0.0, 1, 1,
            -0.5, 1, 0,
            -0.5, 0, 0,
        ];

        this.normals = [
            0, -1, 0,  0, -1, 0,  0, -1, 0,
            0,  1, 0,  0,  1, 0,  0,  1, 0,
            0,  0, -1,  0,  0, -1,  0,  0, -1,  0,  0, -1,
            nMajor, 0, nZ,  nMajor, 0, nZ,  nMajor, 0, nZ,  nMajor, 0, nZ,
            -nMajor, 0, nZ, -nMajor, 0, nZ, -nMajor, 0, nZ, -nMajor, 0, nZ,
        ];

        this.indices = [
            0, 1, 2,
            3, 4, 5,
            6, 7, 8,    6, 8, 9,
            10, 11, 12, 10, 12, 13,
            14, 15, 16, 14, 16, 17,
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
