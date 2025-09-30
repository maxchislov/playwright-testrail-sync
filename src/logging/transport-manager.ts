/**
 * Transport manager
 * Handles Winston transport creation and management
 */

import winston from "winston";
import { createConsoleFormat, createFileFormat } from "./formatter";

export interface TransportOptions {
  level?: "error" | "warn" | "info" | "debug";
  console?: boolean;
  file?: boolean;
  filePath?: string;
}

/**
 * Create transports for Winston logger
 */
export function createTransports(
  context: string,
  options: TransportOptions
): winston.transport[] {
  const transports: winston.transport[] = [];

  // Console transport
  if (options.console !== false) {
    transports.push(
      new winston.transports.Console({
        format: createConsoleFormat(context),
      })
    );
  }

  // File transport
  if (options.file && options.filePath) {
    transports.push(
      new winston.transports.File({
        filename: options.filePath,
        format: createFileFormat(),
      })
    );
  }

  return transports;
}

/**
 * Create Winston logger instance
 */
export function createWinstonLogger(
  context: string,
  options: TransportOptions
): winston.Logger {
  const transports = createTransports(context, options);

  return winston.createLogger({
    level: options.level || "info",
    transports,
    exitOnError: false,
  });
}
