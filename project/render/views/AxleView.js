import { CGFappearance } from '../../../lib/CGF.js';
import { MyCylinder } from '../primitives/MyCylinder.js';
import { WheelView } from './WheelView.js';

export class AxleView {
    constructor(scene, config, wheelConfig) {
        this.length = config.length ?? 2.5;
        this.radius = config.radius ?? 0.08;
        const slices = config.slices ?? 16;

        const density = wheelConfig.textureDensity ?? 1;
        const uRepeat = Math.max(1, Math.round(density * 2 * Math.PI * this.radius));
        const vRepeat = Math.max(1, density * this.length);
        this.rod = new MyCylinder(scene, this.radius, slices, false, uRepeat, vRepeat);

        this.wheel = new WheelView(scene, wheelConfig);
        this.outerRadius = this.wheel.outerRadius;

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.4, 0.4, 0.4, 1);
        this.material.setDiffuse(0.9, 0.9, 0.9, 1);
        this.material.setSpecular(0.5, 0.5, 0.5, 1);
        this.material.setShininess(40);
        if (config.metalTexture) {
            this.material.loadTexture(config.metalTexture);
            this.material.setTextureWrap('REPEAT', 'REPEAT');
        }
    }

    render(entity, scene) {
        const half = this.length / 2;
        // Rolling without slipping: arc length = radius × angle, so the wheel's
        // spin angle is just the distance travelled divided by its radius.
        const spinAngle = entity ? entity.distanceTravelled / this.outerRadius : 0;

        this.material.apply();
        scene.pushMatrix();
        scene.translate(0, -half, 0);
        scene.scale(1, this.length, 1);
        this.rod.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, -half, 0);
        scene.rotate(spinAngle, 0, 1, 0);
        this.wheel.render(entity, scene);
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, half, 0);
        scene.rotate(spinAngle, 0, 1, 0);
        this.wheel.render(entity, scene);
        scene.popMatrix();
    }
}
