import { CGFobject, CGFappearance } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';

const PETAL_COLORS = [
    [1.0, 0.8, 0.9],  // pink
    [1.0, 0.4, 0.4],  // red
    [0.9, 0.7, 1.0],  // purple
    [1.0, 0.9, 0.4],  // yellow
    [1.0, 0.6, 0.2],  // orange
    [0.9, 0.9, 1.0],  // white/light blue
    [0.4, 0.6, 1.0],  // blue
];

export class FlowerView {
    constructor(scene, numPetals = 6) {
        this.scene = scene;
        this.numPetals = numPetals;
        this.stem = new MyCylinder(scene, 0.05, 6);
        this.petal = new MyPetal(scene);
        this.center = new MySphere(scene, 8, 8);

        this.stemMaterial = new CGFappearance(scene);
        this.stemMaterial.setAmbient(0.2, 0.5, 0.2, 1.0);
        this.stemMaterial.setDiffuse(0.3, 0.6, 0.3, 1.0);
        this.stemMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.stemMaterial.setShininess(10);

        this.petalMaterials = PETAL_COLORS.map(c => {
            const m = new CGFappearance(scene);
            m.setAmbient(c[0] * 0.9, c[1] * 0.9, c[2] * 0.9, 1.0);
            m.setDiffuse(c[0], c[1], c[2], 1.0);
            m.setSpecular(0.3, 0.3, 0.3, 1.0);
            m.setShininess(20);
            return m;
        });

        this.centerMaterial = new CGFappearance(scene);
        this.centerMaterial.setAmbient(0.9, 0.8, 0.2, 1.0);
        this.centerMaterial.setDiffuse(1.0, 0.9, 0.3, 1.0);
        this.centerMaterial.setSpecular(0.5, 0.5, 0.3, 1.0);
        this.centerMaterial.setShininess(30);
    }

    render(flower, scene) {
        scene.pushMatrix();
        this.stemMaterial.apply();
        scene.scale(1, flower.stemHeight, 1);
        this.stem.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, flower.stemHeight, 0);

        const petalMat = this.petalMaterials[flower.colorIndex % this.petalMaterials.length];
        for (let i = 0; i < this.numPetals; i++) {
            const angle = (2 * Math.PI * i) / this.numPetals;
            scene.pushMatrix();
            scene.rotate(angle, 0, 1, 0);
            scene.translate(0, -0.08, 0.08);
            scene.rotate(Math.PI / 3, 1, 0, 0);
            petalMat.apply();
            this.petal.display();
            scene.popMatrix();
        }

        this.centerMaterial.apply();
        scene.scale(0.08, 0.08, 0.08);
        this.center.display();
        scene.popMatrix();
    }
}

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

class MyPetal extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            0, 0, 0,
            0.2, 0.1, 0,
            0, 0.5, 0,
            -0.2, 0.1, 0,
            0, 0, 0,
            0.2, 0.1, 0,
            0, 0.5, 0,
            -0.2, 0.1, 0,
        ];
        this.indices = [
            0, 1, 2, 0, 2, 3,
            4, 6, 5, 4, 7, 6,
        ];
        this.normals = [
            0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1,
            0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1,
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
