// Procedural seeded terrain and golden-hour sunset world for Emberline Courier

export class Terrain {
    constructor(seed = 1) {
        this.seed = seed;
        this.runwayZ = 4500; // location of the landing runway
        this.runwayX = 0;
    }

    // Simple seeded pseudo-random number generator
    random(s) {
        const x = Math.sin(s++) * 10000;
        return x - Math.floor(x);
    }

    getHeightAt(x, z) {
        // Water level is 0. Islands and mountains rise above it.
        if (z < 200) return 0; // open starting sea

        const distanceFactor = Math.min(1, z / 5000);
        const islandNoise = Math.sin(x * 0.002 + this.seed) * Math.cos(z * 0.0015) * 220;
        const mountainNoise = Math.sin(x * 0.0008) * Math.cos(z * 0.0009) * 450 * distanceFactor;
        
        let height = islandNoise + mountainNoise + 20;

        // Runway plateau area
        const distToRunwayZ = Math.abs(z - this.runwayZ);
        const distToRunwayX = Math.abs(x - this.runwayX);
        if (distToRunwayZ < 600 && distToRunwayX < 150) {
            // Smooth plateau for runway at height 10
            const blend = Math.max(0, 1 - (distToRunwayZ / 600));
            height = height * (1 - blend) + 10 * blend;
        }

        return Math.max(0, height);
    }

    isOnRunway(x, z) {
        return Math.abs(z - this.runwayZ) < 400 && Math.abs(x - this.runwayX) < 60;
    }

    render(ctx, camera) {
        const width = ctx.canvas.width;
        const height = ctx.canvas.height;
        const horizonY = height * 0.45;

        // Sky gradient (Golden-hour sunset)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
        skyGrad.addColorStop(0, '#1a0826');
        skyGrad.addColorStop(0.5, '#4a1525');
        skyGrad.addColorStop(0.8, '#c25a1e');
        skyGrad.addColorStop(1, '#ffb038');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, horizonY);

        // Sun glowing on horizon
        const sunX = width * 0.7;
        const sunY = horizonY - 30;
        const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 180);
        sunGrad.addColorStop(0, 'rgba(255, 240, 180, 0.9)');
        sunGrad.addColorStop(0.4, 'rgba(255, 140, 30, 0.4)');
        sunGrad.addColorStop(1, 'rgba(255, 100, 0, 0)');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 180, 0, Math.PI * 2);
        ctx.fill();

        // Teal / Amber Sea below horizon
        const seaGrad = ctx.createLinearGradient(0, horizonY, 0, height);
        seaGrad.addColorStop(0, '#0a3536');
        seaGrad.addColorStop(0.3, '#0e4a46');
        seaGrad.addColorStop(1, '#05181c');
        ctx.fillStyle = seaGrad;
        ctx.fillRect(0, horizonY, width, height - horizonY);

        // Pseudo-3D Terrain raycasting / horizontal slices projection
        const numSlices = 120;
        const maxDist = 3000;
        const startZ = Math.floor(camera.z / 30) * 30;

        for (let i = numSlices; i >= 0; i--) {
            const sliceZ = startZ + i * 25;
            const dz = sliceZ - camera.z;
            if (dz <= 10) continue;

            const scale = 350 / dz;
            const projY = horizonY + (camera.y / dz) * 300;

            // Sample terrain heights across screen width
            ctx.beginPath();
            let started = false;

            for (let px = 0; px <= width; px += 40) {
                const worldX = camera.x + (px - width / 2) / scale;
                const terrainH = this.getHeightAt(worldX, sliceZ);

                const screenX = px;
                const screenY = projY - (terrainH * scale);

                if (!started) {
                    ctx.moveTo(screenX, screenY);
                    started = true;
                } else {
                    ctx.lineTo(screenX, screenY);
                }
            }

            // Complete polygon down to bottom or previous slice
            ctx.lineTo(width, height);
            ctx.lineTo(0, height);
            ctx.closePath();

            // Lighting color based on distance and height
            const brightness = Math.max(0.1, 1 - (dz / maxDist));
            const red = Math.floor(140 * brightness);
            const green = Math.floor(100 * brightness);
            const blue = Math.floor(50 * brightness);
            ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
            ctx.fill();

            // Render runway if slice is near runwayZ
            if (Math.abs(sliceZ - this.runwayZ) < 300) {
                const rwScreenX = width / 2 - (this.runwayX - camera.x) * scale;
                const rwWidth = 120 * scale;
                const rwHeight = 25 * scale;
                const rwY = projY - (10 * scale);

                ctx.fillStyle = '#22252a';
                ctx.fillRect(rwScreenX - rwWidth / 2, rwY, rwWidth, rwHeight);

                // Runway centerline markings
                ctx.fillStyle = '#ffcc00';
                ctx.fillRect(rwScreenX - 4 * scale, rwY, 8 * scale, rwHeight);
            }
        }
    }
}
