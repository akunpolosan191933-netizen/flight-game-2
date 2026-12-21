// HUD and target ring renderer for Emberline Courier

export class HudRenderer {
    constructor() {}

    render(ctx, flightModel, missions, terrain) {
        const width = ctx.canvas.width;
        const height = ctx.canvas.height;
        const horizonY = height * 0.45;

        // Render Mission Title / Objective Banner at top
        ctx.fillStyle = 'rgba(11, 14, 20, 0.8)';
        ctx.fillRect(width / 2 - 300, 15, 600, 45);
        ctx.strokeStyle = '#ff9900';
        ctx.lineWidth = 2;
        ctx.strokeRect(width / 2 - 300, 15, 600, 45);

        ctx.fillStyle = '#00ffcc';
        ctx.font = 'bold 16px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`MISSION ${missions.currentMissionIndex + 1}: ${missions.getCurrentObjectiveText()}`, width / 2, 42);
        ctx.textAlign = 'left';

        // Render Target Rings or Waypoint in 3D projection if active
        const target = missions.getCurrentTarget();
        if (target) {
            const dz = target.z - flightModel.z;
            if (dz > 10 && dz < 3500) {
                const scale = 350 / dz;
                const projX = width / 2 + (target.x - flightModel.x) * scale;
                const projY = horizonY + ((target.y - flightModel.y) / dz) * 300;
                const radius = (target.radius || 80) * scale;

                // Glowing stroke-only ring
                ctx.save();
                ctx.strokeStyle = '#00ffcc';
                ctx.lineWidth = 6;
                ctx.shadowColor = '#00ffcc';
                ctx.shadowBlur = 15;
                ctx.beginPath();
                ctx.arc(projX, projY, radius, 0, Math.PI * 2);
                ctx.stroke();

                // Inner rotating ring markers
                ctx.strokeStyle = '#ffb000';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(projX, projY, radius * 0.8, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }
        }

        // Warning alerts (Stall, Low Fuel)
        if (flightModel.stalled) {
            ctx.fillStyle = 'rgba(255, 0, 0, 0.8)';
            ctx.fillRect(width / 2 - 150, height / 2 - 100, 300, 50);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 24px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('WARNING: STALL!', width / 2, height / 2 - 67);
            ctx.textAlign = 'left';
        }

        if (flightModel.crashed) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = '#ff3333';
            ctx.font = 'bold 48px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('CRASH - FLIGHT TERMINATED', width / 2, height / 2 - 30);
            ctx.fillStyle = '#ffb000';
            ctx.font = '22px "Courier New", monospace';
            ctx.fillText('Press R to Restart', width / 2, height / 2 + 20);
            ctx.textAlign = 'left';
        }

        if (flightModel.landed) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = '#00ffcc';
            ctx.font = 'bold 48px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('SUCCESSFUL TOUCHDOWN', width / 2, height / 2 - 30);
            ctx.fillStyle = '#ffb000';
            ctx.font = '22px "Courier New", monospace';
            ctx.fillText('All Courier Missions Completed Successfully!', width / 2, height / 2 + 20);
            ctx.textAlign = 'left';
        }
    }
}
