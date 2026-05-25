export class HayBale {
    constructor({ id, position, visible = true }) {
        this.id = id;
        this.position = position;
        this.visible = visible;
        this.respawnIn = null;
    }
}
