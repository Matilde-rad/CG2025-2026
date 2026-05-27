export class Wagon {
    constructor({ position = { x: 0, y: 0, z: 0 }, headingRad = 0 } = {}) {
        this.position = position;
        this.headingRad = headingRad;
        this.speed = 0;
        this.throttle = 0;
        this.steerInput = 0;
        this.steeringAngle = 0;
        this.distanceTravelled = 0;
        this.carriedBales = [];
    }
}
