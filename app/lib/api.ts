const API_BASE = '/backoffice';

export async function apiFetch<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const fullUrl = url.startsWith('/api') 
    ? `${API_BASE}${url}` 
    : url;
  
  const response = await fetch(fullUrl, {
    ...options,
    credentials: 'include',
  });
  
  return response.json();
}
