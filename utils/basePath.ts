export const BASE_PATH = '/backoffice';

/**
 * Prefixes a path with the base path if it's not already prefixed and is an absolute path from root.
 * @param path The path to prefix (e.g., '/api/auth/me' or '/icons/logo.svg')
 * @returns The prefixed path (e.g., '/backoffice/api/auth/me')
 */
export function withBasePath(path: string): string {
  if (path.startsWith('http') || path.startsWith('//')) {
    return path;
  }
  
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  
  if (cleanPath.startsWith(BASE_PATH)) {
    return cleanPath;
  }
  
  return `${BASE_PATH}${cleanPath}`;
}
