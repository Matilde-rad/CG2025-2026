import { CGFappearance } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';

const CONFIG = {
    bodySlices: 16,
    bodyStacks: 16,
};

export class WagonView {
    constructor(scene) {
        this.scene = scene;
        this.body = new MySphere(scene, CONFIG.bodySlices, CONFIG.bodyStacks);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.3, 0.5, 0.9, 1);
        this.material.setDiffuse(0.4, 0.6, 1.0, 1);
        this.material.setSpecular(0.8, 0.8, 0.9, 1);
        this.material.setShininess(50);

        this.position = { x: 0, y: 0, z: 0 };
        this.headingRad = 0;
    }

    applyPose(scene) {
        scene.translate(this.position.x, this.position.y, this.position.z);
        scene.rotate(this.headingRad, 0, 1, 0);
    }

    display(scene) {
        this.material.apply();
        this.body.display();
    }
}
