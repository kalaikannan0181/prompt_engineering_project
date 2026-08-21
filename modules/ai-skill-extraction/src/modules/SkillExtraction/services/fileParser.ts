import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Configure pdfjs worker to standard CDN fallback if worker is not bundled
if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '4.10.38'}/pdf.worker.min.mjs`;
}

export interface ParsedDocument {
  text: string;
  pageCount?: number;
  fileName: string;
  fileSize: number;
  fileType: string;
}

/**
 * Extracts raw text from a PDF file using pdfjs-dist
 */
async function extractTextFromPDF(file: File): Promise<{ text: string; pageCount: number }> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    let fullText = '';

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageStrings = textContent.items.map((item: any) => item.str || '');
      fullText += pageStrings.join(' ') + '\n\n';
    }

    if (!fullText.trim()) {
      throw new Error('PDF appears to be scanned or contains no selectable text layer.');
    }

    return { text: fullText.trim(), pageCount: numPages };
  } catch (err: any) {
    console.warn('PDF.js standard parsing encountered issue, attempting fallback reader:', err);
    // Fallback: decode text chunks from raw buffer
    const arrayBuffer = await file.arrayBuffer();
    const decoder = new TextDecoder('utf-8', { fatal: false });
    const rawString = decoder.decode(arrayBuffer);

    // Extract text streams between BT and ET operators or parenthesis
    const textMatches = rawString.match(/\(([^)]+)\)\s*Tj/g) || rawString.match(/\[([^\]]+)\]\s*TJ/g);
    if (textMatches && textMatches.length > 5) {
      const cleanFallback = textMatches
        .map(m => m.replace(/[\(\)\[\]]|Tj|TJ/g, '').trim())
        .filter(Boolean)
        .join(' ');
      return { text: cleanFallback, pageCount: 1 };
    }
    throw new Error(err.message || 'Unable to parse PDF file. Please ensure the file has selectable text.');
  }
}

/**
 * Extracts raw text from a Word DOCX file using Mammoth.js
 */
async function extractTextFromDOCX(file: File): Promise<{ text: string }> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    if (!result.value || !result.value.trim()) {
      throw new Error('DOCX document appears to be empty.');
    }
    return { text: result.value.trim() };
  } catch (err: any) {
    throw new Error(`Failed to parse DOCX file: ${err.message || 'Corrupted or unsupported format'}`);
  }
}

/**
 * Reads plain text or markdown file
 */
async function extractTextFromPlainText(file: File): Promise<{ text: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = (reader.result as string) || '';
      resolve({ text: text.trim() });
    };
    reader.onerror = () => reject(new Error('Failed to read text file.'));
    reader.readAsText(file);
  });
}

/**
 * Main parser entry point: detects file type and routes to the appropriate parser
 */
export async function parseResumeFile(file: File): Promise<ParsedDocument> {
  const fileName = file.name;
  const fileSize = file.size;
  const extension = fileName.split('.').pop()?.toLowerCase() || '';

  if (fileSize > 15 * 1024 * 1024) {
    throw new Error('File size exceeds the 15MB limit. Please upload a smaller resume.');
  }

  let text = '';
  let pageCount = 1;
  let detectedType = file.type || extension;

  if (extension === 'pdf' || file.type === 'application/pdf') {
    detectedType = 'PDF Document';
    const result = await extractTextFromPDF(file);
    text = result.text;
    pageCount = result.pageCount;
  } else if (
    extension === 'docx' ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    detectedType = 'Word Document (DOCX)';
    const result = await extractTextFromDOCX(file);
    text = result.text;
  } else if (
    extension === 'txt' ||
    extension === 'md' ||
    file.type.startsWith('text/')
  ) {
    detectedType = 'Plain Text';
    const result = await extractTextFromPlainText(file);
    text = result.text;
  } else {
    throw new Error(
      `Unsupported file format ".${extension}". Please upload a PDF (.pdf), Word Document (.docx), or Text file (.txt).`
    );
  }

  return {
    text,
    pageCount,
    fileName,
    fileSize,
    fileType: detectedType,
  };
}
