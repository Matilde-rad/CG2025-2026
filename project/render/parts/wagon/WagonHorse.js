import { CGFappearance } from '../../../../lib/CGF.js';
import { CGFobjModel } from '../../../../lib/extra/CGFobjModel.js';

/**
 * A draft horse harnessed to the wagon's tongue.
 *
 * The OBJ ships Y-up; our wagon frame is Z-down with X along the chassis, so
 * render() rotates the model into the right basis, scales it, then drops it
 * so the feet sit at the parent origin. WagonView puts that origin wherever
 * a horse's feet should land.
 *
 * The rotations are tuned by eye, if we swap the obj we will have to retune
 */
export class WagonHorse {
    constructor(scene, config = {}) {
        this.modelUrl   = config.model      ?? 'textures/Horse/Horse.obj';
        this.scaleFactor = config.scale     ?? 1.2;
        this.feetOffset = config.feetOffset ?? 3.31;
        this.yawRad     = config.yawRad     ?? 0; // spin around vertical axis

        this.model = new CGFobjModel(scene, this.modelUrl);

        const mat = config.material ?? {};
        this.material = new CGFappearance(scene);
        this.material.setAmbient(...(mat.ambient   ?? [0.3, 0.2, 0.15, 1]));
        this.material.setDiffuse(...(mat.diffuse   ?? [0.6, 0.35, 0.2, 1]));
        this.material.setSpecular(...(mat.specular ?? [0.1, 0.1, 0.1, 1]));
        this.material.setShininess(mat.shininess   ?? 20);
    }

    render(scene) {
        this.material.apply();
        scene.pushMatrix();
        scene.translate(0, 0, -this.feetOffset * this.scaleFactor);
  
        scene.rotate(this.yawRad, 0, 0, 1);
        scene.rotate(-Math.PI / 2, 1, 0, 0);
        scene.rotate(-Math.PI/2, 0,1,0)
        scene.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);
        this.model.display();
        scene.popMatrix();
    }
}
