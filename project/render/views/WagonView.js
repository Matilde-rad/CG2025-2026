import { CGFappearance } from '../../../lib/CGF.js';
import { MyCylinder } from '../primitives/MyCylinder.js';
import { AxleView } from './AxleView.js';
import { WagonBed } from '../parts/wagon/WagonBed.js';
import { WagonTongue } from '../parts/wagon/WagonTongue.js';
import { WagonSeat } from '../parts/wagon/WagonSeat.js';
import { WagonBow } from '../parts/wagon/WagonBow.js';
import { WagonCanopy } from '../parts/wagon/WagonCanopy.js';
import { WagonHorse } from '../parts/wagon/WagonHorse.js';
import { WagonPerson } from '../parts/wagon/WagonPerson.js';

export class WagonView {
    constructor(scene, config, axleConfig, wheelConfig, inventoryConfig) {
        const chassisCfg   = config.chassis ?? {};
        this.chassisLength = chassisCfg.length ?? 3.0;
        this.chassisRadius = chassisCfg.radius ?? 0.1;
        const chassisSlices = chassisCfg.slices ?? 16;

        // Inventory/carried bale positioning
        this.carriedBaleBackOffset = inventoryConfig?.carriedBaleBackOffset ?? 2;
        this.carriedBaleStackOffset = inventoryConfig?.carriedBaleStackOffset ?? -2.5;

        const density = wheelConfig?.textureDensity ?? 1;
        const uRepeat = Math.max(1, Math.round(density * 2 * Math.PI * this.chassisRadius));
        const vRepeat = Math.max(1, density * this.chassisLength);
        this.chassis = new MyCylinder(scene, this.chassisRadius, chassisSlices, false, uRepeat, vRepeat);

        const wheelCfg = wheelConfig ?? {};
        const frontWheelCfg = { ...wheelCfg, ...(wheelCfg.front ?? {}) };
        const rearWheelCfg  = { ...wheelCfg, ...(wheelCfg.rear  ?? {}) };
        this.frontAxle = new AxleView(scene, axleConfig, frontWheelCfg);
        this.rearAxle  = new AxleView(scene, axleConfig, rearWheelCfg);
        this.axleLength  = this.frontAxle.length;
        // Body lift matches the larger wheel. The smaller axle is then dropped
        // by the radius difference (in +Z, which is down in wagon-local) so
        // both wheel bottoms still meet the ground. Chassis stays level.
        this.outerRadius     = Math.max(this.frontAxle.outerRadius, this.rearAxle.outerRadius);
        this.frontAxleDrop   = this.outerRadius - this.frontAxle.outerRadius;
        this.rearAxleDrop    = this.outerRadius - this.rearAxle.outerRadius;

        this.bed    = new WagonBed(scene, config.bed ?? {});
        this.tongue = new WagonTongue(scene, config.tongue ?? {});
        this.seat   = new WagonSeat(scene, config.seat ?? {});
        this.bow    = new WagonBow(scene, config.bow ?? {});
        this.bowCount  = config.bow?.count  ?? 5;
        this.bowMargin = config.bow?.margin ?? 1.5;

        // Canopy length spans from the front bow to the back bow.
        const canopyCfg = config.canopy ?? {};
        const canopyLength = this.bed.length - 2 * this.bowMargin;
        this.canopy = new WagonCanopy(scene, { ...canopyCfg, length: canopyLength }, this.bow);

        const horseCfg = config.horse ?? {};
        this.horse = new WagonHorse(scene, horseCfg);
        this.horseCount          = horseCfg.count          ?? 2;
        this.horseForwardSpacing = horseCfg.forwardSpacing ?? 5.0;
        this.horseLateralSpacing = horseCfg.lateralSpacing ?? 2.5;

        const personCfg = config.person ?? {};
        this.person = new WagonPerson(scene, personCfg);

        this.chassisMaterial = new CGFappearance(scene);
        this.chassisMaterial.setAmbient(0.4, 0.4, 0.4, 1);
        this.chassisMaterial.setDiffuse(0.9, 0.9, 0.9, 1);
        this.chassisMaterial.setSpecular(0.5, 0.5, 0.5, 1);
        this.chassisMaterial.setShininess(40);
        if (chassisCfg.texture) {
            this.chassisMaterial.loadTexture(chassisCfg.texture);
            this.chassisMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }
    }

    _terrainPose(wagon, terrain) {
        const W = this.chassisLength, L = this.axleLength, R = this.outerRadius;
        const cosH = Math.cos(wagon.headingRad), sinH = Math.sin(wagon.headingRad);
        const px = wagon.position.x, pz = wagon.position.z;
        const halfW = W / 2, halfL = L / 2;

        const heights = [
            [+halfL * cosH - halfW * sinH, -halfL * sinH - halfW * cosH],
            [-halfL * cosH - halfW * sinH, +halfL * sinH - halfW * cosH],
            [+halfL * cosH + halfW * sinH, -halfL * sinH + halfW * cosH],
            [-halfL * cosH + halfW * sinH, +halfL * sinH + halfW * cosH],
        ].map(([dx, dz]) => terrain.heightAt(px + dx, pz + dz));
        const [hA1, hA2, hB1, hB2] = heights;

        return {
            yC:    (hA1 + hA2 + hB1 + hB2) / 4 + R,
            pitch: Math.atan2(hA1 + hA2 - hB1 - hB2, 2 * W),
            roll:  Math.atan2(hA2 + hB2 - hA1 - hB1, 2 * L),
        };
    }

    render(wagon, terrain, scene, baleView = null, balesById = null) {
        const pose = this._terrainPose(wagon, terrain);

        scene.pushMatrix();
        scene.translate(wagon.position.x, pose.yC, wagon.position.z);
        scene.rotate(wagon.headingRad, 0, 1, 0);
        scene.rotate(Math.PI / 2, 0, 1, 0);
        scene.rotate(Math.PI / 2, 1, 0, 0);
        scene.rotate(pose.pitch, 0, 1, 0);
        scene.rotate(pose.roll, 1, 0, 0);
        this._renderLocal(wagon, scene);
        if (baleView && balesById) {
            this._renderCarriedBales(wagon, scene, baleView, balesById);
        }
        scene.popMatrix();
    }

    _renderLocal(wagon, scene) {
        const half = this.chassisLength / 2;

        this.chassisMaterial.apply();
        scene.pushMatrix();
        scene.translate(-half, 0, 0);
        scene.rotate(-Math.PI / 2, 0, 0, 1);
        scene.scale(1, this.chassisLength, 1);
        this.chassis.display();
        scene.popMatrix();

        // Rear axle: locked to the body, no steering.
        scene.pushMatrix();
        scene.translate(half, 0, this.rearAxleDrop);
        this.rearAxle.render(wagon, scene);
        scene.popMatrix();

        this.bed.render(scene);

        // Front axle, tongue, and horses all pivot together around the front
        // axle position when steering. Wagon-local +Z is down, so rotating
        // around Z spins the assembly around the vertical axis. The tongue
        // and horses stay at chassis level; only the axle itself drops to
        // match the smaller wheel.
        scene.pushMatrix();
        scene.translate(-half, 0, 0);
        scene.rotate(-wagon.steeringAngle, 0, 0, 1);
        scene.pushMatrix();
        scene.translate(0, 0, this.frontAxleDrop);
        this.frontAxle.render(wagon, scene);
        scene.popMatrix();
        this.tongue.render(scene);
        this._renderHorses(scene);
        scene.popMatrix();

        const bedTopZ = -(this.bed.zOffset + this.bed.height);

        const seatX = -this.bed.length / 2 + this.seat.length / 2;
        scene.pushMatrix();
        scene.translate(seatX, 0, bedTopZ);
        this.seat.render(scene);
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(seatX + this.person.xPosition, this.person.yPosition, bedTopZ + this.person.zOffset);
        this.person.render(scene);
        scene.popMatrix();

        // Canopy first: the canopy surface coincides with the bow curve, so the bows
        // need to be drawn AFTER the canopy to win Z-fighting under gl.LEQUAL — otherwise
        // they vanish at viewing angles where their tube is edge-on to the camera.
        scene.pushMatrix();
        scene.translate(0, 0, bedTopZ);
        this.canopy.render(scene);
        scene.popMatrix();

        const span = this.bed.length - 2 * this.bowMargin;
        const step = this.bowCount > 1 ? span / (this.bowCount - 1) : 0;
        const startX = -span / 2;
        for (let i = 0; i < this.bowCount; i++) {
            scene.pushMatrix();
            scene.translate(startX + i * step, 0, bedTopZ);
            this.bow.render(scene);
            scene.popMatrix();
        }

    }

    
    _renderCarriedBales(wagon, scene, baleView, balesById) {
        const n = wagon.carriedBales.length;
        if (n === 0) return;

        const bedTopZ = -(this.bed.zOffset + this.bed.height);
        const baleWidth = baleView.width;
        const baleDepth = baleView.depth;
        const baleHeight = baleView.height;
        const backX = this.bed.length / 2 - baleDepth / 2 - this.carriedBaleBackOffset;
        const offset = this.carriedBaleStackOffset;

        baleView.startRender(scene);
        for (let i = 0; i < n; i++) {
            const bale = balesById.get(wagon.carriedBales[i]);
            if (!bale) continue;
            const y = i === 0 ? 0 : offset;
            scene.pushMatrix();
            scene.translate(backX, y, bedTopZ - baleHeight / 2);
            baleView.render(bale, scene);
            scene.popMatrix();
        }
        baleView.stopRender(scene);
    }

    // Called from inside the front-axle pivot, so the origin here is the
    // pivot itself (already translated to -half, already rotated by steering).
    // Horses sit forwardSpacing in front of the pivot, on the ground.
    _renderHorses(scene) {
        const horseGroundZ = this.outerRadius;
        for (let i = 0; i < this.horseCount; i++) {
            const yIdx = this.horseCount === 1 ? 0 : i - (this.horseCount - 1) / 2;
            const horseY = yIdx * this.horseLateralSpacing;
            scene.pushMatrix();
            scene.translate(-this.horseForwardSpacing, horseY, horseGroundZ);
            this.horse.render(scene);
            scene.popMatrix();
        }
    }
}
