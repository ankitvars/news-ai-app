'use client';

import { ImageIcon } from 'lucide-react';

interface PlaceholderImageProps {
  width?: number;
  height?: number;
  className?: string;
  text?: string;
}

export default function PlaceholderImage({
  width = 400,
  height = 300,
  className = '',
  text = 'Newsletter'
}: PlaceholderImageProps) {
  return (
    <div 
      className={`bg-gray-200 flex items-center justify-center ${className}`}
      style={{ width, height }}
    >
      <div className="text-center">
        <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
        <p className="text-gray-500 text-sm font-medium">{text}</p>
      </div>
    </div>
  );
}