import React from 'react';
import { Canvas } from '@react-three/fiber';
import { MapControls, Grid } from '@react-three/drei';
// @ts-ignore
import CityMap from './CityMap';
// @ts-ignore
import Markers from './Markers';
import * as THREE from 'three';
import { useLoader } from '@react-three/fiber';

interface MapSceneProps {
    markers: any[];
    setMarkers: (markers: any, options?: { skipHistory?: boolean }) => void;
    activeTool: string | null;
    activeUnit: string;
    visibleUnits: string[];
    showGrid: boolean;
    customMapUrl: string | null;
    isMainMap: boolean;
}

interface InteractiveMapProps {
    onPointerDown: (e: any) => void;
    onPointerMove: (e: any) => void;
    onPointerUp: (e: any) => void;
    onDoubleClick: (e: any) => void;
}

// Invisible plane to catch clicks when no map is loaded in a custom section
const EmptyGridPlane: React.FC<InteractiveMapProps> = ({ onPointerDown, onPointerMove, onPointerUp, onDoubleClick }) => {
    return (
        <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0, 0]}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onDoubleClick={onDoubleClick}
        >
            <planeGeometry args={[10000, 10000]} />
            <meshBasicMaterial visible={false} />
        </mesh>
    );
};

// Sub-component to load and display the 2D texture
const CustomMapPlane: React.FC<InteractiveMapProps & { url: string }> = ({ url, onPointerDown, onPointerMove, onPointerUp, onDoubleClick }) => {
    const texture = useLoader(THREE.TextureLoader, url);
    // Determine aspect ratio to scale the plane
    const aspect = texture.image.width / texture.image.height;
    const planeWidth = 2000;
    const planeHeight = planeWidth / aspect;

    return (
        <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0, 0]}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onDoubleClick={onDoubleClick}
        >
            <planeGeometry args={[planeWidth, planeHeight]} />
            <meshBasicMaterial map={texture} side={THREE.DoubleSide} />
        </mesh>
    );
};

// @ts-ignore
const MapScene: React.FC<MapSceneProps> = ({ markers, setMarkers, activeTool, activeUnit, visibleUnits, showGrid, customMapUrl, isMainMap }) => {
    const [drawingId, setDrawingId] = React.useState<string | null>(null);
    const [selectedMarkerId, setSelectedMarkerId] = React.useState<string | null>(null);
    const [transformMode, setTransformMode] = React.useState<'translate' | 'rotate' | 'scale'>('scale');

    // Filter markers based on which units are currently visible
    const filteredMarkers = markers.filter(m => visibleUnits.includes(m.unit));

    // Keyboard controls for Blender-like transform gizmos
    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (activeTool !== 'Block' || !selectedMarkerId) return;
            if (e.key.toLowerCase() === 't' || e.key.toLowerCase() === 'g') setTransformMode('translate');
            if (e.key.toLowerCase() === 'r') setTransformMode('rotate');
            if (e.key.toLowerCase() === 's') setTransformMode('scale');
            if (e.key === 'Escape') setSelectedMarkerId(null);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeTool, selectedMarkerId]);

    // Cleanup drawing state if tool changes
    React.useEffect(() => {
        if (drawingId && activeTool !== 'Skizze' && activeTool !== 'Zone') {
            if (activeTool !== 'Zone') {
                // Remove the trailing cursor point if switching off Zone prematurely
                setMarkers((prev: any[]) => prev.map(m => {
                    if (m.id === drawingId && m.type === 'Zone') {
                        return { ...m, points: m.points.slice(0, -1) };
                    }
                    return m;
                }), { skipHistory: true });
            }
            setDrawingId(null);
        }
    }, [activeTool, drawingId, setMarkers]);

    const handlePointerDown = (e: any) => {
        if (!activeTool || activeTool === 'Kamera') return;
        e.stopPropagation();

        if (activeTool === 'Skizze') {
            const id = Date.now().toString(36) + Math.random().toString(36).substring(2);
            setDrawingId(id);
            setMarkers((prev: any[]) => [...prev, {
                id,
                position: [e.point.x, e.point.y + 0.1, e.point.z],
                type: 'Skizze',
                unit: activeUnit,
                points: [[e.point.x, e.point.y + 0.1, e.point.z]]
            }]);
        } else if (activeTool === 'Zone') {
            if (!drawingId) { // Start new Zone
                const id = Date.now().toString(36) + Math.random().toString(36).substring(2);
                setDrawingId(id);
                setMarkers((prev: any[]) => [...prev, {
                    id,
                    position: [e.point.x, e.point.y + 0.1, e.point.z],
                    type: 'Zone',
                    unit: activeUnit,
                    points: [
                        [e.point.x, e.point.y + 0.1, e.point.z], // First anchor point
                        [e.point.x, e.point.y + 0.1, e.point.z]  // Cursor preview point
                    ]
                }]);
            } else { // Add point to existing Zone
                setMarkers((prev: any[]) => prev.map(m => {
                    if (m.id === drawingId) {
                        const newPts = [...m.points];
                        newPts[newPts.length - 1] = [e.point.x, e.point.y + 0.1, e.point.z]; // Solidify cursor
                        newPts.push([e.point.x, e.point.y + 0.1, e.point.z]); // Add new cursor
                        return { ...m, points: newPts };
                    }
                    return m;
                }));
            }
        } else if (activeTool === 'Block') {
            if (selectedMarkerId) {
                // Return gracefully instead of spawning a new block!
                // This ensures clicking the TransformControls scale/move arrows won't accidentally spawn blocks underneath.
                // The user must press ESC to deselect and place another block.
                return;
            }
            // Spawn a standard 2x2x2 cube and select it immediately
            const id = Date.now().toString(36) + Math.random().toString(36).substring(2);
            setMarkers((prev: any[]) => [...prev, {
                id,
                position: [e.point.x, e.point.y + 1, e.point.z], // Place center 1 meter up so it sits on ground
                scale: [2, 2, 2],
                rotation: [0, 0, 0],
                type: 'Block',
                unit: activeUnit,
            }]);
            setSelectedMarkerId(id);
        } else {
            // Standard marker placement
            setMarkers((prev: any[]) => [...prev, {
                id: Date.now().toString(36) + Math.random().toString(36).substring(2),
                position: [e.point.x, e.point.y + 1, e.point.z],
                type: activeTool,
                unit: activeUnit
            }]);
        }
    };

    const handlePointerMove = (e: any) => {
        if (!drawingId) return;

        if (activeTool === 'Skizze') {
            setMarkers((prev: any[]) => prev.map(m => {
                if (m.id === drawingId) {
                    return { ...m, points: [...m.points, [e.point.x, e.point.y + 0.1, e.point.z]] };
                }
                return m;
            }), { skipHistory: true });
        } else if (activeTool === 'Zone') {
            setMarkers((prev: any[]) => prev.map(m => {
                if (m.id === drawingId) {
                    const newPts = [...m.points];
                    newPts[newPts.length - 1] = [e.point.x, e.point.y + 0.1, e.point.z]; // Update cursor
                    return { ...m, points: newPts };
                }
                return m;
            }), { skipHistory: true });
        }
    };

    const handlePointerUp = () => {
        if (activeTool === 'Skizze' && drawingId) {
            setDrawingId(null); // Finish Skizze on mouse release
        }
    };

    const handleDoubleClick = (e: any) => {
        if (activeTool === 'Zone' && drawingId) {
            e.stopPropagation();
            setMarkers((prev: any[]) => prev.map(m => {
                if (m.id === drawingId) {
                    const newPts = m.points.slice(0, -1); // Remove cursor point
                    return { ...m, points: newPts };
                }
                return m;
            }), { skipHistory: true });
            setDrawingId(null);
        }
    };

    return (
        <div className="absolute top-0 left-0 w-full h-full z-0 bg-tactical-900">
            <Canvas
                camera={{ position: [0, 50, 50], fov: 60 }}
                gl={{ antialias: true }}
            >
                <color attach="background" args={['#0a0a0c']} />
                <fog attach="fog" args={['#0a0a0c', 100, 2500]} />

                {showGrid && (
                    <Grid
                        position={[0, -0.5, 0]}
                        args={[10000, 10000]}
                        cellSize={10}
                        cellThickness={0.5}
                        cellColor="#00f0ff"
                        sectionSize={100}
                        sectionThickness={1}
                        sectionColor="#0050ff"
                        fadeDistance={3000}
                        fadeStrength={1}
                    />
                )}

                <ambientLight intensity={1.5} />
                <directionalLight
                    position={[100, 200, 50]}
                    intensity={2.0}
                />

                {isMainMap ? (
                    <React.Suspense fallback={null}>
                        <CityMap
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onDoubleClick={handleDoubleClick}
                        />
                    </React.Suspense>
                ) : customMapUrl ? (
                    <React.Suspense fallback={null}>
                        <CustomMapPlane
                            url={customMapUrl}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onDoubleClick={handleDoubleClick}
                        />
                    </React.Suspense>
                ) : (
                    <EmptyGridPlane
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onDoubleClick={handleDoubleClick}
                    />
                )}

                <Markers
                    markers={filteredMarkers}
                    activeUnit={activeUnit}
                    activeTool={activeTool}
                    selectedMarkerId={selectedMarkerId}
                    transformMode={transformMode}
                    onMarkerSelect={(id: string) => setSelectedMarkerId(id)}
                    onMarkerUpdate={(id: string, updates: any) => {
                        setMarkers((prev: any[]) => prev.map(m => m.id === id ? { ...m, ...updates } : m));
                    }}
                />

                <MapControls
                    enabled={activeTool !== 'Skizze' && activeTool !== 'Zone' && activeTool !== 'Block'}
                    enableDamping
                    dampingFactor={0.05}
                    maxPolarAngle={Math.PI / 2 - 0.05} // Prevent camera going below ground
                    minDistance={2}
                    maxDistance={3000}
                    panSpeed={1.5}
                    zoomSpeed={1.2}
                />
            </Canvas>
        </div>
    );
};

export default MapScene;
