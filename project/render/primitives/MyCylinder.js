import { CGFobject } from '../../../lib/CGF.js';

export class MyCylinder extends CGFobject {
    constructor(scene, radius, slices) {
        super(scene);
        this.radius = radius;
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];

        const alphaAng = 2 * Math.PI / this.slices;

        for (let i = 0; i <= this.slices; i++) {
            const ang = i * alphaAng;
            const x = this.radius * Math.cos(ang);
            const z = -this.radius * Math.sin(ang);

            this.vertices.push(x, 0, z);
            this.vertices.push(x, 1, z);
            this.normals.push(Math.cos(ang), 0, -Math.sin(ang));
            this.normals.push(Math.cos(ang), 0, -Math.sin(ang));

            if (i < this.slices) {
                this.indices.push(2*i, 2*i+2, 2*i+1);
                this.indices.push(2*i+1, 2*i+2, 2*i+3);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
