export class Flower {
    constructor({ position, colorIndex = 0, stemHeight = 2, inclineAngle = 0, inclineAmount = 0, scale = 1 }) {
        this.position = position;
        this.colorIndex = colorIndex;
        this.stemHeight = stemHeight;
        this.inclineAngle = inclineAngle;     // Direction to tilt (radians, Y-axis rotation)
        this.inclineAmount = inclineAmount;   // How much to tilt (radians)
        this.scale = scale;                   // Overall size of the flower
        this.tiltAxisX = -Math.sin(inclineAngle);
        this.tiltAxisZ =  Math.cos(inclineAngle);
    }
}
