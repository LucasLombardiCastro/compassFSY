# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Full privacy policy at `/privacidade` and `security.txt`.
- Public community files, license and security policy.
- Manual backup and restore runbook.

### Changed

- Company password hashes are no longer serialized to the browser.
- Company and guest sessions are signed with issuer/audience and a shorter
  lifetime; logins clear previous session types.
- Leader role changes now follow a director/coordinator hierarchy.

### Removed

- The unused WhatsApp field from the application.
- Automatic database backup workflow and the `/admin` backup button (manual
  backups until a private destination is configured).
- The real consultant CSV from the repository.

### Security

- Rotated the Supabase service role key and revoked the backup PAT.
- Added dependency audit fixes (0 known vulnerabilities at the time of writing).
- Hardened the Supabase new-user trigger to ignore roles from auth metadata.

## [1.0.0] - 2026-12-02

Initial public-release baseline.
