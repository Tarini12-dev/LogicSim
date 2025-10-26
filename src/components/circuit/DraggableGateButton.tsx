'use client';

import React from 'react';
import { GateType } from '@/types/circuit';

interface DraggableGateButtonProps {
  gateType: GateType;
  color: string;
  onDragStart: (e: React.DragEvent, gateType: GateType) => void;
  onClick: () => void;
  children: React.ReactNode;
}

const DraggableGateButton: React.FC<DraggableGateButtonProps> = ({
  gateType,
  color,
  onDragStart,
  onClick,
  children
}) => {
  const handleDragStart = (e: React.DragEvent) => {
    onDragStart(e, gateType);
  };

  return (
    <button
      draggable
      onDragStart={handleDragStart}
      onClick={onClick}
      className={`p-3 ${color} text-white rounded-lg hover:scale-105 transition-all duration-200 text-sm font-medium shadow-md cursor-grab active:cursor-grabbing hover:shadow-lg`}
      title={`Drag to canvas or click to add ${gateType} gate`}
    >
      {children}
    </button>
  );
};

export default DraggableGateButton;