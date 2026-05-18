import { CGFappearance } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';

export class WagonView {
    constructor(scene, config) {
        this.body = new MySphere(scene, config.bodySlices, config.bodyStacks);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.3, 0.5, 0.9, 1);
        this.material.setDiffuse(0.4, 0.6, 1.0, 1);
        this.material.setSpecular(0.8, 0.8, 0.9, 1);
        this.material.setShininess(50);
    }

    render(wagon, scene) {
        this.material.apply();
        this.body.display();
    }
}
