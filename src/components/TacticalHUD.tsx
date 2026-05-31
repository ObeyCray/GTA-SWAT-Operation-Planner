import React from 'react';
import { Target, ShieldAlert, MousePointer2, Settings, Download, AlertTriangle, Car, Route, Users, Grid3X3, Trash2, Plus, UserX, X, PenTool, Square, Box } from 'lucide-react';

interface TacticalHUDProps {
    activeTool: string | null;
    setActiveTool: (tool: string | null) => void;
    markers: any[];
    setMarkers: (markers: any[], options?: { skipHistory?: boolean }) => void;
    activeUnit: string;
    setActiveUnit: (unit: string) => void;
    availableUnits: string[];
    setAvailableUnits: (units: string[]) => void;
    visibleUnits: string[];
    setVisibleUnits: (units: string[]) => void;
    showGrid: boolean;
    setShowGrid: (show: boolean) => void;
    sections: any[];
    setSections: React.Dispatch<React.SetStateAction<any[]>>;
    activeSectionId: string;
    setActiveSectionId: (id: string) => void;
    activeSection: any;
}

const TacticalHUD: React.FC<TacticalHUDProps> = ({
    activeTool, setActiveTool, markers, setMarkers,
    activeUnit, setActiveUnit,
    availableUnits, setAvailableUnits,
    visibleUnits, setVisibleUnits,
    showGrid, setShowGrid,
    sections, setSections,
    activeSectionId, setActiveSectionId,
    activeSection
}) => {
    // ... existing interface and function declaration replaced above ...
    const tools = [
        { id: 'Entrance', icon: Target, color: 'text-tactical-accent', label: 'Eingang' },
        { id: 'TV', icon: UserX, color: 'text-red-500', label: 'TV\'s' },
        { id: 'Danger', icon: AlertTriangle, color: 'text-tactical-warning', label: 'Gefahren' },
        { id: 'Car', icon: Car, color: 'text-purple-400', label: 'Auto' },
        { id: 'Path', icon: Route, color: 'text-tactical-success', label: 'Weg' },
        { id: 'Zone', icon: Square, color: 'text-blue-400', label: 'Zone' },
        { id: 'Skizze', icon: PenTool, color: 'text-orange-400', label: 'Skizze' },
        { id: 'Block', icon: Box, color: 'text-gray-300', label: 'Block' },
    ];
    return (
        <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">

            {/* Top Bar */}
            <div className="flex justify-between items-start pointer-events-auto">
                <div className="flex items-center gap-2">
                    <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
                        <div className="w-10 h-10 bg-tactical-900 rounded border border-tactical-700 flex items-center justify-center">
                            <ShieldAlert className="text-tactical-accent w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="font-mono text-xl font-bold tracking-widest text-white uppercase neon-text">
                                LSPD / SWAT
                            </h1>
                            <p className="text-xs text-tactical-accent font-mono tracking-widest opacity-80 uppercase">
                                Tactical Op Viewer
                            </p>
                        </div>
                    </div>

                    {/* Section Manager Tabs */}
                    <div className="glass-panel p-2 rounded-xl flex gap-1 h-full items-center ml-2">
                        {sections.map(sec => (
                            <button
                                key={sec.id}
                                onClick={() => setActiveSectionId(sec.id)}
                                className={`px-4 py-2 font-mono text-sm uppercase tracking-wider rounded transition-all flex items-center gap-2 ${activeSectionId === sec.id
                                    ? 'bg-tactical-accent/20 text-tactical-accent border border-tactical-accent/50 shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                                    : 'hover:bg-tactical-800 text-gray-500 hover:text-gray-300'
                                    }`}
                            >
                                {sec.name}
                            </button>
                        ))}
                        <button
                            onClick={() => {
                                const newId = `sec_${Date.now()}`;
                                setSections([...sections, {
                                    id: newId,
                                    name: `Abschnitt ${sections.length}`,
                                    mapUrl: null,
                                    markers: []
                                }]);
                                setActiveSectionId(newId);
                            }}
                            className="p-2 rounded bg-tactical-800 text-gray-400 hover:text-white hover:bg-tactical-700 transition ml-2 flex items-center gap-1"
                            title="Neuen Abschnitt (Karte) hinzufügen"
                        >
                            <Plus className="w-4 h-4" /> <span className="text-xs font-mono">Abschnitt</span>
                        </button>
                    </div>
                </div>

                <div className="glass-panel p-2 rounded-xl flex gap-2">
                    {/* Unit Toggles */}
                    <div className="flex border-r border-tactical-700/50 pr-2 mr-2 items-center gap-1">
                        {availableUnits.map(unit => {
                            const isActive = activeUnit === unit;
                            const isVisible = visibleUnits.includes(unit);

                            return (
                                <div key={unit} className="flex group relative items-stretch">
                                    <button
                                        onClick={() => {
                                            if (isActive) {
                                                // Clicked active unit -> hide it and deactivate
                                                const newVis = visibleUnits.filter(u => u !== unit);
                                                setVisibleUnits(newVis);
                                                setActiveUnit(newVis.length > 0 ? newVis[0] : '');
                                            } else {
                                                // Clicked inactive unit -> make it active & visible
                                                setActiveUnit(unit);
                                                if (!isVisible) {
                                                    setVisibleUnits([...visibleUnits, unit]);
                                                }
                                            }
                                        }}
                                        className={`px-3 py-1.5 text-xs font-mono transition flex items-center gap-2 
                                            ${availableUnits.length > 1 ? 'rounded-l' : 'rounded'}
                                            ${isActive
                                                ? 'bg-tactical-accent/40 text-white border border-tactical-accent shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                                                : isVisible
                                                    ? 'bg-tactical-accent/10 text-tactical-accent border border-tactical-accent/30'
                                                    : 'bg-tactical-800 text-gray-500 hover:bg-tactical-700'
                                            }`}
                                    >
                                        <Users className="w-3 h-3" />
                                        {unit}
                                    </button>

                                    {availableUnits.length > 1 && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const newVis = visibleUnits.filter(u => u !== unit);
                                                const newAvail = availableUnits.filter(u => u !== unit);
                                                setVisibleUnits(newVis);
                                                setAvailableUnits(newAvail);
                                                if (isActive) {
                                                    setActiveUnit(newAvail[0]);
                                                }
                                                // Remove all markers for this unit
                                                setMarkers(markers.filter(m => m.unit !== unit));
                                            }}
                                            className={`px-1.5 transition flex items-center justify-center rounded-r border-l border-tactical-700/50 
                                            ${isActive ? 'bg-tactical-accent/40 text-white hover:bg-tactical-warning' : 'bg-tactical-800/80 text-gray-500 hover:text-white hover:bg-tactical-warning'}
                                            opacity-0 group-hover:opacity-100`}
                                            title="Einheit löschen"
                                        >
                                            <X className="w-3 h-3 cursor-pointer pointer-events-auto" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                        <button
                            onClick={() => {
                                const newUnit = `Einheit ${availableUnits.length + 1}`;
                                setAvailableUnits([...availableUnits, newUnit]);
                                setVisibleUnits([...visibleUnits, newUnit]);
                                setActiveUnit(newUnit);
                            }}
                            className="p-1.5 rounded bg-tactical-800 text-gray-400 hover:text-white hover:bg-tactical-700 transition"
                            title="Einheit hinzufügen"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>

                    <button
                        onClick={() => setShowGrid(!showGrid)}
                        className={`p-2 rounded transition ${showGrid ? 'bg-tactical-accent/20 text-tactical-accent' : 'hover:bg-tactical-700 text-gray-400 hover:text-white'}`}
                        title="Toggle Tactical Grid"
                    >
                        <Grid3X3 className="w-5 h-5" />
                    </button>

                    {activeSectionId !== 'main' && !activeSection.mapUrl && (
                        <label className="p-2 hover:bg-tactical-700 rounded transition text-tactical-accent bg-tactical-accent/10 border border-tactical-accent/30 hover:text-white cursor-pointer flex items-center gap-2" title="2D Karte für diesen Abschnitt hochladen">
                            <Download className="w-4 h-4" />
                            <span className="text-xs font-mono">Karte Upload</span>
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const url = URL.createObjectURL(file);
                                        setSections(sections.map(s => s.id === activeSectionId ? { ...s, mapUrl: url } : s));
                                    }
                                }}
                            />
                        </label>
                    )}

                    <button className="p-2 hover:bg-tactical-700 rounded transition text-gray-400 hover:text-white">
                        <Settings className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Sidebars and Bottom area */}
            <div className="flex justify-between items-end flex-1 mt-6">

                {/* Left Sidebar - Plan Steps */}
                <div className="glass-panel w-64 rounded-xl flex flex-col h-full max-h-[60vh] pointer-events-auto overflow-hidden flex-shrink-0">
                    <div className="p-3 border-b border-tactical-700/50 bg-tactical-900/50">
                        <h2 className="font-mono text-sm tracking-widest uppercase text-gray-400">Einsatzplan</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {markers.length === 0 ? (
                            <div className="text-xs text-gray-500 font-mono text-center p-4">
                                Keine Markierungen gesetzt.
                            </div>
                        ) : (
                            markers.map((m, i) => (
                                <div key={m.id} className="flex flex-col gap-1 p-2 rounded bg-tactical-800/50 border border-tactical-700/30 group">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono text-tactical-accent w-4">{i + 1}.</span>
                                            <span className="text-sm font-mono text-gray-200">{m.type}</span>
                                        </div>
                                        <button
                                            onClick={() => setMarkers(markers.filter(marker => marker.id !== m.id))}
                                            className="text-gray-500 opacity-0 group-hover:opacity-100 hover:text-tactical-warning transition mr-1"
                                            title="Löschen"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <span className="text-[10px] text-gray-500 font-mono ml-6">{m.unit}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Bottom Center - Tools */}
                <div className="glass-panel px-6 py-4 rounded-2xl pointer-events-auto mb-4 scale-110 origin-bottom transform">
                    <div className="flex gap-4">
                        <button
                            onClick={() => setActiveTool(null)}
                            className={`flex flex-col items-center gap-2 p-3 rounded-lg transition-all ${activeTool === null
                                ? 'bg-tactical-700 shadow-[0_0_15px_rgba(255,255,255,0.1)]'
                                : 'hover:bg-tactical-700/50 text-gray-400'
                                }`}
                        >
                            <MousePointer2 className="w-6 h-6" />
                            <span className="text-[10px] font-mono uppercase tracking-wider">Kamera</span>
                        </button>

                        <div className="w-px bg-tactical-700/50 mx-2" />

                        {tools.map(tool => {
                            const Icon = tool.icon;
                            const isActive = activeTool === tool.id;

                            return (
                                <button
                                    key={tool.id}
                                    onClick={() => setActiveTool(tool.id)}
                                    className={`flex flex-col items-center gap-2 p-3 rounded-lg transition-all ${isActive
                                        ? 'bg-tactical-700 border border-tactical-600 shadow-[0_0_15px_rgba(0,240,255,0.15)] scale-110'
                                        : 'hover:bg-tactical-700/50 opacity-70 hover:opacity-100'
                                        }`}
                                >
                                    <Icon className={`w-6 h-6 ${isActive ? tool.color : 'text-gray-400'}`} />
                                    <span className={`text-[10px] font-mono uppercase tracking-wider ${isActive ? 'text-white' : 'text-gray-400'}`}>
                                        {tool.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Right Info Box */}
                <div className="glass-panel p-4 rounded-xl w-64 pointer-events-auto flex-shrink-0">
                    <div className="space-y-4 font-mono text-xs">
                        <div className="flex justify-between">
                            <span className="text-gray-500">STATUS</span>
                            <span className="text-tactical-success neon-text">ONLINE</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">SATELLIT</span>
                            <span className="text-gray-300">LSPD-1</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">MARKER</span>
                            <span className="text-tactical-accent">{markers.length} AKTIV</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default TacticalHUD;
