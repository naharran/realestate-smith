// types/pptx-parser.d.ts
declare module 'pptx-parser' {
    type TextElement = {
      text: string;
    };
  
    type Slide = {
      texts: TextElement[];
    };
  
    interface ParseResult {
      slides: Slide[];
    }
  
    function pptxParser(filePath: string): Promise<ParseResult>;
    export = pptxParser;
  }
  