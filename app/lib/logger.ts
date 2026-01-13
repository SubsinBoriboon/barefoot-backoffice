import { NextRequest } from "next/server";

type LogLevel = "INFO" | "ERROR" | "WARN";

interface LogContext {
  [key: string]: string | number | boolean | null | undefined;
}

/**
 * Get client IP address from request
 */
function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIP = request.headers.get("x-real-ip");
  
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  
  if (realIP) {
    return realIP;
  }
  
  return "unknown";
}

/**
 * Get user agent from request
 */
function getUserAgent(request: NextRequest): string {
  return request.headers.get("user-agent") || "unknown";
}

/**
 * Format timestamp
 */
function getTimestamp(): string {
  return new Date().toISOString().replace("T", " ").substring(0, 19);
}

/**
 * Format log message
 */
function formatLog(
  level: LogLevel,
  action: string,
  message: string,
  context?: LogContext
): string {
  const timestamp = getTimestamp();
  const contextStr = context
    ? Object.entries(context)
        .filter(([_, value]) => value !== undefined && value !== null)
        .map(([key, value]) => `${key}: ${value}`)
        .join(", ")
    : "";

  const logMessage = `[${level}] [${timestamp}] [${action}] ${message}${
    contextStr ? ` - ${contextStr}` : ""
  }`;

  return logMessage;
}

/**
 * Log info level messages
 */
export function logInfo(
  action: string,
  message: string,
  context?: LogContext
): void {
  console.log(formatLog("INFO", action, message, context));
}

/**
 * Log error level messages
 */
export function logError(
  action: string,
  message: string,
  context?: LogContext
): void {
  console.error(formatLog("ERROR", action, message, context));
}

/**
 * Log warning level messages
 */
export function logWarn(
  action: string,
  message: string,
  context?: LogContext
): void {
  console.warn(formatLog("WARN", action, message, context));
}

/**
 * Log authentication events
 */
export function logAuth(
  event: string,
  request: NextRequest,
  context?: LogContext
): void {
  const ip = getClientIP(request);
  const userAgent = getUserAgent(request);
  
  logInfo("AUTH", event, {
    ...context,
    IP: ip,
    UserAgent: userAgent,
  });
}

/**
 * Log authentication failures
 */
export function logAuthFailure(
  event: string,
  request: NextRequest,
  reason?: string
): void {
  const ip = getClientIP(request);
  const userAgent = getUserAgent(request);
  const url = request.url;
  
  logWarn("AUTH", event, {
    IP: ip,
    UserAgent: userAgent,
    Endpoint: url,
    Reason: reason || "Unknown",
  });
}

/**
 * Log CRUD operations and admin actions
 */
export function logAction(
  action: string,
  operation: string,
  request: NextRequest,
  context?: LogContext
): void {
  const userId = context?.userId || context?.adminId || "unknown";
  const userEmail = context?.userEmail || context?.adminEmail || "unknown";
  const userRole = context?.userRole || "unknown";
  
  logInfo(action, operation, {
    ...context,
    UserID: userId,
    UserEmail: userEmail,
    Role: userRole,
  });
}

/**
 * Log errors with request context
 */
export function logErrorWithContext(
  action: string,
  error: Error | unknown,
  request?: NextRequest,
  context?: LogContext
): void {
  const errorMessage =
    error instanceof Error ? error.message : String(error);
  const errorStack = error instanceof Error ? error.stack : undefined;

  const logContext: LogContext = {
    ...context,
    Error: errorMessage,
  };

  if (request) {
    logContext.IP = getClientIP(request);
    logContext.Endpoint = request.url;
  }

  if (errorStack && process.env.NODE_ENV === "development") {
    logContext.Stack = errorStack;
  }

  logError(action, "Operation failed", logContext);
}
