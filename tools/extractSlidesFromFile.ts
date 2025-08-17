import fs from 'fs';
import path from 'path';
import pptxParser from 'pptx-parser';

export async function extractSlidesFromFile({ filePath }: { filePath: string }) {
  const absolutePath = path.resolve(filePath);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`File not found at path: ${absolutePath}`);
  }

  try {
    const slidesData = await pptxParser(absolutePath);
    
    const slides = slidesData.slides.map((slide: any, index: number) => {
      const text = slide.texts.map((t: any) => t.text).join(' ').trim();
      return `Slide ${index + 1}: ${text}`;
    });

    return { slides };
  } catch (err) {
    console.error('Error parsing pptx:', err);
    throw new Error('Failed to extract slide content from file.');
  }
}
