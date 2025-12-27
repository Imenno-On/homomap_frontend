import { useMutation, useQuery, useQueryClient } from 'react-query';
import { authApi, User, LoginCredentials, RegisterData } from './auth';
import { projectsApi, Project, HomographyResult } from './projects';

// Auth hooks
export const useLogin = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (credentials: LoginCredentials) => authApi.login(credentials),
    {
      onSuccess: (data) => {
        localStorage.setItem('access_token', data.access_token);
        queryClient.invalidateQueries('me');
      },
    }
  );
};

export const useRegister = () => {
  return useMutation((data: RegisterData) => authApi.register(data));
};

export const useMe = () => {
  return useQuery<User>('me', authApi.getMe, {
    enabled: !!localStorage.getItem('access_token'),
    retry: false,
  });
};

// Projects hooks
export const useProjects = () => {
  return useQuery<Project[]>('projects', projectsApi.getAll, {
    enabled: !!localStorage.getItem('access_token'),
  });
};

export const useProject = (id: number | null) => {
  return useQuery<Project>(
    ['project', id],
    () => projectsApi.getById(id!),
    {
      enabled: !!id && !!localStorage.getItem('access_token'),
    }
  );
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation((id: number) => projectsApi.delete(id), {
    onSuccess: () => {
      queryClient.invalidateQueries('projects');
    },
  });
};

export const useProcessVideo = () => {
  const queryClient = useQueryClient();
  
  return useMutation<HomographyResult, Error, File>(
    (file: File) => projectsApi.processVideo(file),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('projects');
      },
    }
  );
};

