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
        // Rolling friction: coast-down when the player isn't pressing W. A
        // multiplicative drag alone only asymptotes toward 0, so add a constant
        // deceleration that actually brings the wagon to rest.
        if (w.throttle <= 0 && w.speed > 0) {
            w.speed = Math.max(0, w.speed - cfg.rollingFriction * dt);
        }
        w.speed  = clamp(w.speed, 0, cfg.maxForward);

        // Bicycle steering: front-wheel angle eases toward the input target at
        // steerRate rad/s (it was weird without it, the front was snapping left and right), and the heading only changes if
        // the wagon is actually moving. Wagon can't spin in place anymore
        // Releasing the key sets the target to 0, so the wheels self center.
        const targetSteering = w.steerInput * cfg.maxSteerAngle;
        const maxStep = cfg.steerRate * dt;
        w.steeringAngle += clamp(targetSteering - w.steeringAngle, -maxStep, maxStep);
        const wheelbase = cfg.chassis.length;
        w.headingRad += (w.speed / wheelbase) * Math.tan(w.steeringAngle) * dt;

        const dx = Math.sin(w.headingRad) * w.speed * dt;
        const dz = Math.cos(w.headingRad) * w.speed * dt;
        w.position.x += dx;
        w.position.z += dz;
        w.position.y = world.terrain.heightAt(w.position.x, w.position.z) + cfg.bodyHeightOffset;

        w.distanceTravelled += Math.abs(w.speed) * dt;
    }
}
