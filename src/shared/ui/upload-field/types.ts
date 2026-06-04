export interface UploadValue {
  url: string
  alt?: string
  name?: string
}

export interface UploadService {
  upload(file: File): Promise<UploadValue>
}
