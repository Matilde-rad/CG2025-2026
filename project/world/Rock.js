export class Rock {
    constructor({ position, scale, rotation, textureIndex = 0 }) {
        this.position = position;
        this.scale = scale;
        this.rotation = rotation;
        this.textureIndex = textureIndex;
    }
}
