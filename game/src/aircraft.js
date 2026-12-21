// Aircraft rendering and 3D pseudo-perspective model for Emberline Courier

export class AircraftRenderer {
    constructor() {
        this.propAngle = 0;
    }

    render(ctx, flightModel, camera) {
        const width = ctx.canvas.width;
        const height = ctx.canvas.height;

        this.propAngle += flightModel.speed * 0.05;

        // In chase view, aircraft is drawn near center bottom / middle of screen
        const acX = width / 2;
        const acY = height * 0.65 - flightModel.pitch * 60;

        ctx.save();
        ctx.translate(acX, acY);
        ctx.rotate(flightModel.roll);

        // Aircraft fuselage shadow / silhouette with amber highlights
        // Wings
        ctx.fillStyle = '#4a2c10';
        ctx.beginPath();
        ctx.moveTo(-180, 20);
        ctx.lineTo(180, 20);
        ctx.lineTo(140, -10);
        ctx.lineTo(-140, -10);
        ctx.closePath();
        ctx.fill();

        // Wing metallic sheen
        ctx.strokeStyle = '#ff9900';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Fuselage body
        ctx.fillStyle = '#6b3d14';
        ctx.beginPath();
        ctx.ellipse(0, 0, 35, 95, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffb038';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Cockpit glass (amber sunset reflection)
        ctx.fillStyle = 'rgba(255, 176, 56, 0.4)';
        ctx.beginPath();
        ctx.ellipse(0, -15, 22, 35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffcc66';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Tail stabilizers
        ctx.fillStyle = '#4a2c10';
        ctx.beginPath();
        ctx.moveTo(-70, 75);
        ctx.lineTo(70, 75);
        ctx.lineTo(0, 110);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ff9900';
        ctx.stroke();

        // Twin engines / Propellers spinning
        for (const ex of [-85, 85]) {
            ctx.fillStyle = '#222';
            ctx.fillRect(ex - 8, -5, 16, 25);

            ctx.save();
            ctx.translate(ex, -5);
            ctx.rotate(this.propAngle);
            ctx.strokeStyle = '#ffb038';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-25, 0);
            ctx.lineTo(25, 0);
            ctx.moveTo(0, -25);
            ctx.lineTo(0, 25);
            ctx.stroke();
            ctx.restore();
        }

        ctx.restore();

        // Amber-lit instrument panel strip at bottom of screen
        this.renderInstruments(ctx, flightModel, width, height);
    }

    renderInstruments(ctx, flightModel, width, height) {
        const panelY = height - 70;
        ctx.fillStyle = 'rgba(11, 14, 20, 0.85)';
        ctx.fillRect(0, panelY, width, 70);
        ctx.strokeStyle = '#ff9900';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, panelY, width, 70);

        // Instrument gauges (Artificial Horizon, Compass, Throttle, Fuel)
        const gauges = [
            { label: 'ALTITUDE', val: Math.floor(flightModel.y * 3.28) + ' FT' },
            { label: 'AIRSPEED', val: Math.floor(flightModel.speed) + ' KTS' },
            { label: 'HEADING', val: Math.floor((flightModel.yaw * (180 / Math.PI) + 360) % 360) + '°' },
            { label: 'THROTTLE', val: Math.floor(flightModel.throttle * 100) + '%' },
            { label: 'FUEL', val: Math.floor(flightModel.fuel) + '%' },
            { label: 'HULL', val: Math.floor(flightModel.hull) + '%' }
        ];

        let gx = 60;
        for (const g of gauges) {
            ctx.fillStyle = '#00ffcc';
            ctx.font = 'bold 13px "Courier New", monospace';
            ctx.fillText(g.label, gx, panelY + 22);

            ctx.fillStyle = '#ffb000';
            ctx.font = 'bold 22px "Courier New", monospace';
            ctx.fillText(g.val, gx, panelY + 50);

            // Gauge separation line
            ctx.strokeStyle = '#ff990040';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(gx + 160, panelY + 10);
            ctx.lineTo(gx + 160, panelY + 60);
            ctx.stroke();

            gx += 195;
        }
    }
}
