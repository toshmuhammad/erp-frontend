import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Endpoints } from "../../config/endpoints";
import { api } from "../../lib/api";
import type { ApiResponse, PaginatedData } from "../../types/api.type";
import type {
  IGroup,
  IGroupPayload,
  IGroupTeacher,
} from "../../types/group.type";

interface GroupParams {
  search?: string;
  courseId?: string;
  branchId?: string;
  status?: string;
  daysPattern?: string;
}

export const useGroupTeachers = () => {
  return useQuery({
    queryKey: ["group-teachers"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<IGroupTeacher[]>>(
        Endpoints.groupTeachers,
      );
      return data.data;
    },
  });
};

export const useGroups = (params?: GroupParams) => {
  return useQuery({
    queryKey: ["groups", params ?? {}],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PaginatedData<IGroup>>>(
        Endpoints.groups,
        {
          params: {
            limit: 100,
            ...(params?.search ? { search: params.search } : {}),
            ...(params?.courseId ? { courseId: params.courseId } : {}),
            ...(params?.branchId ? { branchId: params.branchId } : {}),
            ...(params?.status ? { status: params.status } : {}),
            ...(params?.daysPattern ? { daysPattern: params.daysPattern } : {}),
          },
        },
      );
      return data.data;
    },
  });
};

export const useCreateGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: IGroupPayload) => {
      const { data } = await api.post<ApiResponse<IGroup>>(
        Endpoints.groups,
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["branches"] });
    },
  });
};

export const useUpdateGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<IGroupPayload>;
    }) => {
      const { data } = await api.put<ApiResponse<IGroup>>(
        `${Endpoints.groups}/${id}`,
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["branches"] });
    },
  });
};

export const useDeleteGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.delete<ApiResponse<{ id: number }>>(
        `${Endpoints.groups}/${id}`,
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["branches"] });
    },
  });
};
