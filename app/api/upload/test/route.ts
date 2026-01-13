import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { s3Client, R2_BUCKET_NAME_EXPORT } from "@/app/lib/r2";
import {
  ListBucketsCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

/**
 * GET /api/upload/test - Test R2 connection and configuration
 *
 * This endpoint tests:
 * - R2 connection
 * - Bucket access
 * - Environment variables configuration
 *
 * Requires: Admin authentication
 */
export async function GET(request: NextRequest) {
  try {
    // Require admin authentication
    const auth = requireAdmin(request);

    if (!auth?.ok) {
      return auth?.response;
    }

    const tests: Array<{
      name: string;
      status: "pass" | "fail";
      message: string;
    }> = [];

    // Test 1: Check environment variables
    const envVars = {
      R2_ENDPOINT: process.env.R2_ENDPOINT,
      R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID,
      R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY,
      R2_BUCKET_NAME: process.env.R2_BUCKET_NAME,
      R2_PUBLIC_URL: process.env.R2_PUBLIC_URL,
    };

    const missingVars = Object.entries(envVars)
      .filter(([, value]) => !value)
      .map(([key]) => key);

    if (missingVars.length > 0) {
      tests.push({
        name: "Environment Variables",
        status: "fail",
        message: `Missing: ${missingVars.join(", ")}`,
      });
    } else {
      tests.push({
        name: "Environment Variables",
        status: "pass",
        message: "All required environment variables are set",
      });
    }

    // Test 2: Test S3 Client connection
    try {
      const listCommand = new ListBucketsCommand({});
      await s3Client.send(listCommand);
      tests.push({
        name: "R2 Connection",
        status: "pass",
        message: "Successfully connected to R2",
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      tests.push({
        name: "R2 Connection",
        status: "fail",
        message: `Failed to connect: ${errorMessage}`,
      });
    }

    // Test 3: Test bucket access
    // R2 may not support HeadBucketCommand, so we test with ListObjectsV2Command
    // and also try a small test upload to verify write access
    if (R2_BUCKET_NAME_EXPORT) {
      try {
        // First, try to list objects (read access test)
        const listCommand = new ListObjectsV2Command({
          Bucket: R2_BUCKET_NAME_EXPORT,
          MaxKeys: 1, // Only list 1 object to test access
        });

        // Log bucket name being tested for debugging
        console.log(`[R2 Test] Testing bucket: "${R2_BUCKET_NAME_EXPORT}"`);

        await s3Client.send(listCommand);

        // Then, try a test upload (write access test)
        const testKey = `test-access-${Date.now()}.txt`;
        const testContent = Buffer.from("R2 access test");

        try {
          const putCommand = new PutObjectCommand({
            Bucket: R2_BUCKET_NAME_EXPORT,
            Key: testKey,
            Body: testContent,
            ContentType: "text/plain",
          });

          await s3Client.send(putCommand);

          // Clean up test file
          try {
            const deleteCommand = new DeleteObjectCommand({
              Bucket: R2_BUCKET_NAME_EXPORT,
              Key: testKey,
            });
            await s3Client.send(deleteCommand);
          } catch {
            // Ignore cleanup errors - test file may be cleaned up later
          }

          tests.push({
            name: "Bucket Access",
            status: "pass",
            message: `Bucket "${R2_BUCKET_NAME_EXPORT}" is accessible (read & write)`,
          });
        } catch (uploadError) {
          const uploadErrorMessage =
            uploadError instanceof Error
              ? uploadError.message
              : "Unknown error";
          const uploadErrorCode =
            (uploadError as { $metadata?: { httpStatusCode?: number } })
              ?.$metadata?.httpStatusCode || "N/A";
          tests.push({
            name: "Bucket Access",
            status: "fail",
            message: `Bucket readable but write failed: ${uploadErrorMessage} (HTTP ${uploadErrorCode})`,
          });
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        const errorWithMetadata = error as {
          $metadata?: { httpStatusCode?: number };
          name?: string;
        };
        const errorCode = errorWithMetadata?.$metadata?.httpStatusCode || "N/A";
        const errorName = errorWithMetadata?.name || "Unknown";

        let detailedMessage = `Cannot access bucket: ${errorName} (HTTP ${errorCode}) - ${errorMessage}`;

        // Add helpful suggestions for common errors
        if (errorName === "NoSuchBucket" || errorCode === 404) {
          detailedMessage += `\n\n💡 Suggestion: Check that bucket name "${R2_BUCKET_NAME_EXPORT}" exists in your Cloudflare R2 dashboard and matches exactly (case-sensitive).`;
        } else if (errorCode === 403) {
          detailedMessage += `\n\n💡 Suggestion: Check that your API token has permission to access bucket "${R2_BUCKET_NAME_EXPORT}".`;
        }

        tests.push({
          name: "Bucket Access",
          status: "fail",
          message: detailedMessage,
        });
      }
    } else {
      tests.push({
        name: "Bucket Access",
        status: "fail",
        message: "R2_BUCKET_NAME is not set in environment variables",
      });
    }

    // Add bucket name info to response for debugging
    const bucketInfo = R2_BUCKET_NAME_EXPORT
      ? { bucketName: R2_BUCKET_NAME_EXPORT }
      : { bucketName: "Not configured" };

    // Calculate overall status
    const allPassed = tests.every((test) => test.status === "pass");
    const passedCount = tests.filter((test) => test.status === "pass").length;
    const totalCount = tests.length;

    return NextResponse.json(
      {
        success: allPassed,
        summary: {
          passed: passedCount,
          total: totalCount,
          status: allPassed
            ? "All tests passed"
            : `${passedCount}/${totalCount} tests passed`,
        },
        tests,
        bucketInfo,
        timestamp: new Date().toISOString(),
      },
      { status: allPassed ? 200 : 500 }
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
