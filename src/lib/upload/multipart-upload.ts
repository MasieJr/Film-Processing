const PART_SIZE = 64 * 1024 * 1024; // 64 MiB
const MAX_PARTS_PER_REQUEST = 4;

type MultipartUploadOptions = {
  file: File;
  onProgress?: (progress: number) => void;
};

export async function uploadMultipartFile({
  file,
  onProgress,
}: MultipartUploadOptions): Promise<string> {
  const initiateRes = await fetch("/api/upload/initiate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type || "application/zip",
      fileSize: file.size,
    }),
  });
  if (!initiateRes.ok) {
    throw new Error("Failed to initiate multipart upload");
  }
  const { uploadToken, fileKey } = await initiateRes.json();
  if (!uploadToken || !fileKey) {
    throw new Error("Invalid multipart upload response");
  }
  try {
    const totalParts = Math.ceil(file.size / PART_SIZE);
    const partNumbers = Array.from(
      { length: totalParts },
      (_, index) => index + 1,
    );
    const getSignedParts = async (
      numbers: number[],
    ): Promise<{ partNumber: number; url: string }[]> => {
      const response = await fetch("/api/upload/parts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          uploadToken,
          partNumbers: numbers,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to generate upload URLs");
      }
      const data = await response.json();
      if (
        !Array.isArray(data.parts) ||
        data.parts.length !== numbers.length ||
        !data.parts.every(
          (part: { partNumber: number; url: string }) =>
            numbers.includes(part.partNumber) &&
            typeof part.url === "string" &&
            part.url.length > 0,
        ) ||
        new Set(
          data.parts.map((part: { partNumber: number }) => part.partNumber),
        ).size !== numbers.length
      ) {
        throw new Error("Invalid signed parts response");
      }
      return data.parts;
    };
    const uploadPart = (
      url: string,
      chunk: Blob,
      partNumber: number,
      onPartProgress: (loaded: number) => void,
    ): Promise<void> => {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", url, true);
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            onPartProgress(event.loaded);
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            onPartProgress(chunk.size);
            resolve();
          } else {
            reject(
              new Error(`Part ${partNumber} upload failed: ${xhr.status}`),
            );
          }
        };
        xhr.onerror = () => {
          reject(new Error(`Network error uploading part ${partNumber}`));
        };
        xhr.onabort = () => {
          reject(new Error(`Upload of part ${partNumber} was aborted`));
        };
        xhr.send(chunk);
      });
    };
    const uploadedBytes = new Map<number, number>();

    for (
      let batchStart = 0;
      batchStart < partNumbers.length;
      batchStart += MAX_PARTS_PER_REQUEST
    ) {
      const batch = partNumbers.slice(
        batchStart,
        batchStart + MAX_PARTS_PER_REQUEST,
      );
      const signedParts = await getSignedParts(batch);
      const results = await Promise.allSettled(
        signedParts.map(async ({ partNumber, url }) => {
          const start = (partNumber - 1) * PART_SIZE;
          const end = Math.min(start + PART_SIZE, file.size);
          const chunk = file.slice(start, end);
          await uploadPart(url, chunk, partNumber, (loaded) => {
            uploadedBytes.set(partNumber, loaded);
            const totalUploaded = Array.from(uploadedBytes.values()).reduce(
              (total, bytes) => total + bytes,
              0,
            );
            onProgress?.(
              Math.min(100, Math.round((totalUploaded / file.size) * 100)),
            );
          });
        }),
      );
      if (results.some((result) => result.status === "rejected")) {
        throw new Error("One or more multipart parts failed to upload");
      }
    }
    const completeRes = await fetch("/api/upload/complete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ uploadToken }),
    });
    if (!completeRes.ok) {
      const errorData = await completeRes.json().catch(() => null);
      throw new Error(
        errorData?.error || "Failed to complete multipart upload",
      );
    }
    const completeData = await completeRes.json();
    if (!completeData.success || completeData.fileKey !== fileKey) {
      throw new Error("Invalid multipart completion response");
    }
    return fileKey;
  } catch (error) {
    try {
      const abortRes = await fetch("/api/upload/abort", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uploadToken }),
      });
      if (!abortRes.ok) {
        console.error("Failed to abort multipart upload:", abortRes.status);
      }
    } catch (abortError) {
      console.error("Failed to abort multipart upload:", abortError);
    }
    throw error;
  }
}
