import { WheelHub } from '../parts/wagon/WheelHub.js';
import { WheelRim } from '../parts/wagon/WheelRim.js';
import { WheelTire } from '../parts/wagon/WheelTire.js';
import { WheelSpokes } from '../parts/wagon/WheelSpokes.js';

export class WheelView {
    constructor(scene, config) {
        this.outerRadius = config.outerRadius ?? 1.0;

        this.rim    = new WheelRim(scene, config);
        this.tire   = new WheelTire(scene, config);
        this.spokes = new WheelSpokes(scene, config);
        this.hub    = new WheelHub(scene, config);
    }

    render(wheel, scene) {
        this.rim.render(scene);
        this.tire.render(scene);
        this.spokes.render(scene);
        this.hub.render(scene);
    }
}
