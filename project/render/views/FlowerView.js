import { CGFappearance } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';
import { MyCylinder } from '../primitives/MyCylinder.js';
import { MyPetal } from '../primitives/MyPetal.js';

const PETAL_COLORS = [
    [1.0, 0.8, 0.9],
    [1.0, 0.4, 0.4],
    [0.9, 0.7, 1.0],
    [1.0, 0.9, 0.4],
    [1.0, 0.6, 0.2],
    [0.9, 0.9, 1.0],
    [0.4, 0.6, 1.0],
];

export class FlowerView {
    constructor(scene, config) {
        this.numPetals = config.numPetals;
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
        // Apply inclination spreading outward from patch center
        scene.pushMatrix();
        // Calculate tilt axis perpendicular to radial direction
        const tiltAxisX = -Math.sin(flower.inclineAngle);
        const tiltAxisZ = Math.cos(flower.inclineAngle);
        scene.rotate(-flower.inclineAmount, tiltAxisX, 0, tiltAxisZ);  // Tilt outward (negative to flip direction)

        // Render stem
        scene.pushMatrix();
        this.stemMaterial.apply();
        scene.scale(1, flower.stemHeight, 1);
        this.stem.display();
        scene.popMatrix();

        // Render petals and center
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

        scene.popMatrix(); // Close inclination transformation
    }
}
