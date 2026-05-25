import { CGFappearance } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';

export class WheelHub {
    constructor(scene, config) {
        this.radius = config.hubRadius ?? 0.18;
        this.mesh = new MySphere(scene, config.hubSlices ?? 12, config.hubStacks ?? 8);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.2, 0.18, 0.15, 1);
        this.material.setDiffuse(0.4, 0.36, 0.30, 1);
        this.material.setSpecular(0.3, 0.3, 0.3, 1);
        this.material.setShininess(20);
    }

    render(scene) {
        this.material.apply();
        scene.pushMatrix();
        scene.scale(this.radius, this.radius, this.radius);
        this.mesh.display();
        scene.popMatrix();
    }
}
