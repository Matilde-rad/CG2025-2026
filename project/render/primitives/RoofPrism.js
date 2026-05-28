import { CGFobject } from '../../../lib/CGF.js';

// Gambrel/Barn roof prism with pentagonal cross-section
export class MyBarnRoofPrism extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        // Define the gambrel roof profile (5 points for the cross-section)
        // Bottom left, lower-left transition, top center, lower-right transition, bottom right
        const width = 1.0;
        const lowerHeight = 0.4;  // height of steep lower section
        const upperHeight = 0.3;  // additional height of shallow upper section
        const transitionX = 0.3;  // X position where slope changes

        // Cross-section vertices
        const profile = [
            -width/2, 0,                        // bottom left (0)
            -transitionX, lowerHeight,          // lower left transition (1)
            0, lowerHeight + upperHeight,       // top center (2)
            transitionX, lowerHeight,           // lower right transition (3)
            width/2, 0,                         // bottom right (4)
        ];

        // Calculate normals for each sloped face
        // For a prism extending in Z, normals must be perpendicular to the profile edge
        const calcNormal = (x1, y1, x2, y2) => {
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.sqrt(dx*dx + dy*dy);
            return [dy/len, -dx/len, 0];  // perpendicular to edge, pointing outward
        };

        const normal1 = calcNormal(profile[0], profile[1], profile[2], profile[3]);  // left lower
        const normal2 = calcNormal(profile[2], profile[3], profile[4], profile[5]);  // left upper
        const normal3 = calcNormal(profile[4], profile[5], profile[6], profile[7]);  // right upper
        const normal4 = calcNormal(profile[6], profile[7], profile[8], profile[9]);  // right lower

        this.vertices = [];
        this.normals = [];
        this.texCoords = [];
        this.indices = [];

        // Front face (z=0)
        for (let i = 0; i < 5; i++) {
            this.vertices.push(profile[i*2], profile[i*2+1], 0);
            this.normals.push(0, 0, -1);
            this.texCoords.push(profile[i*2] + 0.5, profile[i*2+1]);
        }

        // Back face (z=1)
        for (let i = 0; i < 5; i++) {
            this.vertices.push(profile[i*2], profile[i*2+1], 1);
            this.normals.push(0, 0, 1);
            this.texCoords.push(profile[i*2] + 0.5, profile[i*2+1]);
        }

        // Side faces vertices - ensuring correct winding order (counter-clockwise from outside)
        const sideStart = 10;

        // Bottom face (vertices 10-13) - counter-clockwise from below
        this.vertices.push(profile[0], profile[1], 0,  profile[8], profile[9], 0,
                          profile[8], profile[9], 1,  profile[0], profile[1], 1);
        for (let i = 0; i < 4; i++) {
            this.normals.push(0, -1, 0);
            this.texCoords.push(i < 2 ? i : 1-(i-2), i < 2 ? 0 : 1);
        }

        // Left lower slope (vertices 14-17) - looking from left side
        this.vertices.push(profile[0], profile[1], 0,  profile[0], profile[1], 1,
                          profile[2], profile[3], 1,  profile[2], profile[3], 0);
        for (let i = 0; i < 4; i++) {
            this.normals.push(...normal1);
            this.texCoords.push(i < 2 ? 0 : 1, i % 2);
        }

        // Left upper slope (vertices 18-21) - looking from left side
        this.vertices.push(profile[2], profile[3], 0,  profile[2], profile[3], 1,
                          profile[4], profile[5], 1,  profile[4], profile[5], 0);
        for (let i = 0; i < 4; i++) {
            this.normals.push(...normal2);
            this.texCoords.push(i < 2 ? 0 : 1, i % 2);
        }

        // Right upper slope (vertices 22-25) - looking from right side
        this.vertices.push(profile[4], profile[5], 0,  profile[4], profile[5], 1,
                          profile[6], profile[7], 1,  profile[6], profile[7], 0);
        for (let i = 0; i < 4; i++) {
            this.normals.push(...normal3);
            this.texCoords.push(i < 2 ? 0 : 1, i % 2);
        }

        // Right lower slope (vertices 26-29) - looking from right side
        this.vertices.push(profile[6], profile[7], 0,  profile[6], profile[7], 1,
                          profile[8], profile[9], 1,  profile[8], profile[9], 0);
        for (let i = 0; i < 4; i++) {
            this.normals.push(...normal4);
            this.texCoords.push(i < 2 ? 0 : 1, i % 2);
        }

        // Front face indices (pentagonal face - triangulate from vertex 0)
        this.indices.push(0, 1, 2,  0, 2, 3,  0, 3, 4);

        // Back face indices (pentagonal face - reverse winding for outward normal)
        this.indices.push(5, 7, 6,  5, 8, 7,  5, 9, 8);

        // Side faces indices
        for (let i = 0; i < 5; i++) {
            const base = 10 + i * 4;
            this.indices.push(base, base+1, base+2,  base, base+2, base+3);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
