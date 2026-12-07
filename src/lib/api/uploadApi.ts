import { apiClient } from './axios';

/** Test reports are capped at 2 MB (enforced by POST /upload/report). */
export const REPORT_MAX_BYTES = 2 * 1024 * 1024;
export const REPORT_TOO_LARGE_MESSAGE = "Report file must be 2 MB or smaller.";

export const uploadApi = {
  uploadFile: async (file: File, onProgress?: (progressEvent: any) => void) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: onProgress,
    });
    return response.data;
  },

  uploadReport: async (file: File, onProgress?: (progressEvent: any) => void) => {
    if (file.size > REPORT_MAX_BYTES) throw new Error(REPORT_TOO_LARGE_MESSAGE);
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post('/upload/report', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: onProgress,
    });
    return response.data;
  },
};
