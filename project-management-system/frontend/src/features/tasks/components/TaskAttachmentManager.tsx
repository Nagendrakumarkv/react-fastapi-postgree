import { useRef, useState, type ChangeEvent } from "react";

import {
  useAttachments,
  useDeleteAttachment,
  useUploadAttachment,
} from "../../../hooks/queries/useAttachments";

import { attachmentService } from "../../../services/api/attachment.service";

import type { Attachment } from "../../../types/attachment";

interface TaskAttachmentManagerProps {
  taskId: string;
  taskTitle: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".txt", ".docx"];

function formatFileSize(size: number): string {
  if (size < 1024) return `${size} B`;

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileIcon(filename: string): string {
  const extension = filename.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "pdf":
      return "📕";
    case "png":
    case "jpg":
    case "jpeg":
      return "🖼️";
    case "docx":
      return "📘";
    case "txt":
      return "📄";
    default:
      return "📎";
  }
}

function validateFiles(files: File[]): string | null {
  if (files.length === 0) {
    return "Please select at least one file.";
  }

  for (const file of files) {
    const extension = `.${file.name.split(".").pop()?.toLowerCase()}`;

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      return `${file.name}: unsupported file format.`;
    }

    if (file.size === 0) {
      return `${file.name}: empty files are not allowed.`;
    }

    if (file.size > MAX_FILE_SIZE) {
      return `${file.name}: maximum file size is 10 MB.`;
    }
  }

  return null;
}

export default function TaskAttachmentManager({
  taskId,
  taskTitle,
}: TaskAttachmentManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const { data: attachments = [], isLoading, isError } = useAttachments(taskId);

  const uploadMutation = useUploadAttachment();
  const deleteMutation = useDeleteAttachment();

  const isUploading = uploadMutation.isPending;

  function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    setSelectedFiles(files);
    setUploadError(null);
    setUploadSuccess(null);

    // Allow selecting the same file again.
    event.target.value = "";
  }

  async function handleUpload() {
    const validationError = validateFiles(selectedFiles);

    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setUploadError(null);
    setUploadSuccess(null);

    try {
      for (const file of selectedFiles) {
        await uploadMutation.mutateAsync({
          taskId,
          file,
        });
      }

      setSelectedFiles([]);
      setUploadSuccess("Files uploaded successfully.");
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "One or more files could not be uploaded.",
      );
    }
  }

  async function handleDownload(attachment: Attachment) {
    setDownloadError(null);

    try {
      const blob = await attachmentService.downloadAttachment(
        taskId,
        attachment.id,
      );

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = attachment.originalFilename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1000);
    } catch {
      setDownloadError("Unable to download this attachment.");
    }
  }

  async function handleDelete(attachment: Attachment) {
    const confirmed = window.confirm(
      `Delete "${attachment.originalFilename}"?`,
    );

    if (!confirmed) return;

    try {
      await deleteMutation.mutateAsync({
        taskId,
        attachmentId: attachment.id,
      });
    } catch {
      setUploadError("Unable to delete the attachment.");
    }
  }

  return (
    <section className="attachment-manager">
      <div className="attachment-manager-header">
        <div>
          <h3>Attachments</h3>
          <p>{taskTitle}</p>
        </div>

        <span className="attachment-count">{attachments.length} files</span>
      </div>

      <div className="attachment-upload-area">
        <div className="attachment-upload-icon">
          <span>☁️</span>
        </div>

        <h4>Upload task documents</h4>

        <p>PDF, PNG, JPG, TXT or DOCX. Maximum 10 MB per file.</p>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.png,.jpg,.jpeg,.txt,.docx"
          hidden
          onChange={handleFileSelection}
        />

        <button
          type="button"
          className="attachment-select-button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          Select files
        </button>

        {selectedFiles.length > 0 && (
          <div className="selected-files">
            <strong>Selected files</strong>

            {selectedFiles.map((file, index) => (
              <div key={`${file.name}-${index}`} className="selected-file">
                <span>{file.name}</span>
                <small>{formatFileSize(file.size)}</small>
              </div>
            ))}

            <div className="attachment-upload-actions">
              <button
                type="button"
                onClick={() => setSelectedFiles([])}
                disabled={isUploading}
              >
                Clear
              </button>

              <button
                type="button"
                className="attachment-upload-button"
                onClick={handleUpload}
                disabled={isUploading}
              >
                {isUploading ? "Uploading..." : "Upload files"}
              </button>
            </div>
          </div>
        )}

        {uploadError && <p className="attachment-error">{uploadError}</p>}

        {uploadSuccess && <p className="attachment-success">{uploadSuccess}</p>}
      </div>

      <div className="attachment-list">
        <h4>Uploaded documents</h4>

        {isLoading && <p>Loading attachments...</p>}

        {isError && (
          <p className="attachment-error">Failed to load attachments.</p>
        )}

        {!isLoading && !isError && attachments.length === 0 && (
          <p className="attachment-empty">
            No attachments uploaded for this task yet.
          </p>
        )}

        {attachments.map((attachment) => (
          <div key={attachment.id} className="attachment-item">
            <div className="attachment-file-icon">
              {getFileIcon(attachment.originalFilename)}
            </div>

            <div className="attachment-file-details">
              <strong>{attachment.originalFilename}</strong>

              <span>
                {formatFileSize(attachment.fileSize)}
                {" · "}
                {new Date(attachment.createdAt).toLocaleDateString()}
              </span>
            </div>

            <div className="attachment-actions">
              <button type="button" onClick={() => handleDownload(attachment)}>
                Download
              </button>

              <button
                type="button"
                className="attachment-delete-button"
                disabled={deleteMutation.isPending}
                onClick={() => handleDelete(attachment)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {downloadError && <p className="attachment-error">{downloadError}</p>}
      </div>
    </section>
  );
}
