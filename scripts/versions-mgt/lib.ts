import { execSync } from 'node:child_process'
import fs from 'node:fs/promises'

import { diff, satisfies } from 'semver'

import versionsMap from '../../versionsMap.json'

export type VersionsMap = { 
    "current": string,
  "next": string | null,
  "lts": string[] | null
}

export const isCurrentVersionLts = () => versionsMap.lts.some((range) => satisfies(versionsMap.current, range))

export const isNextVersionAPatchOfCurrent = () => diff(versionsMap.current, versionsMap.next!) === 'patch'

export const assertGitTreeClean = () => {
    try {
    const gitStatus = execSync('git status --porcelain', { encoding: 'utf-8' })
    
    if (gitStatus.trim() !== '') {
      console.error('Git tree is not clean. Please commit or stash your changes.')
      process.exit(1)
    }
  } catch (error) {
    console.error('Error checking git status:', error)
    process.exit(1)
  }
}

const rewriteFile = async (filePath: string, rewrite: (file: string) => string) => {
  const file = await fs.readFile(filePath, { encoding: 'utf8', flag: 'r' })
  
  const updatedFile = rewrite(file)

  await fs.writeFile(filePath, updatedFile)
}

// Versions of the release notes in the 'release-notes/' directory (current major only), e.g. '15.1.0'
export const releaseNoteVersions = async (): Promise<string[]> => {
  const files = await fs.readdir('release-notes')
  return files
    .map((file) => file.match(/^v(\d+\.\d+\.\d+)\.mdx?$/)?.[1])
    .filter((version): version is string => Boolean(version))
}

/**
 * Replace a docs link in the major overview pages of the 'release-notes/' directory (current major only),
 * e.g. 'mia-platform-v15.mdx', which collect the features of several releases and are not versioned.
 */
export const updateOverviewLinks = async (oldLink: string, newLink: string) => {
  const files = await fs.readdir('release-notes')
  for (const file of files.filter((name) => /^mia-platform-v\d+\.mdx?$/.test(name))) {
    await rewriteFile(`release-notes/${file}`, (content) => content.replaceAll(oldLink, newLink))
  }
}

// Links to the current docs:'/docs/...' but not '/docs/<version>/...' or '/docs/next/...'
const currentDocsLink = /\/docs\/(?!(?:\d+\.\d+\.\d+|next)\/)/g

/**
 * Point the current docs links of a release note to a versioned docs folder,
 * e.g. when the release note belongs to an LTS line that is no longer the current version.
 */
export const versionReleaseNoteLinks = async (version: string, docsVersion: string) => {
  await rewriteReleaseNote(version, (file) => file.replace(currentDocsLink, `/docs/${docsVersion}/`))
}

export const updateReleaseNoteLinks = async (version: string, oldLink: string, newLink: string) => {
  await rewriteReleaseNote(version, (file) => file.replaceAll(oldLink, newLink))
}

const rewriteReleaseNote = async (version: string, rewrite: (file: string) => string) => {
  const rnEntries = fs.glob(`release-notes/v${version}.{md,mdx}`)
  const rnPath = (await rnEntries.next()).value
  if (!rnPath) {
    console.log(`Warning: release note file for version ${version} not found`)
    return
  }

  await rewriteFile(rnPath, rewrite)
  
  const accordionEntries = fs.glob(`src/config/release-notes/release-note-v${version.replaceAll('.', '-')}.json`)
  const accordionPath = (await accordionEntries.next()).value
  if (!accordionPath) {
    console.log(`Warning: release note accordion config file for version ${version} not found`)
    return
  }

  await rewriteFile(accordionPath, rewrite)
}
