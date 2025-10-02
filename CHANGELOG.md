# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-10-02

### Added
- **TestRail Integration for Playwright** - Seamless test result synchronization
- **Automatic TestRail run management** - Creates runs or uses existing ones
- **Test case ID extraction** - Supports C12345 format with multiple IDs per test
- **Rich media attachments** - Screenshots, videos, logs with size/type filtering
- **Smart logging system** - Clean output with verbose mode for debugging
- **Flexible configuration** - Environment variables with programmatic overrides
- **Graceful error handling** - Timeout management and connection validation
- **Test status mapping** - Playwright statuses mapped to TestRail statuses
- **Skipped test handling** - Skipped tests remain "Untested" in TestRail
- **Duration formatting** - Proper elapsed time formatting for TestRail
- **ANSI code sanitization** - Clean logs without terminal color codes
- **MIT License** - Open source licensing

### Features
- **Environment variable priority** - Env vars override programmatic config
- **Timeout configuration** - `TESTRAIL_TIMEOUT` for API timeout control
- **Verbose logging** - Debug mode with `TESTRAIL_VERBOSE_LOGGING=true`
- **Custom run naming** - `TESTRAIL_RUN_NAME`
- **Validation modes** - Strict mode and case ID validation
- **Configurable run names** - with `TESTRAIL_RUN_NAME`
