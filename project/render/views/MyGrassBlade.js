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
             0,    1,  0,    
             0,    0, -0.06, 
             0,    0,  0.06, 
             0,    1,  0,    
        ];

        this.normals = [
            0, 0, 1,  0, 0, 1,  0, 0, 1,
            1, 0, 0,  1, 0, 0,  1, 0, 0,
        ];

        this.texCoords = [
            0, 0,  1, 0,  0.5, 1,
            0, 0,  1, 0,  0.5, 1,
        ];

        this.indices = [
            0, 1, 2,  1, 0, 2,
            3, 4, 5,  4, 3, 5,
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
