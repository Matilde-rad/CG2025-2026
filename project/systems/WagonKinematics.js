import { clamp } from '../world/vec.js';

export class WagonKinematics {
    constructor(config) {
        this.cfg = config.wagon;
    }

    tick(world, dt, input, events) {
        const w = world.wagon;
        const cfg = this.cfg;

        w.speed += w.throttle * cfg.acceleration * dt;
        w.speed *= Math.pow(cfg.drag, dt);
        w.speed  = clamp(w.speed, -cfg.maxReverse, cfg.maxForward);

        w.headingRad += w.steerInput * cfg.steerRate * dt;

        const dx = Math.sin(w.headingRad) * w.speed * dt;
        const dz = Math.cos(w.headingRad) * w.speed * dt;
        w.position.x += dx;
        w.position.z += dz;
        w.position.y = world.terrain.heightAt(w.position.x, w.position.z) + cfg.bodyHeightOffset;

        w.distanceTravelled += Math.abs(w.speed) * dt;
    }
}
