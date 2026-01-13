export interface PrismaError extends Error {
  code?: string;
  meta?: Record<string, unknown>;
}

export const isPrismaUniqueError = (error: PrismaError): boolean => {
  return (
    error &&
    typeof error === "object" &&
    "code" in error &&
    (error.code === "P2002" || error.code === "P2003")
  );
};
