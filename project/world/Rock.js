export class Rock {
    constructor({ position, radius = 1, variant = 0, rotation = 0 }) {
        this.position = position;
        this.radius = radius;
        this.variant = variant;
        this.rotation = rotation;
    }
}
