import { CGFobject } from '../../../lib/CGF.js';

export class MyGrassBlade extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -0.06, 0,  0,
             0.06, 0,  0,
            -0.06, 1,  0,
             0.06, 1,  0,
             0,    0, -0.06,
             0,    0,  0.06,
             0,    1, -0.06,
             0,    1,  0.06,
        ];

        this.normals = [
            0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1,
            1, 0, 0,  1, 0, 0,  1, 0, 0,  1, 0, 0,
        ];

        this.texCoords = [
            0, 0,  1, 0,  0, 1,  1, 1,
            0, 0,  1, 0,  0, 1,  1, 1,
        ];

        this.indices = [
            0, 1, 2,  1, 3, 2,
            1, 0, 3,  0, 2, 3,
            4, 5, 6,  5, 7, 6,
            5, 4, 7,  4, 6, 7,
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
