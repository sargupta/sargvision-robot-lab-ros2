import ROSLIB from 'roslib';

export class ROSService {
    private ros: ROSLIB.Ros;
    private cmdVel: ROSLIB.Topic;
    private odom: ROSLIB.Topic;
    private isConnected: boolean = false;

    constructor(url: string = 'ws://localhost:9090') {
        this.ros = new ROSLIB.Ros({ url });

        this.ros.on('connection', () => {
            console.log('Connected to websocket server.');
            this.isConnected = true;
        });

        this.ros.on('error', (error) => {
            console.log('Error connecting to websocket server: ', error);
            this.isConnected = false;
        });

        this.ros.on('close', () => {
            console.log('Connection to websocket server closed.');
            this.isConnected = false;
        });

        // Twist Topic (Publishing)
        this.cmdVel = new ROSLIB.Topic({
            ros: this.ros,
            name: '/cmd_vel',
            messageType: 'geometry_msgs/Twist'
        });

        // Odom Topic (Subscribing)
        this.odom = new ROSLIB.Topic({
            ros: this.ros,
            name: '/odom',
            messageType: 'nav_msgs/Odometry'
        });
    }

    // Publish velocity commands
    publishVelocity(linear: number, angular: number) {
        if (!this.isConnected) return;

        const twist = new ROSLIB.Message({
            linear: { x: linear, y: 0, z: 0 },
            angular: { x: 0, y: 0, z: angular }
        });
        this.cmdVel.publish(twist);
    }

    // Subscribe to robot position updates
    subscribeToPose(callback: (pose: { position: { x: number, y: number, z: number }, orientation: { x: number, y: number, z: number, w: number } }) => void) {
        this.odom.subscribe((message: any) => {
            // Extract pose from Odometry message
            // nav_msgs/Odometry has .pose.pose which contains position and orientation
            if (message && message.pose && message.pose.pose) {
                callback(message.pose.pose);
            }
        });
    }

    // Check connection status
    getConnectionStatus(): boolean {
        return this.isConnected;
    }
}
