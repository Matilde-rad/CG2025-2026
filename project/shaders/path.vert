attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform sampler2D heightMap;
uniform float uSize;
uniform float uHeightScale;
uniform float uLift;
uniform float uDivs;

// Minimal slice of WebCGF's light struct; CGFlight.update() writes the
// eye-space sun direction into uLight[0].position each frame.
struct lightProperties { vec4 position; };
uniform lightProperties uLight[1];

const float AMBIENT_FLOOR = 0.15;

varying vec2 vTextureCoord;
varying float vLighting;

// Redo the terrain mesh's per-cell interpolation. Sampling the heightmap
// directly would catch sub-cell bumps the terrain smoothed over, and the
// strip would dip below the rendered surface.
float sampleTerrainHeight(vec2 uv) {
    vec2 cell = uv * uDivs;
    vec2 c0 = floor(cell);
    vec2 t = cell - c0;
    vec2 uv00 = c0 / uDivs;
    vec2 uv10 = (c0 + vec2(1.0, 0.0)) / uDivs;
    vec2 uv01 = (c0 + vec2(0.0, 1.0)) / uDivs;
    vec2 uv11 = (c0 + vec2(1.0, 1.0)) / uDivs;
    float h00 = texture2D(heightMap, uv00).r;
    float h10 = texture2D(heightMap, uv10).r;
    float h01 = texture2D(heightMap, uv01).r;
    float h11 = texture2D(heightMap, uv11).r;
    return mix(mix(h00, h10, t.x), mix(h01, h11, t.x), t.y);
}

void main() {
    vTextureCoord = aTextureCoord;

    // Same UV mapping as terrain: u = (x + size/2)/size, v = (z + size/2)/size.
    // Clamp: path endpoints can stick out past the terrain edge.
    vec2 heightUV = clamp(vec2(
        (aVertexPosition.x + 0.5 * uSize) / uSize,
        (aVertexPosition.z + 0.5 * uSize) / uSize
    ), 0.0, 1.0);

    float h = sampleTerrainHeight(heightUV);

    // Same neighbor-height lighting as terrain.vert, so the strip doesn't
    // look like a separate object pasted on top.
    float step = 0.01;
    float hL = texture2D(heightMap, heightUV - vec2(step, 0.0)).r;
    float hR = texture2D(heightMap, heightUV + vec2(step, 0.0)).r;
    float hD = texture2D(heightMap, heightUV - vec2(0.0, step)).r;
    float hU = texture2D(heightMap, heightUV + vec2(0.0, step)).r;

    vec3 Nworld = normalize(vec3((hL - hR) * uHeightScale, 2.0, (hD - hU) * uHeightScale));
    // uLight[0].position is eye space  lift the heightmap normal to match.
    vec3 N = normalize((uNMatrix * vec4(Nworld, 0.0)).xyz);
    vec3 sunDir = normalize(uLight[0].position.xyz);
    vLighting = AMBIENT_FLOOR + (1.0 - AMBIENT_FLOOR) * max(dot(N, sunDir), 0.0);

    float y = h * uHeightScale + uLift;
    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition.x, y, aVertexPosition.z, 1.0);
}
