import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Endpoints } from "../../config/endpoints";
import { api } from "../../lib/api";
import type { ApiResponse, PaginatedData } from "../../types/api.type";
import type { ICourse, ICoursePayload } from "../../types/course.type";

interface CourseParams {
  search?: string;
  isActive?: string;
}

export const useCourses = (params?: CourseParams) => {
  return useQuery({
    queryKey: ["courses", params ?? {}],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PaginatedData<ICourse>>>(
        Endpoints.courses,
        {
          params: {
            limit: 100,
            ...(params?.search ? { search: params.search } : {}),
            ...(params?.isActive ? { isActive: params.isActive } : {}),
          },
        },
      );
      return data.data;
    },
  });
};

export const useCreateCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ICoursePayload) => {
      const { data } = await api.post<ApiResponse<ICourse>>(
        Endpoints.courses,
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

export const useUpdateCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<ICoursePayload>;
    }) => {
      const { data } = await api.put<ApiResponse<ICourse>>(
        `${Endpoints.courses}/${id}`,
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

export const useDeleteCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.delete<ApiResponse<{ id: number }>>(
        `${Endpoints.courses}/${id}`,
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};
