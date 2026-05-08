import React from 'react';

const Background: React.FC = () => {
  return (
    <div className="tunnel-bg pointer-events-none select-none fixed inset-0 z-0">
      {[...Array(10)].map((_, i) => {
        const colors = [
          { b: 'oklch(0.7 0.2 250 / 0.2)', g: 'oklch(0.7 0.2 250 / 0.1)' }, // Cyan
          { b: 'oklch(0.6 0.2 300 / 0.2)', g: 'oklch(0.6 0.2 300 / 0.1)' }, // Violet
          { b: 'oklch(0.8 0.1 150 / 0.15)', g: 'oklch(0.8 0.1 150 / 0.05)' }, // Emerald
          { b: 'oklch(1 0 0 / 0.15)', g: 'oklch(1 0 0 / 0.05)' } // White/Gray
        ];
        const color = colors[i % colors.length];
        return (
          <div 
            key={i} 
            className="tunnel-layer" 
            style={{ 
              animationDelay: `${i * 1.5}s`,
              '--layer-color': color.b,
              '--glow-color': color.g,
              borderWidth: i % 2 === 0 ? '2px' : '1px',
              borderRadius: '50%'
            } as any}
          />
        );
      })}
    </div>
  );
};

export default Background;
