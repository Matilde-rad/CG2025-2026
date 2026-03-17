import { CGFobject } from '../lib/CGF.js';

/**
 * MyPrism
 * @constructor
 * @param scene - Reference to MyScene object
 * @param slices - number of sides
 * @param stacks - number of floors
 */
export class MyPrism extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);

        this.slices = slices;
        this.stacks = stacks;

        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const ang = 2 * Math.PI / this.slices;
        const stackHeight = 1 / this.stacks;

        for (let i = 0; i < this.slices; i++) {
            const angle1 = i * ang;
            const angle2 = (i + 1) * ang;

            const x1 = Math.cos(angle1);
            const y1 = Math.sin(angle1);

            const x2 = Math.cos(angle2);
            const y2 = Math.sin(angle2);

            const normalAngle = angle1 + ang / 2;
            const nx = Math.cos(normalAngle);
            const ny = Math.sin(normalAngle);
            const nz = 0;

            for (let j = 0; j < this.stacks; j++) {
                const z1 = j * stackHeight;
                const z2 = (j + 1) * stackHeight;

                const baseIndex = this.vertices.length / 3;

                this.vertices.push(
                    x1, y1, z1,
                    x2, y2, z1,
                    x1, y1, z2,
                    x2, y2, z2
                );

                this.normals.push(
                    nx, ny, nz,
                    nx, ny, nz,
                    nx, ny, nz,
                    nx, ny, nz
                );

                this.texCoords.push(
                    0, j / this.stacks,
                    1, j / this.stacks,
                    0, (j + 1) / this.stacks,
                    1, (j + 1) / this.stacks
                );

                this.indices.push(
                    baseIndex, baseIndex + 1, baseIndex + 2,
                    baseIndex + 1, baseIndex + 3, baseIndex + 2
                );
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}