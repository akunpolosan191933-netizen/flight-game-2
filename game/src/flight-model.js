// Flight physics and aerodynamics model for Emberline Courier

export class FlightModel {
    constructor() {
        this.reset();
    }

    reset(seed = 1) {
        // Position (x: lateral, y: altitude, z: forward distance)
        this.x = 0;
        this.y = 350; // starting altitude
        this.z = 0;   // forward position

        // Orientation (angles in radians)
        this.pitch = 0.05;
        this.roll = 0;
        this.yaw = 0;

        // Speeds
        this.speed = 120;     // knots / units per sec
        this.throttle = 0.75; // 0 to 1

        // Flight stats
        this.fuel = 100;    // percentage
        this.hull = 100;    // percentage
        this.stalled = false;
        this.crashed = false;
        this.landed = false;
        this.grounded = false;

        // Controls input state
        this.inputPitch = 0; // -1 to 1
        this.inputRoll = 0;  // -1 to 1
        this.inputYaw = 0;   // -1 to 1
        this.inputThrottle = 0; // -1 to 1
    }

    update(dt, terrain) {
        if (this.crashed || this.landed) return;

        // Throttle adjustment
        this.throttle = Math.max(0, Math.min(1, this.throttle + this.inputThrottle * dt * 0.5));

        // Fuel consumption
        if (this.fuel > 0) {
            this.fuel = Math.max(0, this.fuel - (0.05 + this.throttle * 0.08) * dt);
        } else {
            this.throttle = Math.max(0, this.throttle - 0.2 * dt);
        }

        // Target speed based on throttle and pitch
        const targetSpeed = this.throttle * 220 + (this.pitch * 50);
        const acceleration = (targetSpeed - this.speed) * 1.5;
        this.speed = Math.max(20, Math.min(300, this.speed + acceleration * dt));

        // Stall check
        const liftCoefficient = Math.sin(this.pitch) * 2.5 + 1.0;
        if (this.speed < 65 || (this.pitch > 0.6 && this.speed < 90)) {
            this.stalled = true;
            this.speed -= 15 * dt;
            this.y -= 35 * dt; // sink rate during stall
            this.pitch -= 0.5 * dt; // nose drops
        } else {
            this.stalled = false;
        }

        // Apply control inputs to orientation
        const turnRate = 1.2;
        const pitchRate = 1.5;

        this.roll += (this.inputRoll * 2.5 - this.roll * 1.5) * dt * turnRate;
        this.yaw -= (this.roll * 0.8 + this.inputYaw * 1.5) * dt;
        this.pitch += (this.inputPitch * 1.5 - this.pitch * 0.2) * dt * pitchRate;

        // Clamp pitch and roll
        this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch));
        this.roll = Math.max(-1.5, Math.min(1.5, this.roll));

        // Velocity components based on heading and pitch
        const forwardSpeed = this.speed * (1 - Math.abs(this.roll) * 0.3);
        const climbRate = Math.sin(this.pitch) * this.speed - Math.abs(this.roll) * 10;

        this.z += forwardSpeed * dt;
        this.x += Math.sin(this.yaw) * forwardSpeed * dt + Math.sin(this.roll) * 40 * dt;
        this.y += climbRate * dt;

        // Terrain collision check
        const groundHeight = terrain.getHeightAt(this.x, this.z);
        if (this.y <= groundHeight) {
            this.y = groundHeight;
            // Check if on runway and smooth landing
            const onRunway = terrain.isOnRunway(this.x, this.z);
            const safeSink = climbRate > -15;
            const safeRoll = Math.abs(this.roll) < 0.2;
            const safePitch = Math.abs(this.pitch) < 0.25;

            if (onRunway && safeSink && safeRoll && safePitch && this.speed < 140) {
                this.landed = true;
                this.grounded = true;
                this.speed = Math.max(0, this.speed - 50 * dt);
            } else {
                // Crash!
                this.crashed = true;
                this.hull = 0;
            }
        }

        // Ceiling limit
        if (this.y > 3000) {
            this.y = 3000;
        }
    }
}
