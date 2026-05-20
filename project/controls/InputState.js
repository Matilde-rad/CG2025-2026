export class InputState {
    constructor() {
        this.activeKeys = new Set();
        document.addEventListener('keydown', e => this.activeKeys.add(e.code));
        document.addEventListener('keyup',   e => this.activeKeys.delete(e.code));
    }

    isDown(code) {
        return this.activeKeys.has(code);
    }
}
