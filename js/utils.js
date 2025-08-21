// Utility functions for the Quantum Blotch Sphere application

/**
 * Maps a value from one range to another
 * @param {number} value - The value to map
 * @param {number} inMin - Input range minimum
 * @param {number} inMax - Input range maximum
 * @param {number} outMin - Output range minimum
 * @param {number} outMax - Output range maximum
 * @returns {number} Mapped value
 */
function mapRange(value, inMin, inMax, outMin, outMax) {
    return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
}

/**
 * Clamps a value between a minimum and maximum
 * @param {number} value - The value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * Throttles a function to limit how often it can be called
 * @param {Function} func - The function to throttle
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, delay) {
    let timeoutId;
    let lastExecTime = 0;
    
    return function (...args) {
        const currentTime = Date.now();
        
        if (currentTime - lastExecTime > delay) {
            func.apply(this, args);
            lastExecTime = currentTime;
        } else {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                func.apply(this, args);
                lastExecTime = Date.now();
            }, delay - (currentTime - lastExecTime));
        }
    };
}

/**
 * Generates a pseudo-random number based on a seed
 * @param {number} seed - Seed value
 * @returns {number} Pseudo-random number between 0 and 1
 */
function seededRandom(seed) {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
}

/**
 * Simple 2D noise function for procedural effects
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @returns {number} Noise value between -1 and 1
 */
function noise(x, y) {
    // Simple implementation of value noise
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    
    x -= Math.floor(x);
    y -= Math.floor(y);
    
    // Fade curves for interpolation
    const u = x * x * x * (x * (x * 6 - 15) + 10);
    const v = y * y * y * (y * (y * 6 - 15) + 10);
    
    return Math.sin(x * 10) * Math.cos(y * 10) * 0.5;
}

/**
 * Creates a shader material with the specified vertex and fragment shaders
 * @param {string} vertexShader - Vertex shader source
 * @param {string} fragmentShader - Fragment shader source
 * @returns {THREE.ShaderMaterial} Shader material
 */
function createShaderMaterial(vertexShader, fragmentShader) {
    return new THREE.ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        uniforms: {
            time: { value: 0 },
            resolution: { value: new THREE.Vector2() },
            glowIntensity: { value: 1.0 },
            displacementIntensity: { value: 0.5 }
        },
        transparent: true,
        wireframe: false
    });
}

/**
 * Loads a shader file and returns its content
 * @param {string} url - URL of the shader file
 * @returns {Promise<string>} Promise that resolves with shader content
 */
async function loadShader(url) {
    const response = await fetch(url);
    return await response.text();
}

// Export functions for use in other modules
export { 
    mapRange, 
    clamp, 
    throttle, 
    seededRandom, 
    noise, 
    createShaderMaterial, 
    loadShader 
};