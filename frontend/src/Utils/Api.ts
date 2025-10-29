import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import Config from './Config';

type QueryParams = Record<string, string | number | boolean>;
type UrlParams = Record<string, string | number>;

export interface ApiResponse<T> {
  data: T | null;
  status: number | null;
  loading: boolean;
  error: any;
}

class Api {
  private axiosInstance: AxiosInstance;

  constructor(baseURL: string = Config.API_BASE_URL) {
    this.axiosInstance = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async get<T>(
    path: string,
    options?: {
      queryParams?: QueryParams;
      urlParams?: UrlParams;
      config?: AxiosRequestConfig;
    }
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(path, options?.urlParams);
    const response: ApiResponse<T> = { data: null, status: null, loading: true, error: null };
    try {
      const res: AxiosResponse<T> = await this.axiosInstance.get(url, {
        params: options?.queryParams,
        ...options?.config,
      });
      response.data = res.data;
      response.status = res.status;
    } catch (err) {
      response.error = err;
      response.status = err?.response?.status ?? null;
    } finally {
      response.loading = false;
    }
    return response;
  }

  async post<T>(
    path: string,
    body?: any,
    options?: {
      queryParams?: QueryParams;
      urlParams?: UrlParams;
      config?: AxiosRequestConfig;
    }
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(path, options?.urlParams);
    const response: ApiResponse<T> = { data: null, status: null, loading: true, error: null };
    try {
      const res: AxiosResponse<T> = await this.axiosInstance.post(url, body, {
        params: options?.queryParams,
        ...options?.config,
      });
      response.data = res.data;
      response.status = res.status;
    } catch (err) {
      response.error = err;
      response.status = err?.response?.status ?? null;
    } finally {
      response.loading = false;
    }
    return response;
  }

  async put<T>(
    path: string,
    body?: any,
    options?: {
      queryParams?: QueryParams;
      urlParams?: UrlParams;
      config?: AxiosRequestConfig;
    }
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(path, options?.urlParams);
    const response: ApiResponse<T> = { data: null, status: null, loading: true, error: null };
    try {
      const res: AxiosResponse<T> = await this.axiosInstance.put(url, body, {
        params: options?.queryParams,
        ...options?.config,
      });
      response.data = res.data;
      response.status = res.status;
    } catch (err) {
      response.error = err;
      response.status = err?.response?.status ?? null;
    } finally {
      response.loading = false;
    }
    return response;
  }

  async delete<T>(
    path: string,
    options?: {
      queryParams?: QueryParams;
      urlParams?: UrlParams;
      config?: AxiosRequestConfig;
    }
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(path, options?.urlParams);
    const response: ApiResponse<T> = { data: null, status: null, loading: true, error: null };
    try {
      const res: AxiosResponse<T> = await this.axiosInstance.delete(url, {
        params: options?.queryParams,
        ...options?.config,
      });
      response.data = res.data;
      response.status = res.status;
    } catch (err) {
      response.error = err;
      response.status = err?.response?.status ?? null;
    } finally {
      response.loading = false;
    }
    return response;
  }

  private buildUrl(path: string, urlParams?: UrlParams) {
    if (!urlParams) return path;
    return path.replace(/:([a-zA-Z0-9_]+)/g, (_, key) => {
      if (urlParams[key] === undefined) {
        throw new Error(`Missing URL param: ${key}`);
      }
      return encodeURIComponent(String(urlParams[key]));
    });
  }
}

const api = new Api();
export default api;
