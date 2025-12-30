export interface ExamDataRow {
  parameter: string;
  values: string[];
}

export interface PatientTable {
  patientName: string;
  dates: string[];
  rows: ExamDataRow[];
}

export interface AnalysisResult {
  patients: PatientTable[];
}

export interface FileWithPreview {
  file: File;
  preview?: string;
  id: string;
}
