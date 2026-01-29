import React, { useState, useRef } from 'react';
import { ATLANTA_PROPERTIES } from '../data/mockData';
import { MockProperty } from '../types';
import { formatCompactCurrency, formatCurrency } from '../utils';

interface MapSearchProps {
  onSelectProperty: (property: MockProperty) => void;
}

const MapSearch: React.FC<MapSearchProps> = ({ onSelectProperty }) => {
  const [hoveredProp, setHoveredProp] = useState<string | null>(null);
  
  // Map Viewport State
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const handleWheel = (e: React.WheelEvent) => {
    const zoomSensitivity = 0.001;
    const newScale = Math.min(Math.max(scale - e.deltaY * zoomSensitivity, 1), 4);
    setScale(newScale);
    if (newScale === 1) setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale > 1) {
        setIsDragging(true);
        dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const newX = e.clientX - dragStart.current.x;
    const newY = e.clientY - dragStart.current.y;
    setPosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => setIsDragging(false);
  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.5, 4));
  const handleZoomOut = () => {
      setScale(prev => {
          const next = Math.max(prev - 0.5, 1);
          if (next === 1) setPosition({ x: 0, y: 0 });
          return next;
      });
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-280px)] border border-green-800 bg-black relative">
      
      {/* Sidebar List */}
      <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-green-800 flex flex-col bg-[#050505]">
        <div className="p-3 border-b border-green-800 bg-green-900/20">
          <h2 className="text-sm font-bold text-green-400">SECTOR: ATLANTA_GA</h2>
          <p className="text-[10px] text-green-700 uppercase">{ATLANTA_PROPERTIES.length} ASSETS DETECTED</p>
        </div>
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          {ATLANTA_PROPERTIES.map((prop) => (
            <div 
                key={prop.id}
                onClick={() => onSelectProperty(prop)}
                onMouseEnter={() => setHoveredProp(prop.id)}
                onMouseLeave={() => setHoveredProp(null)}
                className={`p-3 cursor-pointer border-b border-green-900/50 transition-all ${
                    hoveredProp === prop.id 
                    ? 'bg-green-500 text-black' 
                    : 'hover:bg-green-900/20 text-green-600'
                }`}
            >
                <div className="flex justify-between items-start mb-1">
                    <span className="font-bold font-mono">{formatCompactCurrency(prop.price)}</span>
                    <span className="text-[10px] border border-current px-1 rounded-sm">ID_{prop.id}</span>
                </div>
                <div className="text-[10px] uppercase opacity-80 mb-1">
                    {prop.beds}BD / {prop.baths}BA / {prop.sqft}SF
                </div>
                <div className="text-[10px] truncate opacity-60">
                    {prop.address}
                </div>
            </div>
          ))}
        </div>
      </div>

      {/* Map Area */}
      <div 
        className={`flex-1 relative bg-[#0a0a0a] overflow-hidden ${scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
         {/* Map Grid Background */}
         <div className="absolute inset-0 pointer-events-none opacity-20"
            style={{
                backgroundImage: `
                    linear-gradient(to right, #15803d 1px, transparent 1px),
                    linear-gradient(to bottom, #15803d 1px, transparent 1px)
                `,
                backgroundSize: '40px 40px'
            }}
         ></div>

         <div className="absolute top-4 right-4 z-30 flex flex-col gap-2">
             <button onClick={handleZoomIn} className="w-8 h-8 flex items-center justify-center border border-green-600 text-green-400 bg-black hover:bg-green-900 text-lg font-bold">＋</button>
             <button onClick={handleZoomOut} className="w-8 h-8 flex items-center justify-center border border-green-600 text-green-400 bg-black hover:bg-green-900 text-lg font-bold">－</button>
         </div>

         {/* Transform Layer */}
         <div 
            className="w-full h-full relative origin-center transition-transform duration-75 ease-out will-change-transform"
            style={{ transform: `translate(${position.x}px, ${position.y}px) scale(${scale})` }}
         >
            {/* Abstract Map Shapes */}
            <div className="absolute top-[20%] left-[20%] w-64 h-64 border border-green-800 rounded-full opacity-30 pointer-events-none"></div>
            <div className="absolute bottom-[10%] right-[30%] w-96 h-96 border border-green-900 rounded-full opacity-20 pointer-events-none"></div>
            
            {/* Abstract Roads */}
            <div className="absolute top-0 left-[30%] w-[1px] h-full bg-green-900/50 transform -skew-x-12 pointer-events-none"></div>
            <div className="absolute top-[40%] left-0 w-full h-[1px] bg-green-900/50 transform -skew-y-3 pointer-events-none"></div>

            {/* Pins */}
            {ATLANTA_PROPERTIES.map((prop) => (
                <div
                    key={prop.id}
                    className="absolute z-20 group"
                    style={{ left: `${prop.coordinates.x}%`, top: `${prop.coordinates.y}%` }}
                >
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelectProperty(prop);
                        }}
                        onMouseEnter={() => setHoveredProp(prop.id)}
                        onMouseLeave={() => setHoveredProp(null)}
                        style={{ transform: `translate(-50%, -50%) scale(${1 / scale})` }} 
                        className={`
                            relative flex items-center justify-center w-3 h-3
                            before:absolute before:inset-0 before:animate-ping before:rounded-full before:bg-green-500 before:opacity-75
                        `}
                    >
                         <span className={`block w-2 h-2 rounded-full ${hoveredProp === prop.id ? 'bg-white' : 'bg-green-500'}`}></span>
                    </button>

                    {/* Label (Only visible on hover or high zoom) */}
                    <div 
                        className={`absolute top-4 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black border border-green-500 px-2 py-1 z-30 pointer-events-none transition-opacity
                        ${hoveredProp === prop.id ? 'opacity-100' : 'opacity-0'}
                        `}
                        style={{ transform: `translate(-50%, 0) scale(${1 / scale})` }} 
                    >
                        <p className="text-[10px] font-bold text-green-400">{formatCompactCurrency(prop.price)}</p>
                    </div>
                </div>
            ))}
         </div>

         {/* Overlay Stats */}
         <div className="absolute bottom-4 left-4 bg-black/80 border border-green-900 p-2 text-[10px] text-green-600 font-mono z-30">
            COORD: {Math.round(position.x)}, {Math.round(position.y)} <br/>
            ZOOM: {Math.round(scale * 100)}%
         </div>
      </div>
    </div>
  );
};

export default MapSearch;