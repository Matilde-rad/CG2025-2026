export class RunState {
    constructor() {
        this.phase = 'playing';
        this.timer = 0;
        this.hp = 100;
        this.balesDelivered = 0;
        this.activeRockHits = new Set();
        this.arrowTargetBaleId = null;
        this.inDeliveryZone = false;
    }
}
