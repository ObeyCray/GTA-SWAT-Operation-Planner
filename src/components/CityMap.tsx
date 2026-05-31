import React, { useRef, useState, useEffect } from 'react';
// @ts-ignore
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader';
import * as THREE from 'three';

interface CityMapProps {
    onPointerDown: (e: any) => void;
    onPointerMove: (e: any) => void;
    onPointerUp: (e: any) => void;
    onDoubleClick: (e: any) => void;
}

const CityMap: React.FC<CityMapProps> = ({ onPointerDown, onPointerMove, onPointerUp, onDoubleClick }) => {
    const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
    const [error, setError] = useState<string | null>(null);
    const meshRef = useRef<THREE.Mesh>(null);

    useEffect(() => {
        console.log("Starting STL Map Load...");
        const loader = new STLLoader();

        loader.load(
            '/map/gta_v_map.stl',
            (loadedGeometry: THREE.BufferGeometry) => {
                console.log("STL Loaded Successfully!");
                loadedGeometry.center();
                loadedGeometry.computeVertexNormals();
                setGeometry(loadedGeometry);
            },
            (xhr: ProgressEvent) => {
                // Log progress
                console.log(`Map Load Progress: ${(xhr.loaded / xhr.total) * 100}%`);
            },
            (err: unknown) => {
                console.error("Error loading STL map file:", err);
                setError(String(err));
            }
        );
    }, []);

    if (error) {
        return (
            <mesh position={[0, 0, 0]}>
                <boxGeometry args={[100, 100, 100]} />
                <meshBasicMaterial color="red" />
            </mesh>
        );
    }

    if (!geometry) {
        // Return a loading placeholder so React doesn't crash during suspense
        return null; // Or a simple spinning cube
    }

    if (!geometry) {
        // Return a loading placeholder so React doesn't crash during suspense
        return null; // Or a simple spinning cube
    }

    return (
        <group>
            {/* 
        The STL map model. We scale it up/down as needed. 
        Adjust rotation if the STL loads sideways. 
      */}
            <mesh
                ref={meshRef}
                geometry={geometry}
                rotation={[-Math.PI / 2, 0, 0]} // Rotate STL because often Z is up in CAD
                scale={[10, 10, 10]} // Increased scale further for detail
                receiveShadow
                castShadow
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onDoubleClick={onDoubleClick}
            >
                <meshStandardMaterial
                    color="#2c3038"
                    metalness={0.3}
                    roughness={0.6}
                    wireframe={false}
                />
            </mesh>

            {/* 
        Optional: wireframe overlay for a cool tactical grid look 
      */}
            <mesh
                geometry={geometry}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[10, 10, 10]}
            >
                <meshBasicMaterial
                    color="#00f0ff"
                    wireframe
                    transparent
                    opacity={0.15}
                    depthWrite={false}
                />
            </mesh>
        </group>
    );
};

export default CityMap;
