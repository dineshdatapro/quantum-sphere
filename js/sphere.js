import { mapRange, loadShader, createShaderMaterial } from './utils.js';

class QuantumBlotchSphere {
    constructor() {
        this.group = new THREE.Group();
        this.rotationSpeed = { x: 0.001, y: 0.002, z: 0.0005 };
        this.glowIntensity = 1.0;
        this.scaleFactor = 1.0;
        this.displacementIntensity = 0.5;
        
        // Initialize the sphere
        this.init();
    }
    
    async init() {
        try {
            // Load shaders
            const vertexShader = await loadShader('shaders/vertex.glsl');
            const fragmentShader = await loadShader('shaders/fragment.glsl');
            
            // Create shader material
            this.material = createShaderMaterial(vertexShader, fragmentShader);
            
            // Create geometry
            this.geometry = new THREE.IcosahedronGeometry(1, 32);
            
            // Create mesh
            this.mesh = new THREE.Mesh(this.geometry, this.material);
            this.group.add(this.mesh);
            
            // Set initial properties
            this.updateProperties();
        } catch (error) {
            console.error('Error initializing QuantumBlotchSphere:', error);
            
            // Fallback to basic material if shaders fail
            this.createFallbackSphere();
        }
    }
    
    createFallbackSphere() {
        // Create a basic sphere with emissive material as fallback
        this.geometry = new THREE.IcosahedronGeometry(1, 16);
        this.material = new THREE.MeshStandardMaterial({
            color: 0x1a1a8c,
            emissive: 0x00eeff,
            emissiveIntensity: this.glowIntensity,
            roughness: 0.5,
            metalness: 0.8
        });
        
        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.group.add(this.mesh);
    }
    
    updateProperties() {
        if (this.mesh) {
            // Update material properties
            if (this.material.uniforms) {
                this.material.uniforms.glowIntensity.value = this.glowIntensity;
                this.material.uniforms.displacementIntensity.value = this.displacementIntensity;
            } else {
                // Fallback for basic material
                this.material.emissiveIntensity = this.glowIntensity;
            }
            
            // Update scale
            this.group.scale.set(this.scaleFactor, this.scaleFactor, this.scaleFactor);
        }
    }
    
    update(deltaTime) {
        if (this.mesh && this.material.uniforms) {
            // Update shader time uniform
            this.material.uniforms.time.value += deltaTime;
        }
        
        // Apply rotation
        if (this.group) {
            this.group.rotation.x += this.rotationSpeed.x;
            this.group.rotation.y += this.rotationSpeed.y;
            this.group.rotation.z += this.rotationSpeed.z;
        }
    }
    
    // Public methods to control sphere properties
    
    setRotationSpeed(x, y, z) {
        this.rotationSpeed.x = x;
        this.rotationSpeed.y = y;
        this.rotationSpeed.z = z;
    }
    
    setGlowIntensity(intensity) {
        this.glowIntensity = Math.max(0.1, Math.min(2.0, intensity));
        this.updateProperties();
    }
    
    setScale(factor) {
        this.scaleFactor = Math.max(0.5, Math.min(3.0, factor));
        this.updateProperties();
    }
    
    setDisplacementIntensity(intensity) {
        this.displacementIntensity = Math.max(0.0, Math.min(1.0, intensity));
        this.updateProperties();
    }
    
    // Gesture mapping methods
    
    updateFromHandDistance(distance) {
        // Map distance (10-50 cm) to scale (0.5-2.0)
        const scale = mapRange(distance, 10, 50, 0.5, 2.0);
        this.setScale(scale);
    }
    
    updateFromHandRotation(rotation) {
        // Map rotation to rotation speed
        const speedFactor = mapRange(rotation, -180, 180, -2.0, 2.0);
        this.setRotationSpeed(
            0.001 * speedFactor,
            0.002 * speedFactor,
            0.0005 * speedFactor
        );
    }
    
    updateFromHandOpenness(openness) {
        // Map openness (0-1) to glow intensity (0.2-1.5)
        const glow = mapRange(openness, 0, 1, 0.2, 1.5);
        this.setGlowIntensity(glow);
    }
    
    dispose() {
        if (this.geometry) {
            this.geometry.dispose();
        }
        
        if (this.material) {
            this.material.dispose();
        }
    }
}

export { QuantumBlotchSphere };