/**
 * Downloads a text file into the browser's download folder, the same way in every browser:
 * a temporary link to the file, clicked then removed.
 */
export class FileDownloader {
  download(fileName: string, content: string): void {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.style.display = "none";
    document.body.append(link);
    link.click();
    link.remove();
    // Frees the file once the browser has started the download
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
