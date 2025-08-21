import { QuantumBlotchSphere } from './sphere.js';
import { GestureController } from './gestures.js';

// Application state
let scene, camera, renderer;
let quantumSphere;
let gestureController;
let clock = new THREE.Clock();
let animationId;

// DOM elements
let loadingElement, permissionElement, startButton;

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM content loaded');
    loadingElement = document.getElementById('loading');
    permissionElement = document.getElementById('permission');
    startButton = document.getElementById('startButton');
    
    console.log('DOM elements:', { loadingElement, permissionElement, startButton });
    
    init();
});

async function init() {
    console.log('Initializing application');
    try {
        // Set up Three.js scene
        setupScene();
        
        // Set up event listeners
        setupEventListeners();
        
        // Show permission screen
        showPermissionScreen();
        console.log('Application initialized successfully');
    } catch (error) {
        console.error('Error initializing application:', error);
        if (loadingElement) {
            loadingElement.querySelector('p').textContent = 'Initialization Error: ' + error.message;
        }
    }
}

function setupScene() {
    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000022);
    scene.fog = new THREE.Fog(0x000022, 10, 20);
    
    // Create camera
    camera = new THREE.PerspectiveCamera(
        75, 
        window.innerWidth / window.innerHeight, 
        0.1, 
        1000
    );
    camera.position.z = 5;
    
    // Create renderer
    const canvas = document.getElementById('renderCanvas');
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 1);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);
    
    // Handle window resize
    window.addEventListener('resize', onWindowResize);
}

function setupEventListeners() {
    if (startButton) {
        startButton.addEventListener('click', function(event) {
            console.log('Start button clicked');
            event.preventDefault();
            startExperience();
        });
    } else {
        console.error('Start button not found');
    }
}

function showPermissionScreen() {
    // Hide loading screen and show permission screen
    if (loadingElement) {
        loadingElement.classList.remove('visible');
        loadingElement.classList.add('hidden');
    }
    if (permissionElement) {
        permissionElement.classList.remove('hidden');
    }
}

function hidePermissionScreen() {
    if (permissionElement) {
        permissionElement.classList.add('hidden');
        permissionElement.style.opacity = '0';
        permissionElement.style.pointerEvents = 'none';
    }
}

async function startExperience() {
    console.log('Start experience called');
    hidePermissionScreen();
    
    // Show loading screen
    if (loadingElement) {
        loadingElement.classList.remove('hidden');
        loadingElement.classList.add('visible');
    }
    
    try {
        console.log('Initializing gesture controller');
        // Initialize gesture controller
        gestureController = new GestureController();
        console.log('Gesture controller created:', gestureController);
        
        console.log('Requesting camera access');
        // Request camera access
        const cameraStarted = await gestureController.startCamera();
        console.log('Camera started:', cameraStarted);
        if (!cameraStarted) {
            throw new Error('Failed to access camera');
        }
        
        console.log('Initializing quantum sphere');
        // Initialize quantum sphere
        quantumSphere = new QuantumBlotchSphere();
        scene.add(quantumSphere.group);
        
        // Set up gesture callback
        gestureController.setOnGestureUpdate((gestureData) => {
            if (quantumSphere) {
                quantumSphere.updateFromHandDistance(gestureData.distance * 100); // Convert to cm
                quantumSphere.updateFromHandRotation(gestureData.rotation);
                quantumSphere.updateFromHandOpenness(gestureData.openness);
            }
        });
        
        // Hide loading screen
        if (loadingElement) {
            loadingElement.classList.remove('visible');
            loadingElement.classList.add('hidden');
        }
        
        console.log('Starting animation loop');
        // Start animation loop
        animate();
    } catch (error) {
        console.error('Error starting experience:', error);
        if (loadingElement) {
            loadingElement.querySelector('p').textContent = 'Error: ' + error.message;
        }
    }
}

function onWindowResize() {
    // Update camera aspect ratio
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    
    // Update renderer size
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    animationId = requestAnimationFrame(animate);
    
    // Calculate delta time for smooth animation
    const deltaTime = Math.min(clock.getDelta(), 0.1); // Cap at 100ms
    
    // Update quantum sphere
    if (quantumSphere) {
        quantumSphere.update(deltaTime);
    }
    
    // Render scene
    renderer.render(scene, camera);
}

// Clean up resources when page is unloaded
window.addEventListener('beforeunload', () => {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    if (quantumSphere) {
        quantumSphere.dispose();
    }
    
    if (gestureController) {
        gestureController.dispose();
    }
    
    if (renderer) {
        renderer.dispose();
    }
});