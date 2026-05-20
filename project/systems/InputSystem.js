const GAME_EDGE_KEYS = new Set(['KeyP', 'KeyL']);

export class InputSystem {
    constructor(config) {}

    tick(world, dt, input, events) {
        const w = world.wagon;
        w.throttle   = (input.isDown('KeyW') ? 1 : 0) - (input.isDown('KeyS') ? 1 : 0);
        w.steerInput = (input.isDown('KeyD') ? 1 : 0) - (input.isDown('KeyA') ? 1 : 0);

        for (const code of input.drainEdges()) {
            if (GAME_EDGE_KEYS.has(code)) events.push({ type: 'input_edge', code });
        }
    }
}
