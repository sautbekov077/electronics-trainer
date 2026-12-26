import React from 'react';

export default function TruthTable({ rows, header }) {
  if (!rows || rows.length === 0) return null;

  const isGroupedHeader =
    rows.length >= 2 &&
    rows[0].length === 2 &&
    rows[1].length === 4;

  if (isGroupedHeader) {
    const [groupRow, colRow, ...bodyRows] = rows;
    return (
      <div className="truth-table-wrap">
        <table className="truth-table">
          <thead>
            <tr>
              <th colSpan={2}>{groupRow[0]}</th>
              <th colSpan={2}>{groupRow[1]}</th>
            </tr>
            <tr>
              {colRow.map((cell, i) => (
                <th key={i}>{cell}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bodyRows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td key={ci} className={cell.toLowerCase().includes('запрет') ? 'cell-danger' : ''}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="truth-table-wrap">
      <table className="truth-table">
        {header && header.length > 0 && (
          <thead>
            <tr>
              {header.map((col, i) => (
                <th key={i}>{col}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td key={ci}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
