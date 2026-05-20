export class ScoreSystem {
    constructor(config) {}

    tick(world, dt, input, events) {
        world.runState.timer += dt;
    }
}
