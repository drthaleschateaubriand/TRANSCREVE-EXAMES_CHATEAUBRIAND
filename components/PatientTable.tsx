import React from 'react';
import { PatientTable as PatientTableType } from '../types';

interface PatientTableProps {
  data: PatientTableType;
}

const PatientTable: React.FC<PatientTableProps> = ({ data }) => {
  const copyToClipboard = () => {
    // Construct TSV string for easy Excel pasting
    const header = `${data.patientName}\t${data.dates.join('\t')}`;
    const rows = data.rows.map(row => `${row.parameter}\t${row.values.join('\t')}`).join('\n');
    const tsv = `${header}\n${rows}`;
    
    navigator.clipboard.writeText(tsv).then(() => {
      alert('Table copied to clipboard! You can paste it directly into Excel.');
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-8">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex justify-between items-center">
        <div>
          <h2 className="text-white text-xl font-bold tracking-tight">{data.patientName}</h2>
          <p className="text-blue-100 text-sm mt-1">Comparative Analysis</p>
        </div>
        <button
          onClick={copyToClipboard}
          className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
          Copy for Excel
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 font-semibold text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50 border-r border-gray-200 z-10 w-1/4">
                Parameter
              </th>
              {data.dates.map((date, index) => (
                <th key={index} scope="col" className="px-6 py-3 font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {date}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-3 font-medium text-gray-900 border-r border-gray-200 sticky left-0 bg-white z-10">
                  {row.parameter}
                </td>
                {row.values.map((val, vIdx) => (
                  <td key={vIdx} className="px-6 py-3 text-gray-700 whitespace-nowrap">
                    {val}
                  </td>
                ))}
              </tr>
            ))}
            {data.rows.length === 0 && (
              <tr>
                <td colSpan={data.dates.length + 1} className="px-6 py-8 text-center text-gray-500 italic">
                  No parameters extracted.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientTable;
