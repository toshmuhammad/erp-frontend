import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Endpoints } from "../../config/endpoints";
import { api } from "../../lib/api";
import type { ApiResponse, PaginatedData } from "../../types/api.type";
import type { IBranch, IBranchPayload } from "../../types/branch.type";

interface BranchParams {
  search?: string;
  isActive?: string;
}

export const useBranches = (params?: BranchParams) => {
  return useQuery({
    queryKey: ["branches", params ?? {}],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PaginatedData<IBranch>>>(
        Endpoints.branches,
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

export const useCreateBranch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: IBranchPayload) => {
      const { data } = await api.post<ApiResponse<IBranch>>(
        Endpoints.branches,
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["branches"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

export const useUpdateBranch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<IBranchPayload>;
    }) => {
      const { data } = await api.put<ApiResponse<IBranch>>(
        `${Endpoints.branches}/${id}`,
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["branches"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

export const useDeleteBranch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.delete<ApiResponse<{ id: number }>>(
        `${Endpoints.branches}/${id}`,
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["branches"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};
