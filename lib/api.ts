import { Task, CreateTaskRequest, UpdateTaskRequest, LoginRequest, LoginResponse, TaskFilters } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'An error occurred' }));
    throw new ApiError(response.status, errorData.error || 'An error occurred');
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  auth: {
    login: async (credentials: LoginRequest): Promise<LoginResponse> => {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Invalid credentials' }));
        throw new ApiError(response.status, errorData.error || 'Invalid credentials');
      }

      return response.json();
    },
  },

  tasks: {
    getAll: async (filters?: TaskFilters): Promise<Task[]> => {
      const params = new URLSearchParams();

      if (filters?.status) params.append('status', filters.status);
      if (filters?.search) params.append('search', filters.search);
      if (filters?.createdAfter) params.append('createdAfter', filters.createdAfter);
      if (filters?.createdBefore) params.append('createdBefore', filters.createdBefore);

      const queryString = params.toString();
      const url = `/api/tasks${queryString ? `?${queryString}` : ''}`;

      return fetchWithAuth(url);
    },

    getById: async (id: string): Promise<Task> => {
      return fetchWithAuth(`/api/tasks/${id}`);
    },

    create: async (task: CreateTaskRequest): Promise<Task> => {
      return fetchWithAuth('/api/tasks', {
        method: 'POST',
        body: JSON.stringify(task),
      });
    },

    update: async (id: string, task: UpdateTaskRequest): Promise<Task> => {
      return fetchWithAuth(`/api/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify(task),
      });
    },

    delete: async (id: string): Promise<void> => {
      return fetchWithAuth(`/api/tasks/${id}`, {
        method: 'DELETE',
      });
    },
  },
};

export { ApiError };
