import { CGFappearance } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';

export class WagonView {
    constructor(scene, config) {
        this.scene = scene;
        this.cfg = config;
        this.body = new MySphere(scene, config.bodySlices, config.bodyStacks);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.3, 0.5, 0.9, 1);
        this.material.setDiffuse(0.4, 0.6, 1.0, 1);
        this.material.setSpecular(0.8, 0.8, 0.9, 1);
        this.material.setShininess(50);
    }

    render(wagon, scene) {
        scene.translate(wagon.position.x, wagon.position.y, wagon.position.z);
        scene.rotate(wagon.headingRad, 0, 1, 0);
        this.material.apply();
        this.body.display();
    }
}
