import React from 'react';
import { Html, Line, TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import { Crosshair, ShieldAlert, Target, MapPin, Skull, AlertTriangle, Car, Route, UserX } from 'lucide-react';

interface MarkerProps {
    markers: any[];
    activeUnit?: string;
    activeTool?: string | null;
    selectedMarkerId?: string | null;
    transformMode?: 'translate' | 'rotate' | 'scale';
    onMarkerUpdate?: (id: string, updates: any) => void;
    onMarkerSelect?: (id: string) => void;
}

const getIconForType = (type: string) => {
    switch (type) {
        case 'Entrance': return <Target className="text-tactical-accent w-5 h-5" />;
        case 'TV': return <UserX className="text-tactical-warning w-5 h-5" />;
        case 'Danger': return <AlertTriangle className="text-tactical-warning w-5 h-5" />;
        case 'Car': return <Car className="text-purple-400 w-5 h-5" />;
        case 'Path': return <Route className="text-tactical-success w-5 h-5" />;
        case 'Breach': return <Crosshair className="text-tactical-warning w-5 h-5" />;
        case 'Hostage': return <ShieldAlert className="text-tactical-success w-5 h-5" />;
        case 'Sniper': return <Target className="text-green-400 w-5 h-5" />;
        case 'Suspect': return <Skull className="text-tactical-warning w-5 h-5" />;
        default: return <MapPin className="text-gray-300 w-5 h-5" />;
    }
};

const getUnitColor = (unit: string) => {
    const numMatch = unit.match(/\d+/);
    const num = numMatch ? parseInt(numMatch[0]) : 1;
    switch (num % 5) {
        case 1: return '#00ff66'; // Green
        case 2: return '#3b82f6'; // Blue
        case 3: return '#c084fc'; // Purple
        case 4: return '#facc15'; // Yellow
        case 0: return '#ff2d55'; // Red
        default: return '#ffffff';
    }
};

const getColorForType = (type: string, unit: string) => {
    if (type === 'Path') return getUnitColor(unit);

    switch (type) {
        case 'Entrance': return '#00f0ff';
        case 'TV': return '#ff2d55';
        case 'Danger': return '#facc15';
        case 'Car': return '#c084fc';
        case 'Breach': return '#ff2d55';
        case 'Hostage': return '#00ff66';
        case 'Sniper': return '#4ade80';
        case 'Suspect': return '#ff2d55';
        default: return '#ffffff';
    }
};

const BlockMarker = ({ marker, isSelected, activeTool, transformMode, onMarkerSelect, onMarkerUpdate }: any) => {
    const meshRef = React.useRef<THREE.Mesh>(null);
    const controlsRef = React.useRef<any>(null);
    const pos = marker.position || [0, 0, 0];
    const scale = marker.scale || [2, 2, 2];
    const rot = marker.rotation || [0, 0, 0];

    React.useEffect(() => {
        const controls = controlsRef.current;
        if (!controls) return;

        const callback = (e: any) => {
            // e.value is true when dragging starts, false when it ends.
            // When drag ends, we save the new transforms.
            if (!e.value && meshRef.current) {
                const obj = meshRef.current;
                onMarkerUpdate?.(marker.id, {
                    position: [obj.position.x, obj.position.y, obj.position.z],
                    rotation: [obj.rotation.x, obj.rotation.y, obj.rotation.z],
                    scale: [obj.scale.x, obj.scale.y, obj.scale.z]
                });
            }
        };

        controls.addEventListener('dragging-changed', callback);
        return () => controls.removeEventListener('dragging-changed', callback);
    }, [isSelected, transformMode, marker.id, onMarkerUpdate]);

    const mesh = (
        <mesh
            ref={meshRef}
            position={pos}
            scale={scale}
            rotation={rot}
            onClick={(e) => {
                if (activeTool === 'Block') {
                    e.stopPropagation();
                    onMarkerSelect?.(marker.id);
                }
            }}
        >
            <boxGeometry args={[1, 1, 1]} />
            <group>
                <meshStandardMaterial
                    color={getUnitColor(marker.unit)}
                    transparent
                    opacity={0.8}
                />
            </group>
            <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(1, 1, 1)]} />
                <lineBasicMaterial color={isSelected ? "#ffffff" : getUnitColor(marker.unit)} />
            </lineSegments>
        </mesh>
    );

    if (isSelected) {
        return (
            <TransformControls
                ref={controlsRef}
                mode={transformMode}
                translationSnap={1}
                scaleSnap={1}
                rotationSnap={Math.PI / 8}
            >
                {mesh}
            </TransformControls>
        );
    }
    return mesh;
};

const Markers: React.FC<MarkerProps> = ({ markers, activeTool, selectedMarkerId, transformMode = 'scale', onMarkerUpdate, onMarkerSelect }) => {
    // Group markers by unit to draw separate paths
    const unitsInUse = Array.from(new Set(markers.map(m => m.unit)));

    return (
        <group>
            {/* Draw Path Lines for each unit */}
            {unitsInUse.map((unit: any) => {
                const pathMarkers = markers.filter(m => m.type === 'Path' && m.unit === unit);
                if (pathMarkers.length < 2) return null;

                const pathPoints = pathMarkers.map(m => new THREE.Vector3(m.position[0], m.position[1] + 1, m.position[2]));

                return (
                    <Line
                        key={`path-${unit}`}
                        points={pathPoints}
                        color={getUnitColor(unit)}
                        lineWidth={3}
                        dashed={true}
                        dashSize={2}
                        dashScale={0.5}
                        transparent
                        opacity={1.0}
                    />
                );
            })}

            {markers.map((marker) => {
                if (marker.type === 'Skizze') {
                    const points = marker.points.map((p: any) => new THREE.Vector3(p[0], p[1], p[2]));
                    return (
                        <Line
                            key={marker.id}
                            points={points}
                            color={getUnitColor(marker.unit)}
                            lineWidth={4}
                            transparent
                            opacity={0.8}
                        />
                    );
                }

                if (marker.type === 'Zone') {
                    const points = marker.points.map((p: any) => new THREE.Vector3(p[0], p[1], p[2]));
                    const shape = new THREE.Shape();
                    if (marker.points.length > 0) {
                        shape.moveTo(marker.points[0][0], -marker.points[0][2]);
                        for (let i = 1; i < marker.points.length; i++) {
                            shape.lineTo(marker.points[i][0], -marker.points[i][2]);
                        }
                    }

                    return (
                        <group key={marker.id}>
                            <Line
                                points={points}
                                color={getUnitColor(marker.unit)}
                                lineWidth={3}
                                dashed={true}
                                dashSize={2}
                                dashScale={0.5}
                            />
                            {marker.points.length > 2 && (
                                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, marker.points[0][1], 0]}>
                                    <shapeGeometry args={[shape]} />
                                    <meshBasicMaterial color={getUnitColor(marker.unit)} opacity={0.3} transparent depthWrite={false} side={THREE.DoubleSide} />
                                </mesh>
                            )}
                        </group>
                    );
                }

                if (marker.type === 'Block') {
                    return (
                        <BlockMarker
                            key={marker.id}
                            marker={marker}
                            isSelected={selectedMarkerId === marker.id && activeTool === 'Block'}
                            activeTool={activeTool}
                            transformMode={transformMode}
                            onMarkerSelect={onMarkerSelect}
                            onMarkerUpdate={onMarkerUpdate}
                        />
                    );
                }

                const isPath = marker.type === 'Path';
                const baseOpacity = 1.0;

                return (
                    <group key={marker.id} position={marker.position}>
                        {/* Aesthetic pulsing physical marker (smaller for Path) */}
                        <mesh position={[0, isPath ? 1 : 2, 0]}>
                            <sphereGeometry args={[isPath ? 0.8 : 1.5, 16, 16]} />
                            <meshBasicMaterial color={getColorForType(marker.type, marker.unit)} transparent opacity={baseOpacity} />
                        </mesh>

                        {/* Pillar pointing down (skip for Path to reduce clutter) */}
                        {!isPath && (
                            <mesh position={[0, 1, 0]}>
                                <cylinderGeometry args={[0.2, 0.2, 2, 8]} />
                                <meshBasicMaterial color={getColorForType(marker.type, marker.unit)} transparent opacity={0.6} />
                            </mesh>
                        )}

                        {/* Tactical Glowing Ground Ring */}
                        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
                            <ringGeometry args={[isPath ? 0.8 : 1.5, isPath ? 1.2 : 2, 32]} />
                            <meshBasicMaterial color={getColorForType(marker.type, marker.unit)} transparent opacity={0.8} />
                        </mesh>

                        {/* HTML Overlay Label (Skip for Path points as requested) */}
                        {!isPath && (
                            <Html position={[0, 4, 0]} center transform sprite zIndexRange={[100, 0]}>
                                <div className={`
                glass-panel px-3 py-1.5 rounded flex flex-col items-center gap-1 cursor-pointer
                transition-all hover:scale-105 hover:bg-tactical-700 opacity-100
                `}>
                                    <div className="flex items-center gap-2">
                                        {getIconForType(marker.type)}
                                        <span className="font-mono text-sm font-bold tracking-wider uppercase text-white neon-text">
                                            {marker.type}
                                        </span>
                                    </div>
                                    <span className="font-mono text-[10px] text-tactical-400">
                                        LOC: {marker.position[0].toFixed(1)}, {marker.position[2].toFixed(1)}
                                    </span>
                                </div>
                            </Html>
                        )}
                    </group>
                );
            })}
        </group>
    );
};

export default Markers;
