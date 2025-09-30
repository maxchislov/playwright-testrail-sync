# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-01-30

### Added
- Modern TypeScript integration for Playwright and TestRail
- Automatic TestRail run creation and test result synchronization
- Test case ID extraction from test titles (C12345 format)
- Attachment upload support (screenshots, logs, videos)
- Smart logging system with verbose mode control
- Environment variable configuration
- MIT License

### Features
- Seamless integration with Playwright Test
- Support for multiple TestRail case IDs per test
- Smart logging: minimal logs by default, detailed logs when `TESTRAIL_VERBOSE_LOGGING=true`
- User-friendly error messages and validation
- Configurable run names with `TESTRAIL_RUN_NAME`
