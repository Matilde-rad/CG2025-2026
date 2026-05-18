import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './primitives/MySphere.js';

/**
 * MyFlower
 * @constructor
 * @param scene - Reference to MyScene object
 * @param numPetals - Number of petals (default 6)
 */
export class MyFlower extends CGFobject {
    constructor(scene, numPetals = 6) {
        super(scene);
        this.numPetals = numPetals;
        this.stem = new MyCylinder(scene, 0.05, 6);
        this.petal = new MyPetal(scene);
        this.center = new MySphere(scene, 8, 8);

        // Random color selection for petals
        const possibleColors = [
            [1.0, 0.8, 0.9],  // Pink
            [1.0, 0.4, 0.4],  // Red
            [0.9, 0.7, 1.0],  // Purple
            [1.0, 0.9, 0.4],  // Yellow
            [1.0, 0.6, 0.2],  // Orange
            [0.9, 0.9, 1.0],  // White/Light blue
            [0.4, 0.6, 1.0]   // Blue
        ];
        const randomColor = possibleColors[Math.floor(Math.random() * possibleColors.length)];

        // Random height (between 1.5 and 3.0)
        this.stemHeight = 1.5 + Math.random() * 1.5;

        // Stem appearance (green/brown)
        this.stemAppearance = new CGFappearance(scene);
        this.stemAppearance.setAmbient(0.2, 0.5, 0.2, 1.0);
        this.stemAppearance.setDiffuse(0.3, 0.6, 0.3, 1.0);
        this.stemAppearance.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.stemAppearance.setShininess(10);

        // Petal appearance (random color)
        this.petalAppearance = new CGFappearance(scene);
        this.petalAppearance.setAmbient(randomColor[0] * 0.9, randomColor[1] * 0.9, randomColor[2] * 0.9, 1.0);
        this.petalAppearance.setDiffuse(randomColor[0], randomColor[1], randomColor[2], 1.0);
        this.petalAppearance.setSpecular(0.3, 0.3, 0.3, 1.0);
        this.petalAppearance.setShininess(20);

        // Center appearance (yellow)
        this.centerAppearance = new CGFappearance(scene);
        this.centerAppearance.setAmbient(0.9, 0.8, 0.2, 1.0);
        this.centerAppearance.setDiffuse(1.0, 0.9, 0.3, 1.0);
        this.centerAppearance.setSpecular(0.5, 0.5, 0.3, 1.0);
        this.centerAppearance.setShininess(30);
    }

    display() {
        // Draw stem
        this.scene.pushMatrix();
        this.stemAppearance.apply();
        this.scene.scale(1, this.stemHeight, 1);
        this.stem.display();
        this.scene.popMatrix();

        // Draw petals in a circle
        this.scene.pushMatrix();
        this.scene.translate(0, this.stemHeight, 0);

        for (let i = 0; i < this.numPetals; i++) {
            const angle = (2 * Math.PI * i) / this.numPetals;

            this.scene.pushMatrix();
            this.scene.rotate(angle, 0, 1, 0);
            this.scene.translate(0, -0.08, 0.08);
            this.scene.rotate(Math.PI / 3, 1, 0, 0);
            this.petalAppearance.apply();
            this.petal.display();
            this.scene.popMatrix();
        }

        // Draw center
        this.centerAppearance.apply();
        this.scene.scale(0.08, 0.08, 0.08);
        this.center.display();

        this.scene.popMatrix();
    }
}

/**
 * MyCylinder - Simple cylinder for the stem
 */
class MyCylinder extends CGFobject {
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

/**
 * MyPetal - Simple petal shape
 */
class MyPetal extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        // Front face vertices
        this.vertices = [
            0, 0, 0,
            0.2, 0.1, 0,
            0, 0.5, 0,
            -0.2, 0.1, 0,
            // Back face vertices (same positions)
            0, 0, 0,
            0.2, 0.1, 0,
            0, 0.5, 0,
            -0.2, 0.1, 0
        ];

        // Front face indices + back face indices
        this.indices = [
            0, 1, 2, 0, 2, 3,  // Front face
            4, 6, 5, 4, 7, 6   // Back face
        ];

        this.normals = [
            // Front face normals
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            // Back face normals
            0, 0, -1,
            0, 0, -1,
            0, 0, -1,
            0, 0, -1
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
