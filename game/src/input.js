// Keyboard and mouse input manager for Emberline Courier

export class InputManager {
    constructor(flightModel, gameCallbacks) {
        this.flightModel = flightModel;
        this.callbacks = gameCallbacks;
        this.keys = {};

        this.bindEvents();
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;

            if (e.code === 'KeyP') {
                if (this.callbacks.onPause) this.callbacks.onPause();
            }
            if (e.code === 'KeyR') {
                if (this.callbacks.onRestart) this.callbacks.onRestart();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        window.addEventListener('mousemove', (e) => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            const nx = (e.clientX / width) * 2 - 1;
            const ny = (e.clientY / height) * 2 - 1;

            this.flightModel.inputRoll = nx * 0.8;
            this.flightModel.inputPitch = -ny * 0.8;
        });
    }

    update() {
        let pitch = 0;
        let roll = 0;
        let yaw = 0;
        let throttleDelta = 0;

        if (this.keys['ArrowUp'] || this.keys['KeyW']) pitch += 1;
        if (this.keys['ArrowDown'] || this.keys['KeyS']) pitch -= 1;
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) roll -= 1;
        if (this.keys['ArrowRight'] || this.keys['KeyD']) roll += 1;

        if (this.keys['ShiftLeft'] || this.keys['ShiftRight']) throttleDelta += 1;
        if (this.keys['ControlLeft'] || this.keys['ControlRight']) throttleDelta -= 1;

        // Combine keyboard with mouse input
        this.flightModel.inputPitch = pitch !== 0 ? pitch : this.flightModel.inputPitch;
        this.flightModel.inputRoll = roll !== 0 ? roll : this.flightModel.inputRoll;
        this.flightModel.inputYaw = yaw;
        this.flightModel.inputThrottle = throttleDelta;
    }
}
