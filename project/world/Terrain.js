export class Terrain {
    constructor({ size, heightScale }) {
        this.size = size;
        this.heightScale = heightScale;
        this.heightData = null;
    }

    heightAt(x, z) {
        if (!this.heightData) return 0;
        const half = this.size / 2;
        const u = Math.max(0, Math.min(1, (x + half) / this.size));
        const v = Math.max(0, Math.min(1, (z + half) / this.size));
        const px = Math.floor(u * (this.heightData.width - 1));
        const py = Math.floor(v * (this.heightData.height - 1));
        const index = (py * this.heightData.width + px) * 4;
        return (this.heightData.data[index] / 255.0) * this.heightScale;
    }
}
