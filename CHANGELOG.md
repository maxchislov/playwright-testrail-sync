# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2025-10-04

### 🚀 **Major New Features**

#### **Automatic Test Suite Management**
- **Smart test suite detection** - Automatically finds existing suites by name
- **Auto-create test suites** - Creates new suites when none exist
- **Suite validation** - Verifies configured suite IDs exist in TestRail
- **Flexible suite naming** - Uses configurable suite names with fallbacks

#### **Intelligent Test Case Management**
- **Smart test case matching** - Uses fuzzy matching to find existing test cases
- **Auto-create missing test cases** - Creates new cases when none exist
- **Multiple matching strategies** - Exact, normalized, fuzzy, and partial matching
- **Confidence-based matching** - Uses similarity scores to determine best matches
- **Test case mapping** - Maintains mapping between Playwright tests and TestRail cases

#### **Automatic Section Organization**
- **Folder-based section creation** - Creates sections based on test file folders
- **Smart section management** - Reuses existing sections or creates new ones
- **Hierarchical organization** - Groups test cases by their folder structure
- **Section validation** - Ensures sections exist before creating test cases

#### **Enhanced Attachment Handling**
- **Default allow-all file types** - Allows all attachments by default for maximum flexibility
- **User-configurable restrictions** - Optional `allowedTypes` configuration to restrict specific file types
- **File extension-based detection** - More reliable video file detection using extensions
- **Smart video handling** - Configurable video upload with `uploadVideos` setting

#### **API Key Support & Backward Compatibility**
- **Added `apiKey` configuration** as the recommended authentication method
- **Maintained backward compatibility** with existing `password` configuration
- **Updated validation logic** to support both `TESTRAIL_API_KEY` and `TESTRAIL_PASSWORD`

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
