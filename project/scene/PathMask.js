// Path mask for terrain.frag's grass/dirt blend. Red channel: 0=grass, 1=dirt.
//
// The world->canvas mapping has to match TerrainMesh's UVs, or paths drift.
// pathWidth is the full visual extent on the ground (same as config.paths.width
// and what PathField rejects as "on the path"). The fade lives inside that
// width, so dirt never extends past where grass is allowed.
export class PathMask {
    constructor(gl, terrainSize, opts = {}) {
        this.gl = gl;
        this.terrainSize = terrainSize;
        this.resolution = opts.resolution ?? 1024;
        this.pathWidth = opts.pathWidth ?? 15;
        this.fadeWorld = opts.fadeWorld ?? 0.75;

        this.canvas = document.createElement('canvas');
        this.canvas.width = this.canvas.height = this.resolution;

        this.texture = this.gl.createTexture();
        this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
        this.gl.bindTexture(this.gl.TEXTURE_2D, null);
    }

    build(edges) {
        const N = this.resolution;
        const size = this.terrainSize;
        const ctx = this.canvas.getContext('2d');

        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, N, N);

        if (edges && edges.length > 0) {
            ctx.strokeStyle = '#fff';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            const pxPerWorld = N / size;
            const fadePx = Math.max(1, this.fadeWorld * pxPerWorld);
            // Shrink the outer stroke so the blur tail ends at pathWidth/2,
            // not past it. Otherwise dirt leaks beyond PathField and grass
            // blades land on visible dirt.
            const outerWidthPx = Math.max(1, (this.pathWidth - 2 * this.fadeWorld) * pxPerWorld);
            const coreWidthPx = Math.max(1, outerWidthPx - 2 * fadePx);

            ctx.filter = `blur(${fadePx}px)`;
            ctx.lineWidth = outerWidthPx;
            this._strokeAll(ctx, edges, pxPerWorld);

            ctx.filter = 'none';
            ctx.lineWidth = coreWidthPx;
            this._strokeAll(ctx, edges, pxPerWorld);
        }

        this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
        // No flip: canvas row 0 lines up with texture V=0 lines up with terrain
        // z=-half. Enabling FLIP_Y here will mirror the paths along the Z axis.
        this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, false);
        this.gl.texImage2D(
            this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, this.canvas
        );
        this.gl.bindTexture(this.gl.TEXTURE_2D, null);
    }

    _strokeAll(ctx, edges, pxPerWorld) {
        const half = this.terrainSize / 2;
        for (const wps of edges) {
            if (!wps || wps.length < 2) continue;
            ctx.beginPath();
            for (let i = 0; i < wps.length; i++) {
                const p = wps[i];
                const px = (p.x + half) * pxPerWorld;
                const py = (p.z + half) * pxPerWorld;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
        }
    }

    bind(unit) {
        this.gl.activeTexture(this.gl.TEXTURE0 + unit);
        this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
    }
}
