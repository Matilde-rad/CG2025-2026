# CGRA Project: Prairie Survival

**CGRA 2025/2026 - Section T06**

**Group T06G04**

| Name           | Student Number |
| -------------- | -------------- |
| Felipe Ramos   | up202303505    |
| Matilde Duarte | up202308996    |
| Rodrigo Leite  | up202205322    |

## Description

**Prairie Survival** is a WebGL-based 3D survival game set in an open prairie landscape. Players control a covered wagon pulled by horses, navigating a procedurally-generated terrain with the goal of collecting hay bales and delivering them to a barn to survive.

### Scene Features

- **Expansive Prairie**: Large terrain generated from a heightmap with realistic grass textures and procedural dirt paths
- **Animated Covered Wagon**: Wagon model with rotating wheels, canvas canopy, horse team, and driver
- **Dynamic Environment**: Realistic sky dome with sun and procedurally-generated volumetric clouds that drift across the sky
- **Vegetation**: 1000+ procedurally-generated flower patches and extensive grass coverage (both green and dry variants) with wind animation
- **Obstacles**: Procedurally-placed rocks with multiple texture variants
- **Game Mechanics**: Collect hay bales, avoid rocks (which damage your wagon), deliver bales to the barn to restore health
- **HUD & Visual Feedback**: Real-time health bar, score display, inventory tracking, damage/healing screen flashes, and game over overlay

---

## Instructions to Run

### Prerequisites

- Web browser with WebGL support
- Local web server

### Running the Project

1. **Start a local web server:**

   Using Python 3:

   ```bash
   python -m http.server 8000
   ```

   Using Python 2:

   ```bash
   python -m SimpleHTTPServer 8000
   ```

   Using Node.js (with http-server):

   ```bash
   npx http-server -p 8000
   ```

   Using PHP:

   ```bash
   php -S localhost:8000
   ```
2. **Open in browser:**
   Navigate to `http://localhost:8000` in your web browser
3. **Start playing:**
   The game will load automatically. Use the keyboard controls below to play.

---

## Keyboard Controls

| Key         | Action                           |
| ----------- | -------------------------------- |
| **W** | Accelerate forward               |
| **S** | Brake / Reverse                  |
| **A** | Steer left                       |
| **D** | Steer right                      |
| **P** | Pick up hay bale (when near one) |
| **L** | Drop hay bale                    |

### GUI Controls (dat.GUI Panel)

- **Display Axis**: Toggle coordinate axis display
- **Restart Game**: Reset the game to initial state
- **Sun Position**: Adjust sun position (X, Y, Z) for lighting
- **Debug/Status**: View detailed game state (HP, score, carrying, etc.)

## Implemented Features

### Core Features

1. **Sky, Clouds, and Sun**

   - Spherical sky dome with inverted normals and panoramic texture
   - Directional light source (sun) with adjustable position via GUI
2. **Terrain Elevation**

   - Rolling hills generated from heightmap with configurable height scaling
   - Custom terrain mesh with proper texture coordinate mapping
3. **Ground Surface**

   - Grass texture with procedurally-generated dirt pathway system
   - Custom terrain shader with texture blending between grass and dirt paths
4. **Scatter Elements - Rocks**

   - Procedurally-placed rocks throughout the prairie
   - Multiple texture variants (2 different rock textures)
   - Vertex perturbation for varied rock shapes
5. **Flora - Flowers**

   - Parameter-based flowers with 6 petals each
   - Natural randomness through parameterization (stem height, tilt, scale variations)
   - 1000 flower patches scattered across terrain
6. **Grass**

   - Dense green grass patches
   - Varied blade heights for natural appearance
7. **Covered Wagon**

   - Hierarchical model with all mandatory components:
     - Cloth canopy covering half the wagon length
     - Wooden wagon bed and frame
     - Front tongue for horse attachment
     - Four wheels (two front, two rear) with different sizes
     - Two horses (OBJ model import)
     - Driver character (OBJ model import)
   - Detailed geometry including wheel spokes, hub, rim, and tire
8. **Wagon Interaction Mechanics**

   - Smooth keyboard control with proper key mapping:
     - W: Accelerate forward
     - S: Brake/reduce speed
     - A: Steer left
     - D: Steer right
     - P: Pick up hay bale
     - L: Drop hay bale
9. **Barn**

   - Building with wood plank texture
   - Prism roof with dark wood texture
   - Textured windows and doors
   - Circular delivery area around the barn
   - Visual feedback: delivery ring changes color when wagon enters
10. **Interface Elements (dat.GUI)**

    - Current health points display
    - Instantaneous damage from rock collisions
    - Instantaneous health restored from bale deliveries
    - Total number of bales delivered
    - Score (survival time in seconds)
    - Sun position controls
    - Restart game button
11. **Animation**

    - All four wheels rotate based on wagon speed
    - Front wheel axis rotates with steering input
    - Hay bale pinpointing arrow with vertical bobbing animation
12. **Shaders**

    - Wind-animated grass shader
    - Vertical pinpointing arrow shader on top of the wagon

### Advanced/Bonus Features Implemented

1. **Procedural Clouds**

   - Fully procedural 3D volumetric clouds using composite sphere geometry
   - Multiple cloud shape templates (8 different shapes: cumulus, stratus, towering, wispy)
   - Animated cloud layer with wind drift across the sky
   - Horizon fade effects and vertical bobbing animation
   - Custom cloud shader with soft-edge rendering and transparency
2. **Procedural Generation of Scatter Elements and Terrain**

   - Procedural placement system for rocks, flowers, and hay bales
   - Seeded random number generator for deterministic world layout
   - Minimum spanning tree algorithm for realistic dirt path generation
   - Procedural flower patch generation with varied cluster sizes
3. **Additional Advanced Features**

   - Custom HUD with health bar, screen flash effects, floating damage numbers
   - Game overlay with statistics
   - Wagon driver 3D model

## Known Issues and Limitations

**Rendering Performance**

The project uses chunk-based batch rendering to efficiently handle 1000+ flower patches and extensive grass coverage. While this approach works well, with more time and deeper understanding of WebGL optimization techniques, GPU instancing would have been a more efficient solution. GPU instancing allows rendering multiple copies of the same geometry in a single draw call, which would significantly reduce CPU overhead and improve rendering performance, especially for the large number of repeated elements (flowers, grass blades, etc.).

---

## Screenshots

1. **Screenshot 1 - Overall Scene Overview**

   Wide-angle view showcasing the prairie environment with terrain, sky dome, clouds, and wagon.

   ![Screenshot 1](screenshots/project-t06g04-1.png)
2. **Screenshot 2 - Flowers, Rocks, and Floor Detail**

   Close-up view highlighting the procedurally-generated flower patches, rock obstacles, and terrain textures with grass and dirt paths.

   ![Screenshot 2](screenshots/project-t06g04-2.png)
3. **Screenshot 3 - Wagon Close-up**

   Detailed view of the covered wagon model showing geometry detail, textures, wheels, horses, and canvas canopy.

   ![Screenshot 3](screenshots/project-t06g04-3.png)
4. **Screenshot 4 - Shader Animation (Animated GIF)**

   Animated demonstration of the wind shader effect on grass, showing vertex displacement and realistic swaying motion.

   ![Screenshot 4](screenshots/project-t06g04-4.gif)
5. **Screenshot 5 - Additional Scene View**

   Alternative perspective of the game environment showcasing different elements of the scene.

   ![Screenshot 5](screenshots/project-t06g04-5.png)

---

## AI Use Declaration

AI tools were used in this project for the following purposes:

- **Mathematical Formula Assistance**: Helped derive and verify mathematical formulas for complex geometric shapes, including the wagon canopy curve generation and teardrop parametric curves used in various 3D primitives
- **HUD/UI Design**: Assisted in designing and implementing the visual styling for the in-game HUD elements, including the health bar, game over overlay, and screen flash effects (CSS and HTML structure)
- **Code Documentation**: Generated code comments and documentation to improve code readability and maintainability throughout the codebase
- **Problem-Solving Research**: Used as a research tool to explore different approaches and techniques for solving implementation challenges, such as procedural generation algorithms, and WebGL optimization strategies
- **Debugging Assistance**: Helped identify and troubleshoot issues during development, particularly with shader compilation errors, WebGL rendering problems, and JavaScript logic bugs

All core logic, algorithms, and creative decisions were developed by the team. AI tools served as assistants for accelerating research, improving code quality, and resolving technical obstacles.

---

## Technical Architecture

### Directory Layout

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

  world/                   # data only. No CGF, no render imports
    World.js, Wagon.js, Flower.js, Terrain.js,
    Rock.js, HayBale.js, Barn.js, RunState.js, etc.

  systems/                 # behavior only. No CGF, no render imports
    InputSystem.js, WagonKinematics.js, CollisionSystem.js,
    InventorySystem.js, DeliverySystem.js, DamageSystem.js, etc.

  render/                  # views, primitives, shaders
    views/                 # *View classes: render(state, scene, t?)
    primitives/            # MySphere, MyCylinder, MyPetal, etc.
    parts/                 # wagon/, barn/ component sub-assemblies
    shaders/               # .vert/.frag files

  scene/
    Environment.js         # sky + sun + lights
    loadHeightmap.js       # async image-to-pixel loader

  controls/
    InputState.js          # held-key Set + edge-event queue

  textures/                # static texture assets
```

## Additional Comments

##### Git Tags

The git tags in the project repository do not reflect the final version of each component. This is because we followed a continuous development and iterative improvement approach throughout the project. Components were refined, optimized, and enhanced multiple times as the project progressed, rather than being completed in tagged milestones. The commit history provides a more accurate representation of the project's evolution.

Tags were marked on the first itteration we deemed fit for the requirements, for the tags, we created new branches containing the images required and the state at that point. It is possible to see the tag state at the milestone/`<tag-name>` branches.

##### Arrow Interpretation

We interpreted the "hay bale pinpointing arrow" requirement differently from a literal implementation. Since hay bales are randomly generated across the terrain but only rendered when the wagon is within a configurable radius (`bales.visibilityRadius` in `game/config.js`), we placed the arrow on top of the wagon itself, pointing toward the nearest collectible target (either a hay bale or the barn for delivery). This design decision made more practical sense given our rendering system, as it provides the player with dynamic navigation guidance that updates in real-time as the wagon moves through the environment.
