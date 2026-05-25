export class Barn {
    constructor({ position, headingRad = 0, radius, deliveryZoneRadius }) {
        this.position = position;
        this.headingRad = headingRad;
        this.radius = radius;
        this.deliveryZoneRadius = deliveryZoneRadius;
    }
}
