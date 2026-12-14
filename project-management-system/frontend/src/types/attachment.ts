export interface Attachment {
  id: string;
  taskId: string;
  originalFilename: string;
  contentType: string;
  fileSize: number;
  uploadedBy: string;
  createdAt: string;
}

export interface UploadAttachmentRequest {
  taskId: string;
  file: File;
}