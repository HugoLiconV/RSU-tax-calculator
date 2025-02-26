import React, { useState } from "react";
import { getDocument } from "pdfjs-dist";
import * as pdfjs from "pdfjs-dist";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

type Props = {
  onExtractedText: (text: string) => void;
};

const PDFReader = ({ onExtractedText }: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setIsLoading(true);
    setError(null);
    const file = event.target.files?.[0];
    if (!file) {
      setIsLoading(false);
      setError("No file selected");
      return;
    }

    const reader = new FileReader();
    reader.readAsArrayBuffer(file);
    reader.onload = async function () {
      try {
        const pdf = await getDocument(
          new Uint8Array(reader.result as ArrayBuffer)
        ).promise;
        let extractedText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          extractedText +=
            content.items.map(item => item.str).join(" ") + "\n\n";
        }

        onExtractedText(extractedText);
        setIsLoading(false);
      } catch (error) {
        setIsLoading(false);
        setError("Failed to read PDF file");
        console.error("Error: ", error);
      }
    };
    reader.onerror = function (error) {
      setIsLoading(false);
      setError("Error reading file");
      console.error("Error: ", error);
    };
  };

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      <input type="file" accept="application/pdf" onChange={handleFileUpload} />
    </div>
  );
};

export default PDFReader;
