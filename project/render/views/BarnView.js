import { CGFappearance } from '../../../lib/CGF.js';
import { MyCube } from '../primitives/MyCube.js';

export class BarnView {
    constructor(scene, config) {
        this.width = config?.width ?? 8;
        this.height = config?.height ?? 5;
        this.depth = config?.depth ?? 12;
        this.body = new MyCube(scene);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.35, 0.10, 0.08, 1);
        this.material.setDiffuse(0.65, 0.18, 0.15, 1);
        this.material.setSpecular(0.2, 0.1, 0.1, 1);
        this.material.setShininess(10);
    }

    render(barn, scene) {
        this.material.apply();
        scene.scale(this.width, this.height, this.depth);
        this.body.display();
    }
}
