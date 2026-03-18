const API_BASE = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';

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
