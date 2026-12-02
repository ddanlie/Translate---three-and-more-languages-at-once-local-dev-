import type { AxiosResponse, AxiosRequestConfig, AxiosProgressEvent } from "axios";
import axiosInstance from "./axios_instance";

export type RequestConfig = AxiosRequestConfig;
export type ProgressCallback = (progress: number) => void;
export type ApiResponse<T = unknown> = AxiosResponse<T>;

// GET request
export const getData = async <T = unknown>(
  url: string,
  config: RequestConfig = {}
): Promise<ApiResponse<T>> => {
  const { params, ...axiosConfig } = config;
  return axiosInstance.get<T>(url, {
    params,
    ...axiosConfig,
  });
};

// POST request
export const postData = async <T = unknown, B = unknown>(
  url: string,
  body?: B,
  config?: RequestConfig
): Promise<ApiResponse<T>> => {
  return axiosInstance.post<T>(url, body, config);
};

// PUT request
export const putData = async <T = unknown, B = unknown>(
  url: string,
  body?: B,
  config?: RequestConfig
): Promise<ApiResponse<T>> => {
  return axiosInstance.put<T>(url, body, config);
};

// PATCH request
export const patchData = async <T = unknown, B = unknown>(
  url: string,
  body?: B,
  config?: RequestConfig
): Promise<ApiResponse<T>> => {
  return axiosInstance.patch<T>(url, body, config);
};

// DELETE request
export const deleteData = async <T = unknown>(
  url: string,
  config?: RequestConfig
): Promise<ApiResponse<T>> => {
  return axiosInstance.delete<T>(url, config);
};

// UPLOAD file(s) with multipart/form-data
export const uploadFile = async <T = unknown>(
  url: string,
  files: File | File[],
  additionalData: Record<string, string | Blob> = {},
  onProgress: ProgressCallback | null = null
): Promise<T> => {
  const formData = new FormData();

  if (Array.isArray(files)) {
    files.forEach((file, index) => {
      formData.append(`file${index}`, file);
    });
  } else {
    formData.append("file", files);
  }

  Object.entries(additionalData).forEach(([key, value]) => {
    formData.append(key, value);
  });

  const config: RequestConfig = {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  };

  if (onProgress) {
    config.onUploadProgress = (event: AxiosProgressEvent) => {
      const total = event.total ?? 0;
      const progress = total > 0 ? (event.loaded * 100) / total : 0;
      onProgress(progress / 100); // 0-1 range
    };
  }

  const response = await postData<T>(url, formData, config);
  return response.data;
};