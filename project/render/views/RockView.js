import { CGFappearance } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';

const VARIANT_TINTS = [
    [0.45, 0.42, 0.40],
    [0.55, 0.50, 0.45],
    [0.35, 0.34, 0.38],
];

export class RockView {
    constructor(scene, config) {
        this.body = new MySphere(scene, 8, 6);
        this.materials = VARIANT_TINTS.map(rgb => {
            const m = new CGFappearance(scene);
            m.setAmbient(rgb[0] * 0.5, rgb[1] * 0.5, rgb[2] * 0.5, 1);
            m.setDiffuse(rgb[0], rgb[1], rgb[2], 1);
            m.setSpecular(0.1, 0.1, 0.1, 1);
            m.setShininess(5);
            return m;
        });
    }

    render(rock, scene) {
        const mat = this.materials[rock.variant % this.materials.length];
        mat.apply();
        scene.scale(rock.radius, rock.radius * 0.7, rock.radius);
        this.body.display();
    }
}
