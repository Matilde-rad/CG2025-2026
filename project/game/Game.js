import { World } from '../world/World.js';
import { InputSystem } from '../systems/InputSystem.js';
import { WagonKinematics } from '../systems/WagonKinematics.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { DeliverySystem } from '../systems/DeliverySystem.js';
import { DamageSystem } from '../systems/DamageSystem.js';
import { HungerSystem } from '../systems/HungerSystem.js';
import { BaleSpawner } from '../systems/BaleSpawner.js';
import { ScoreSystem } from '../systems/ScoreSystem.js';
import { TargetingSystem } from '../systems/TargetingSystem.js';

export class Game {
    constructor(config, layout) {
        this.config = config;
        this.world = World.fromLayout(config, layout);
        this.events = [];

        this.systems = [
            new ScoreSystem(config),
            new InputSystem(config),
            new WagonKinematics(config),
            new CollisionSystem(config),
            new InventorySystem(config),
            new DeliverySystem(config),
            new DamageSystem(config),
            new HungerSystem(config),
            new BaleSpawner(config),
            new TargetingSystem(config),
        ];
    }

    tick(dt, input) {
        this.events.length = 0;
        if (this.world.runState.phase === 'gameover') return this.events;
        for (const sys of this.systems) {
            sys.tick(this.world, dt, input, this.events);
        }
        return this.events;
    }

    reset(layout) {
        this.world = World.fromLayout(this.config, layout);
    }
}
