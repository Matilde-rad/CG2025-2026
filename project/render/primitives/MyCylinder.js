import { CGFobject } from '../../../lib/CGF.js';

export class MyCylinder extends CGFobject {
    constructor(scene, radius, slices, inverted = false, uRepeat = 1, vRepeat = 1) {
        super(scene);
        this.radius = radius;
        this.slices = slices;
        this.inv = inverted ? -1 : 1;
        this.uRepeat = uRepeat;
        this.vRepeat = vRepeat;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];

        const alphaAng = 2 * Math.PI / this.slices;
        const n = this.inv;

        for (let i = 0; i <= this.slices; i++) {
            const ang = i * alphaAng;
            const x = this.radius * Math.cos(ang);
            const z = -this.radius * Math.sin(ang);

            this.vertices.push(x, 0, z);
            this.vertices.push(x, 1, z);
            this.normals.push(n * Math.cos(ang), 0, n * -Math.sin(ang));
            this.normals.push(n * Math.cos(ang), 0, n * -Math.sin(ang));
            const u = (i / this.slices) * this.uRepeat;
            this.texCoords.push(u, 0);
            this.texCoords.push(u, this.vRepeat);

            if (i < this.slices) {
                if (n === 1) {
                    this.indices.push(2*i, 2*i+2, 2*i+1);
                    this.indices.push(2*i+1, 2*i+2, 2*i+3);
                } else {
                    this.indices.push(2*i, 2*i+1, 2*i+2);
                    this.indices.push(2*i+1, 2*i+3, 2*i+2);
                }
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
