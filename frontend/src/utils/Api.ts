import axios from 'axios';
import Config from './Config';
import { QueryClient, useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import useLogout from '../hooks/Logout';

const Api = axios.create({
  baseURL: Config.API_BASE_URL,
  timeout: 60000,
});

const logout = useLogout();

Api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

Api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      logout();
    }

    return Promise.reject(error);
  }
);

export default Api;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        if (typeof queryKey[0] === 'string') {
          const reqConfig = typeof queryKey[1] === 'object' ? { params: queryKey[1] } : undefined;
          return (await Api.get(queryKey[0], reqConfig)).data?.data;
        }
        return null;
      },
      retry: 1,
      gcTime: 1000 * 60 * 15,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export function useAppQuery({ path = '', params = {}, queryOptions = {} }) {
  const query = useQuery({
    queryFn: async () => {
      if (path) {
        return (
          await Api.get(`${path}`, {
            params: { ...params },
          })
        ).data;
      }
      return null;
    },
    enabled: !!path,
    queryKey: [...path?.split?.('/'), params],
    refetchOnWindowFocus: false,
    ...queryOptions,
  });
  return {
    ...query,
    data: query.data?.data,
    totalCount: query.data?.totalCount,
  };
}

export function useAppInfinityQuery({ path = '', params = {}, queryOptions = {} }) {
  const query = useInfiniteQuery({
    queryFn: async ({ pageParam }) => {
      if (!!path) {
        return (
          await Api.get(`${path}`, {
            params: {
              ...params,
              page: pageParam,
              per_page: queryOptions?.per_page || Config.per_page,
            },
          })
        ).data;
      }
      return null;
    },
    enabled: !!path,
    initialPageParam: 0,
    queryKey: path ? [...path?.split?.('/'), 'infinity', params] : null,
    getNextPageParam: (lastPage, allPages, lastPageParam, allPageParams) =>
      !lastPage?.data?.length ? null : lastPageParam + 1,
    refetchOnWindowFocus: false,
    ...queryOptions,
  });
  return {
    ...query,
    data: query.data?.pages?.map?.(j => j?.data)?.flat?.(1),
    totalCount: query.data?.pages?.[0]?.totalCount,
  };
}

type MutationType = {
  path: string;
  method?: 'post' | 'put' | 'delete' | 'get';
  params?: any;
  data?: any;
  headers?: any;
  mutationOptions?: any;
};

export function useAppMutation(options: MutationType) {
  const method = options.method || 'post';

  return useMutation({
    mutationFn: async (newData: any) => {
      if (options.path) {
        return (
          await Api[method](
            `${typeof options.path === 'function' ? options.path(newData) : options.path}`,
            newData || options.data,
            { params: options.params, headers: options.headers }
          )
        ).data;
      }
      return null;
    },
    ...(options.mutationOptions || {}),
  });
}

export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'offline_cache',
});
