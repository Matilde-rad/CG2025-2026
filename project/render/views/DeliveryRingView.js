import { CGFappearance } from '../../../lib/CGF.js';
import { MyRing } from '../primitives/MyRing.js';

export class DeliveryRingView {
    constructor(scene, config) {
        this.scene = scene;
        this.cfg   = config;
        this.ring  = null;
        this.idleMaterial   = this._makeMaterial(scene, config.ringIdleColor);
        this.activeMaterial = this._makeMaterial(scene, config.ringActiveColor);
    }

    _makeMaterial(scene, rgb) {
        const m = new CGFappearance(scene);
        m.setAmbient(rgb[0] * 0.3, rgb[1] * 0.3, rgb[2] * 0.3, 1);
        m.setDiffuse(rgb[0] * 0.5, rgb[1] * 0.5, rgb[2] * 0.5, 1);
        m.setSpecular(0.1, 0.1, 0.1, 1);
        m.setEmission(rgb[0] * 0.7, rgb[1] * 0.7, rgb[2] * 0.7, 1);
        m.setShininess(5);
        return m;
    }

    buildMesh(terrain, barnPosition) {
        const outer = this.cfg.deliveryZoneRadius;
        const inner = outer - this.cfg.ringWidth;
        const baseY = terrain.heightAt(barnPosition.x, barnPosition.z);
        const lift  = this.cfg.ringLift ?? 0.05;
        const yAt = (localX, localZ) =>
            terrain.heightAt(barnPosition.x + localX, barnPosition.z + localZ) - baseY + lift;

        this.ring = new MyRing(this.scene, inner, outer, this.cfg.ringSlices, yAt);
    }

    render(active, scene) {
        if (!this.ring) return;
        const mat = active ? this.activeMaterial : this.idleMaterial;
        mat.apply();
        this.ring.display();
    }
}
