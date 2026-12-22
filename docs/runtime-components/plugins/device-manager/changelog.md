---
id: changelog
title: Changelog
sidebar_label: CHANGELOG
---



All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.2] 2026-12-22

### Changed

- Update `agenda` to v6: the jobs are now stored through `@agendajs/mongo-backend`
- Update `@mia-platform/custom-plugin-lib` to v8 (Fastify 5) and `luxon` to 3.6.1
- Review the documentation

## [1.0.1] 2026-11-09

### Security

- Fixed CVE-2026-111497 (Node.js Brotli decoder): Node.js 20 (EOL) replaced by `node:22-alpine` (Node.js >= 22.23.4); the minimum supported Node.js version is now 22

## [1.0.0] 2024-10-29

- First release
