# CGRA Project: Prairie Survival

Group **T06G04**: Felipe Ramos, Matilde Duarte, Rodrigo Leite. CGRA 2025/2026.


## Architecture

Three layers with strict import direction:

- **Simulation** (`game/`, `world/`, `systems/`). Pure data and behavior. No WebGL imports anywhere. `game/Game` owns the world and the ordered list of systems, and exposes a single entry point: `tick(dt, input)`. You could drive it from a headless script and assert end state.
- **Rendering** (`render/`, `scene/`). Knows GL. Reads simulation state per frame, never writes it.
- **Bootstrap** (`main.js`, `MyScene.js`, `MyInterface.js`). Wires the two halves and drives the per-frame loop. The only place simulation and rendering meet.



## Directory layout

```
project/
  main.js                  # CGFapplication wiring
  index.html               # canvas host
  MyScene.js               # bridge: constructs Game + views, drives loop
  MyInterface.js           # dat.GUI + key forwarding

  game/
    Game.js                # simulation root: owns world + systems, ticks them
    config.js              # tuning constants
    PrairieLayout.js       # seeded initial placement of world entities

  world/                   # data only. No CGF, no render imports, no I/O.
    World.js, Wagon.js, Flower.js, Terrain.js,
    RunState.js, vec.js
    (Rock, HayBale, Barn to be added)

  systems/                 # behavior only. No CGF, no render imports.
    InputSystem.js, WagonKinematics.js
    (Collision, Inventory, Delivery, Damage, BaleSpawner, Targeting later)

  render/                  # views, primitives, materials, shaders. Reads world.
    views/                 # *View classes: render(state, scene, t?)
    primitives/            # MySphere, MyCylinder, MyPetal (more to come)
    materials/             # MaterialLibrary (to be introduced)
    shaders/               # .vert/.frag files; ShaderLibrary to come

  scene/
    Environment.js         # sky + sun + lights. Pure render side.
    loadHeightmap.js       # async image-to-pixel loader

  controls/
    InputState.js          # held-key Set + edge-event queue

  textures/                # static texture assets
```

## Per-frame flow

```
MyScene.update(t):
   dt = t - lastT
   events = game.tick(dt, input)        # systems run in fixed order
   handleEvents(events)                 # render-side reactions (SFX, GUI flash)

MyScene.display():
   environment.render(scene, t)
   views.terrain.render(world.terrain, scene)
   for each world entity:
       pushMatrix; translate/rotate from world state;
       view.render(state, scene, t?);
       popMatrix
```

System tick order inside `Game`: input → kinematics → collisions → game rules → spawning → derived. Reordering needs a justifying comment.

