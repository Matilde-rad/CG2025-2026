export class PrairieLayout {
    static seed(config) {
        const flowerPatches = [];
        const numPatches = 10; // Number of flower patches across the prairie
        const terrainSize = config.terrain.size;
        const spread = terrainSize * 0.7; // Use 70% of terrain for patches

        for (let i = 0; i < numPatches; i++) {
            const centerX = (Math.random() - 0.5) * spread;
            const centerZ = (Math.random() - 0.5) * spread;
            const radius = 2 + Math.random() * 2; // Patch radius: 2-4 units

            // Random number of flowers per patch (5-9)
            const flowerCount = 5 + Math.floor(Math.random() * 5);
            const flowers = [];

            // Center flower (upright)
            flowers.push({
                position: { x: centerX, y: 0, z: centerZ },
                colorIndex: Math.floor(Math.random() * 7),
                stemHeight: 1.5 + Math.random() * 1.5,
                inclineAngle: 0,
                inclineAmount: 0  // Upright
            });

            // Surrounding flowers (tilted outward)
            for (let j = 1; j < flowerCount; j++) {
                const angle = (j / (flowerCount - 1)) * Math.PI * 2 + Math.random() * 0.3; // Evenly distributed
                const distance = 0.4 + Math.random() * 0.4; // 0.4-0.8 units from center (closer together)
                const offsetX = Math.cos(angle) * distance;
                const offsetZ = Math.sin(angle) * distance;

                flowers.push({
                    position: {
                        x: centerX + offsetX,
                        y: 0,
                        z: centerZ + offsetZ
                    },
                    colorIndex: Math.floor(Math.random() * 7),
                    stemHeight: 1.5 + Math.random() * 1.5,
                    inclineAngle: angle,  // Tilt away from center
                    inclineAmount: 0.3 + Math.random() * 0.2  // Tilt 0.3-0.5 rad (~17-29°)
                });
            }

            flowerPatches.push({
                center: { x: centerX, z: centerZ },
                flowers
            });
        }

        const rocks = [];
        const numRocks = config.rock.numRocks;
        for (let i = 0; i < numRocks; i++) {
            rocks.push({
                position: {
                    x: (Math.random() - 0.5) * spread,
                    y: 0,
                    z: (Math.random() - 0.5) * spread
                },
                scale: {
                    x: 0.2 + Math.random() * 0.5,
                    y: 0.15 + Math.random() * 0.5,
                    z: 0.2 + Math.random() * 0.5
                },
                rotation: Math.random() * Math.PI * 2,
                textureIndex: Math.floor(Math.random() * config.rock.texturePaths.length)
            });
        }

        return {
            flowerPatches,
            rocks,
            bales: [],
        };
    }
}
