import { throttle } from './utils.js';

// Import Camera from MediaPipe Camera Utils (global import from script tag)
const Camera = window.Camera;

class GestureController {
    constructor() {
        console.log('GestureController constructor called');
        this.videoElement = document.getElementById('inputVideo');
        console.log('Video element:', this.videoElement);
        this.onGestureUpdate = null;
        
        // Hand tracking state
        this.hands = null;
        this.lastGestureData = {
            distance: 0,
            rotation: 0,
            openness: 0
        };
        
        // Initialize MediaPipe Hands
        this.initHands();
    }
    
    async initHands() {
        console.log('Initializing MediaPipe Hands');
        try {
            // Create MediaPipe Hands instance
            this.hands = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.3.1675469/${file}`;
                }
            });
            
            console.log('Hands instance created:', this.hands);
            
            // Configure hands
            this.hands.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });
            
            console.log('Hands options set');
            
            // Set up results callback
            this.hands.onResults((results) => this.onHandsResults(results));
            console.log('Hands results callback set');
        } catch (error) {
            console.error('Error initializing MediaPipe Hands:', error);
        }
    }
    
    async startCamera() {
        console.log('Starting camera');
        try {
            const constraints = {
                video: {
                    facingMode: 'user',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };
            
            console.log('Requesting camera access with constraints:', constraints);
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            console.log('Camera access granted');
            
            if (this.videoElement) {
                this.videoElement.srcObject = stream;
                console.log('Stream assigned to video element');
            } else {
                console.error('Video element not found');
                return false;
            }
            
            // Start hand tracking
            if (this.hands) {
                console.log('Starting hand tracking');
                // Check if Camera class is available
                if (typeof Camera === 'undefined') {
                    throw new Error('Camera class not available. Make sure MediaPipe Camera Utils is loaded.');
                }
                
                console.log('Creating Camera instance');
                const camera = new Camera(this.videoElement, {
                    onFrame: async () => {
                        await this.hands.send({image: this.videoElement});
                    },
                    width: 1280,
                    height: 720
                });
                console.log('Camera instance created, starting');
                camera.start();
                console.log('Camera started');
            }
            
            return true;
        } catch (error) {
            console.error('Error accessing camera:', error);
            return false;
        }
    }
    
    onHandsResults(results) {
        if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
            return;
        }
        
        // Process hand landmarks to extract gesture data
        const gestureData = this.processHandLandmarks(results.multiHandLandmarks);
        
        // Throttle updates to prevent excessive callbacks
        if (this.onGestureUpdate) {
            this.onGestureUpdate(gestureData);
        }
        
        // Update last gesture data
        this.lastGestureData = gestureData;
    }
    
    processHandLandmarks(handLandmarks) {
        // For simplicity, we'll use the first detected hand
        const landmarks = handLandmarks[0];
        if (!landmarks) return this.lastGestureData;
        
        // Calculate distance (using wrist to index finger tip)
        const wrist = landmarks[0];
        const indexTip = landmarks[8];
        const distance = this.calculateDistance(wrist, indexTip);
        
        // Calculate rotation (using wrist and middle finger tip)
        const middleTip = landmarks[12];
        const rotation = this.calculateRotation(wrist, middleTip);
        
        // Calculate hand openness (average distance of finger tips to palm)
        const openness = this.calculateOpenness(landmarks);
        
        return {
            distance: distance,
            rotation: rotation,
            openness: openness
        };
    }
    
    calculateDistance(point1, point2) {
        // Calculate 3D distance between two points
        const dx = point1.x - point2.x;
        const dy = point1.y - point2.y;
        const dz = point1.z - point2.z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }
    
    calculateRotation(point1, point2) {
        // Calculate rotation angle in degrees
        const dx = point2.x - point1.x;
        const dy = point2.y - point1.y;
        return Math.atan2(dy, dx) * 180 / Math.PI;
    }
    
    calculateOpenness(landmarks) {
        // Calculate average distance of finger tips to palm center
        const palmCenter = landmarks[0]; // Wrist as palm center approximation
        
        // Finger tip indices: thumb=4, index=8, middle=12, ring=16, pinky=20
        const fingerTips = [4, 8, 12, 16, 20];
        let totalDistance = 0;
        
        for (const tipIndex of fingerTips) {
            const tip = landmarks[tipIndex];
            totalDistance += this.calculateDistance(palmCenter, tip);
        }
        
        // Normalize openness value (0-1 range)
        const avgDistance = totalDistance / fingerTips.length;
        return Math.min(1.0, avgDistance * 5); // Scale appropriately
    }
    
    // Set callback for gesture updates
    setOnGestureUpdate(callback) {
        this.onGestureUpdate = throttle(callback, 50); // Throttle to 20fps
    }
    
    // Dispose of resources
    dispose() {
        if (this.videoElement && this.videoElement.srcObject) {
            const tracks = this.videoElement.srcObject.getTracks();
            tracks.forEach(track => track.stop());
        }
    }
}

export { GestureController };