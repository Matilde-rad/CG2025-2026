export class Wagon {
    constructor() {
        this.position = { x: 0, y: 0, z: 0 };
        this.headingRad = 0;
        this.speed = 0;
        this.throttle = 0;
        this.steerInput = 0;
        this.distanceTravelled = 0;
        this.carriedBales = [];
    }
}
