import React from 'react';

export default function SchematicSvg({ type }) {
  if (type === 'rs-trigger') {
    return (
      <div className="schematic-plate">
        <svg viewBox="0 0 260 150" width="240" height="138" role="img" aria-label="Условное графическое обозначение триггера">
          {/* Input lines */}
          <line x1="20" y1="40" x2="80" y2="40" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="20" y1="110" x2="80" y2="110" stroke="#0f172a" strokeWidth="2.5" />
          {/* Output lines */}
          <line x1="180" y1="40" x2="240" y2="40" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="188" y1="110" x2="240" y2="110" stroke="#0f172a" strokeWidth="2.5" />
          {/* Main block */}
          <rect x="80" y="18" width="100" height="114" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
          {/* Vertical dividers */}
          <line x1="112" y1="18" x2="112" y2="132" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="148" y1="18" x2="148" y2="132" stroke="#0f172a" strokeWidth="1.5" />
          {/* Inversion bubble on bottom output */}
          <circle cx="185" cy="110" r="5.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          {/* Labels */}
          <text x="96" y="45" textAnchor="middle" fontFamily="monospace" fontSize="16" fontWeight="700" fill="#0f172a">S</text>
          <text x="96" y="115" textAnchor="middle" fontFamily="monospace" fontSize="16" fontWeight="700" fill="#0f172a">R</text>
          <text x="130" y="45" textAnchor="middle" fontFamily="monospace" fontSize="17" fontWeight="700" fill="#0f172a">T</text>
          <text x="214" y="32" textAnchor="middle" fontFamily="monospace" fontSize="15" fontWeight="700" fill="#0f172a">Q</text>
          <text x="214" y="102" textAnchor="middle" fontFamily="monospace" fontSize="15" fontWeight="700" fill="#0f172a" textDecoration="overline">Q</text>
        </svg>
      </div>
    );
  }

  if (type === 'register-4bit') {
    return (
      <div className="schematic-plate">
        <svg viewBox="0 0 280 190" width="260" height="176" role="img" aria-label="Условное графическое обозначение четырёхразрядного устройства">
          {/* Left inputs D1..D4 and C */}
          {[36, 68, 100, 132, 162].map((y, idx) => (
            <g key={y}>
              <line x1="26" y1={y} x2="86" y2={y} stroke="#0f172a" strokeWidth="2.2" />
              <text x="18" y={y + 5} textAnchor="end" fontFamily="monospace" fontSize="13" fontWeight="700" fill="#0f172a">
                {idx < 4 ? `D${idx + 1}` : 'C'}
              </text>
            </g>
          ))}
          {/* Right outputs Q1..Q4 */}
          {[36, 68, 100, 132].map((y, idx) => (
            <g key={y}>
              <line x1="194" y1={y} x2="246" y2={y} stroke="#0f172a" strokeWidth="2.2" />
              <text x="254" y={y + 5} textAnchor="start" fontFamily="monospace" fontSize="13" fontWeight="700" fill="#0f172a">
                {`Q${idx + 1}`}
              </text>
            </g>
          ))}
          {/* Block */}
          <rect x="86" y="16" width="108" height="162" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="118" y1="16" x2="118" y2="178" stroke="#0f172a" strokeWidth="1.4" />
          <line x1="162" y1="16" x2="162" y2="178" stroke="#0f172a" strokeWidth="1.4" />
          {/* Internal labels */}
          <text x="140" y="42" textAnchor="middle" fontFamily="monospace" fontSize="16" fontWeight="700" fill="#0f172a">RG</text>
          {[36, 68, 100, 132].map((y) => (
            <text key={y} x="102" y={y + 5} textAnchor="middle" fontFamily="monospace" fontSize="13" fontWeight="600" fill="#0f172a">D</text>
          ))}
          <text x="102" y="167" textAnchor="middle" fontFamily="monospace" fontSize="13" fontWeight="700" fill="#0f172a">C</text>
        </svg>
      </div>
    );
  }

  return null;
}
