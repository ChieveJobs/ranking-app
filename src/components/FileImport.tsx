import React from "react";

type Props = {
  onImport: (lines: string[]) => void;
};

function FileImport({ onImport }: Props) {
  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const text = await file.text();

    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    onImport(lines);
  }

  return (
    <div>
      <label>
        Import text file:
        <input type='file' accept='.txt' onChange={handleFile} />
      </label>
    </div>
  );
}

export default FileImport;
