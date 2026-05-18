const CONFIG = {
    maxSpeed: 8,
    accelRate: 5,
    brakeRate: 8,
    decayRate: 4,
    steerRate: 1.5,
};

export class WagonKinematics {
    constructor() {
        this.position = { x: 0, y: 0, z: 0 };
        this.headingRad = 0;
        this.speed = 0;
    }

    accelerate(dt) {
        this.speed = Math.min(this.speed + CONFIG.accelRate * dt, CONFIG.maxSpeed);
    }

    brake(dt) {
        this.speed = Math.max(this.speed - CONFIG.brakeRate * dt, 0);
    }

    decay(dt) {
        this.speed = Math.max(this.speed - CONFIG.decayRate * dt, 0);
    }

    steer(dt, direction) {
        this.headingRad += direction * CONFIG.steerRate * dt;
    }

    integrate(dt) {
        this.position.x += this.speed * Math.sin(this.headingRad) * dt;
        this.position.z += this.speed * Math.cos(this.headingRad) * dt;
    }
}
