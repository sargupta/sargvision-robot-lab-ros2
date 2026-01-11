
interface SimulationObject {
    id: string | number;
    x: number;
    y: number;
    label: string;
}

export class VisionService {
    private readonly FOV = 120; // 120 degrees field of view
    private readonly VIEW_DISTANCE = 400; // Pixels

    // Simulated: Detect objects in the robot's visual cone
    scanForObjects(
        robotPos: { x: number, y: number, heading: number },
        objects: SimulationObject[]
    ): SimulationObject[] {
        const visibleObjects: SimulationObject[] = [];

        // Convert robot heading to radians (standard math: 0 is right, counter-clockwise)
        // Robot Heading: 0 is Right, + is Left (CCW)
        const robotHeadRad = (robotPos.heading * Math.PI) / 180;

        objects.forEach(obj => {
            // Vector to object
            const dx = obj.x - robotPos.x;
            const dy = -obj.y - robotPos.y; // Flip Y because screen Y is down, simulation Y is up? 
            // Wait, let's align with App.tsx: 
            // setPos: x = pose.x, y = -pose.y. 
            // Obstacles in App.tsx: x, y (screen coords relative to center?)
            // This coordinate space is tricky. Let's assume input 'objects' and 'robotPos' are in the SAME coordinate space.

            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < this.VIEW_DISTANCE) {
                // Calculate angle to object
                const angleToObj = Math.atan2(dy, dx);

                // Calculate difference from heading
                // We need to normalize current robot heading to -PI to PI
                let angleDiff = angleToObj - robotHeadRad;

                // Normalize to -PI to PI
                while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
                while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;

                // Check if within FOV half-angle
                if (Math.abs(angleDiff) < (this.FOV * Math.PI / 180) / 2) {
                    visibleObjects.push(obj);
                }
            }
        });

        return visibleObjects;
    }

    // Capability to capture "Snapshot" (Mocked for now)
    // In a real app, this would use html2canvas or get frame from video stream
    captureSnapshot(): string {
        // Return a placeholder 1x1 pixel data URL
        return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    }
}
