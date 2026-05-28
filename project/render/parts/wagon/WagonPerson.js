import { CGFappearance } from '../../../../lib/CGF.js';
import { CGFobjModel } from '../../../../lib/extra/CGFobjModel.js';

export class WagonPerson {
    constructor(scene, config = {}) {
        this.modelUrl = config.model ?? 'textures/Person/1216.obj';
        this.scaleFactor = config.scale ?? 0.5;
        this.yawRad = config.yawRad ?? 0;
        this.xPosition = config.xPosition ?? 0;
        this.yPosition = config.yPosition ?? 0;
        this.zOffset = config.zOffset ?? 0;

        this.model = new CGFobjModel(scene, this.modelUrl);

        const mat = config.material ?? {};
        this.material = new CGFappearance(scene);
        this.material.setAmbient(...(mat.ambient   ?? [0.3, 0.25, 0.2, 1]));
        this.material.setDiffuse(...(mat.diffuse   ?? [0.7, 0.6, 0.5, 1]));
        this.material.setSpecular(...(mat.specular ?? [0.2, 0.2, 0.2, 1]));
        this.material.setShininess(mat.shininess   ?? 30);
    }

    render(scene) {
        this.material.apply();
        scene.pushMatrix();
        scene.rotate(this.yawRad, 0, 0, 1);
        scene.rotate(-Math.PI / 2, 1, 0, 0);
        scene.rotate(-Math.PI / 2, 0, 1, 0);
        scene.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);
        this.model.display();
        scene.popMatrix();
    }
}
