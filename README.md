# playwright-testrail-sync

playwright-testrail-sync is a flexible TypeScript reporter for Playwright Test that seamlessly integrates with TestRail. The reporter automatically creates TestRail Runs and adds test results by matching test case IDs, featuring clean logging, automatic screenshot and video uploads, and comprehensive error handling.

## Installation

```bash
npm install playwright-testrail-sync
```

## Prerequisites

To use TestRail Reporter, you will need to set up the following environment variables:

```
**Required:**
TESTRAIL_HOST: TestRail instance domain name e.g https://testrail.instance.io
TESTRAIL_USERNAME: TestRail email 
TESTRAIL_PASSWORD: TestRail API key (Generate this or use an existing one from the 'My Settings' page on your TestRail instance)
TESTRAIL_PROJECT_ID: TestRail project ID where test runs and results will be added
TESTRAIL_SUITE_ID: The TestRail suite ID associated with the test cases

**Optional:**
TESTRAIL_RUN_NAME: The name of the TestRail test run. If not provided, defaults to "Test Run - YYYY-MM-DD HH:MM:SS" format
TESTRAIL_VERBOSE_LOGGING: Set to true to enable detailed logging for debugging (default: false)
TESTRAIL_RUN_ID: Use existing TestRail run instead of creating new one

### Verbose Logging

You can enable detailed logging in two ways:

**Option 1: Environment Variable (Recommended for CI/CD)**
```bash
TESTRAIL_VERBOSE_LOGGING=true yarn test
```

**Option 2: Environment File (Recommended for Development)**
```bash
# Create .env file in your project root
echo "TESTRAIL_VERBOSE_LOGGING=true" >> .env
```

Additionally, you may provide the TESTRAIL_RUN_ID environment variable to use an existing TestRail test run instead of creating a new one.

## Configuration

### Test Run Names

You can customize the TestRail test run name using the `TESTRAIL_RUN_NAME` environment variable:

**Default behavior:**
- If `TESTRAIL_RUN_NAME` is not set, runs will be named: `Test Run - 2025-01-30 14:30:25`

**Custom run names:**
```bash
# Static name
export TESTRAIL_RUN_NAME="My Custom Test Run"

# Dynamic name with timestamp (recommended)
export TESTRAIL_RUN_NAME="E2E Tests - $(date '+%Y-%m-%d %H:%M:%S')"

# CI/CD pipeline example
export TESTRAIL_RUN_NAME="Build #${BUILD_NUMBER} - ${BRANCH_NAME}"
```

**Examples:**
- `Test Run - 2025-01-30 14:30:25` (default)
- `E2E Tests - 2025-01-30 14:30:25` (custom)
- `Build #123 - main` (CI/CD)
- `Nightly Tests - 2025-01-30` (scheduled)

## Usage

1. Add the TestRailReporter instance to the reporters array in your Playwright Test configuration file ```playwright.config.ts```

**Basic Usage:**
```typescript
const config: PlaywrightTestConfig = {
  reporter: [
    ["list"],
    ["playwright-testrail-sync"]
  ]
  // ...
};

export default config;
```

**With Environment Variables:**
```typescript
const config: PlaywrightTestConfig = {
  reporter: [
    ["list"],
    ["playwright-testrail-sync"]
  ]
  // ...
};

export default config;
```

Then set your environment variables:
```bash
export TESTRAIL_VERBOSE_LOGGING=true
export TESTRAIL_LOG_LEVEL=debug
```

2. In your test files, add TestRail test case IDs to the test case names using the following format: C12345. 

*Example:*

```
test("C12345: Login with valid credentials should succeed", async ({ page }) => {
    // ...
});
```

or if you need to pass multiple case ids:

```
test("C12345 C12346 C12347 Login with valid credentials should succeed", async ({ page }) => {
  // ...
});
```

4. When you execute your tests, you should see this output logs on your terminal:

```
[playwright-testrail-sync]: No Existing 'TESTRAIL_RUN_ID' provided by user... 
[playwright-testrail-sync]: Automatically creating a run... (If you did not provide a run ID)
[playwright-testrail-sync]: New TestRail run has been created: https://<testrail-host>/index.php?/runs/view/<run-id>
[playwright-testrail-sync]: Matched Test Case ID: 12345
[playwright-testrail-sync]: Updating test status for the following TestRail Run ID: <run-id>
[playwright-testrail-sync]: Updated test results for Test Run: https://<testrail-host>/index.php?/runs/view/<run-id>

```
5. Test Run and test case results should be updated

## Video Attachments

By default, the reporter uploads only screenshots and logs to TestRail for optimal viewing experience. Videos are disabled by default because TestRail doesn't support native video playback - users would need to download the video files to view them.

### To Enable Video Uploads

If you want to upload video attachments to TestRail, set the following environment variable:

```bash
TESTRAIL_UPLOAD_VIDEOS=true
```

**Important Notes:**
- Videos uploaded to TestRail require users to **download the files** to view them
- TestRail doesn't support inline video playback
- Video files are larger and will increase upload time
- Consider using screenshots for better TestRail viewing experience

### Video File Support

When enabled, the reporter supports these video formats:
- `.webm` (Playwright default)
- `.mp4`
- `.avi` 
- `.mov`

Note:
The default behaviour is to include all test cases in the automatically generate test run. If you prefer to select specific tests cases, then manually create the run on TestRail, select the relevant test cases and pass the run id to the ```TESTRAIL_RUN_ID``` environment variable

## License
This project is licensed under the [MIT License](/README.md)