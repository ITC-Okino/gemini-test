import React from "react";

export function useTextDownload() {
  const [loading, setLoading] = React.useState(false);

  function onDownload(data: string, fileName: string) {
    setLoading(true);

    const blob = new Blob([data], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    document.body.appendChild(a);
    a.download = `${fileName}.txt`;
    a.href = url;
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    setLoading(false);
  }

  return {
    loading,
    onDownload,
  };
}
