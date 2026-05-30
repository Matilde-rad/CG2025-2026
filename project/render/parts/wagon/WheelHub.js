import { CGFappearance } from '../../../../lib/CGF.js';
import { MySphere } from '../../primitives/MySphere.js';

export class WheelHub {
    constructor(scene, config) {
        this.radius = config.hubRadius ?? 0.18;
        this.mesh = new MySphere(scene, config.hubSlices ?? 12, config.hubStacks ?? 8);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.4, 0.4, 0.4, 1);
        this.material.setDiffuse(0.9, 0.9, 0.9, 1);
        this.material.setSpecular(0.4, 0.4, 0.4, 1);
        this.material.setShininess(30);
        if (config.metalTexture) {
            this.material.loadTexture(config.metalTexture);
            this.material.setTextureWrap('REPEAT', 'REPEAT');
        }
    }

    render(scene) {
        this.material.apply();
        scene.pushMatrix();
        scene.scale(this.radius, this.radius, this.radius);
        this.mesh.display();
        scene.popMatrix();
    }
}
