export class InputState {
    constructor() {
        this.activeKeys = new Set();
        this.edgeKeys = [];
        document.addEventListener('keydown', e => {
            if (!this.activeKeys.has(e.code)) this.edgeKeys.push(e.code);
            this.activeKeys.add(e.code);
        });
        document.addEventListener('keyup', e => this.activeKeys.delete(e.code));
    }

    isDown(code) {
        return this.activeKeys.has(code);
    }

    drainEdges() {
        const out = this.edgeKeys;
        this.edgeKeys = [];
        return out;
    }
}
