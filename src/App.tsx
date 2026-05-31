import { useState, useCallback, useEffect } from 'react';
import MapScene from './components/MapScene';
import TacticalHUD from './components/TacticalHUD';

export interface Section {
  id: string;
  name: string;
  mapUrl: string | null;
  markers: any[];
}

function App() {
  const [sections, setSections] = useState<Section[]>([
    { id: 'main', name: 'GTA Map', mapUrl: null, markers: [] }
  ]);
  const [activeSectionId, setActiveSectionId] = useState<string>('main');

  // History stack now stores the entire sections array to allow undo across sections or within sections
  const [, setHistory] = useState<Section[][]>([]);
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [activeUnit, setActiveUnit] = useState<string>('Einheit 1');
  const [availableUnits, setAvailableUnits] = useState<string[]>(['Einheit 1']);
  const [visibleUnits, setVisibleUnits] = useState<string[]>(['Einheit 1']);
  const [showGrid, setShowGrid] = useState<boolean>(true);

  const activeSection = sections.find(s => s.id === activeSectionId) || sections[0];

  // Custom setMarkers that records history and updates the active section
  const setMarkers = useCallback((newMarkersOrUpdater: any, options?: { skipHistory?: boolean }) => {
    setSections(prevSections => {
      // Save current state to history unless suppressed
      if (!options?.skipHistory) {
        setHistory(h => [...h, prevSections]);
      }

      return prevSections.map(section => {
        if (section.id === activeSectionId) {
          const newMarkers = typeof newMarkersOrUpdater === 'function'
            ? newMarkersOrUpdater(section.markers)
            : newMarkersOrUpdater;
          return { ...section, markers: newMarkers };
        }
        return section;
      });
    });
  }, [activeSectionId]);

  const handleUndo = useCallback(() => {
    setHistory(prevHistory => {
      if (prevHistory.length === 0) return prevHistory;

      const newHistory = [...prevHistory];
      const previousSections = newHistory.pop();

      if (previousSections !== undefined) {
        setSections(previousSections);
      }

      return newHistory;
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Ctrl+Z or Cmd+Z
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo]);

  return (
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden bg-tactical-900 text-white font-sans">
      {/* 3D Map Environment */}
      <MapScene
        markers={activeSection.markers}
        setMarkers={setMarkers}
        activeTool={activeTool}
        activeUnit={activeUnit}
        visibleUnits={visibleUnits}
        showGrid={showGrid}
        customMapUrl={activeSection.mapUrl}
        isMainMap={activeSectionId === 'main'}
      />

      {/* 2D Tactical Overlay */}
      <TacticalHUD
        activeSection={activeSection}
        sections={sections}
        setSections={setSections}
        activeSectionId={activeSectionId}
        setActiveSectionId={setActiveSectionId}
        markers={activeSection.markers}
        setMarkers={setMarkers}
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        activeUnit={activeUnit}
        setActiveUnit={setActiveUnit}
        availableUnits={availableUnits}
        setAvailableUnits={setAvailableUnits}
        visibleUnits={visibleUnits}
        setVisibleUnits={setVisibleUnits}
        showGrid={showGrid}
        setShowGrid={setShowGrid}
      />
    </div>
  );
}

export default App;
