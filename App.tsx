import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import PatientTable from './components/PatientTable';
import { analyzeMedicalExams } from './services/geminiService';
import { AnalysisResult, FileWithPreview } from './types';
import { formatFileSize } from './utils/fileUtils';

const App: React.FC = () => {
  const [selectedFiles, setSelectedFiles] = useState<FileWithPreview[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilesSelected = (files: File[]) => {
    const newFiles = files.map(file => ({
      file,
      id: Math.random().toString(36).substring(7),
    }));
    setSelectedFiles(prev => [...prev, ...newFiles]);
    // Reset previous results when new files are added
    setResult(null);
    setError(null);
  };

  const removeFile = (id: string) => {
    setSelectedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleAnalyze = async () => {
    if (selectedFiles.length === 0) return;

    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      const files = selectedFiles.map(f => f.file);
      const analysisData = await analyzeMedicalExams(files);
      setResult(analysisData);
    } catch (err: any) {
      setError(err.message || "An error occurred during analysis.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
              M
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              Medical Comparator
            </h1>
          </div>
          <div className="text-xs text-gray-500">
            Powered by Gemini 3.0 Flash
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Intro */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Compare Exam Results
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Upload your medical PDFs or images. We'll extract the data, align dates, and build a clean comparative table for you.
          </p>
        </div>

        {/* Upload Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">1</span>
            Upload Files
          </h3>
          
          <FileUpload onFilesSelected={handleFilesSelected} disabled={isProcessing} />

          {/* File List */}
          {selectedFiles.length > 0 && (
            <div className="mt-6 space-y-2">
              <p className="text-sm font-medium text-gray-700 mb-2">Selected Documents ({selectedFiles.length})</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedFiles.map((fileObj) => (
                  <div key={fileObj.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 group">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="p-2 bg-white rounded border border-gray-200 text-gray-400">
                        {fileObj.file.type.includes('pdf') ? (
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{fileObj.file.name}</p>
                        <p className="text-xs text-gray-500">{formatFileSize(fileObj.file.size)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(fileObj.id)}
                      disabled={isProcessing}
                      className="text-gray-400 hover:text-red-500 p-1 rounded-full hover:bg-red-50 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="mt-8 flex justify-end">
             <button
              onClick={handleAnalyze}
              disabled={selectedFiles.length === 0 || isProcessing}
              className={`
                px-8 py-3 rounded-xl font-semibold text-white shadow-md
                flex items-center gap-2 transition-all duration-200
                ${selectedFiles.length === 0 || isProcessing 
                  ? 'bg-gray-300 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transform hover:-translate-y-0.5'
                }
              `}
            >
              {isProcessing ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Thinking...
                </>
              ) : (
                <>
                  Generate Comparison Table
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Results Section */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3">
             <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
             <div>
               <h4 className="font-semibold">Processing Failed</h4>
               <p className="text-sm mt-1">{error}</p>
             </div>
          </div>
        )}

        {result && (
          <section className="animate-fade-in space-y-8">
            <h3 className="text-xl font-bold text-gray-900 border-l-4 border-blue-600 pl-4">
              Analysis Results
            </h3>
            
            {result.patients.map((patient, index) => (
              <PatientTable key={index} data={patient} />
            ))}

            {result.patients.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                <p className="text-gray-500">No patient data extracted. Please check the quality of your files.</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default App;