const fs = require('fs');
const path = require('path');
const semver = require('semver');

const releaseNotesDir = path.join(__dirname, '..', '..', 'release-notes')

const versionKey = (version) => version.split('.').map(Number)

const compareVersions = (a, b) => {
  const [ka, kb] = [versionKey(a), versionKey(b)]
  for (let i = 0; i < 3; i++) {
    if (ka[i] !== kb[i]) return ka[i] - kb[i]
  }
  return 0
}

// Highest existing release note version lower than newVersion, or undefined
const findPreviousVersion = (newVersion) => fs.readdirSync(releaseNotesDir)
  .map(name => name.match(/^v(\d+\.\d+\.\d+)\.mdx$/))
  .filter(Boolean)
  .map(match => match[1])
  .filter(version => compareVersions(version, newVersion) < 0)
  .sort(compareVersions)
  .pop()

// Version segment of the docs links of a release note, or undefined for the current docs (see CONTRIBUTING.md)
const findDocsVersion = (newVersion) => {
  const rootDir = path.join(__dirname, '..', '..')
  const {current, lts} = JSON.parse(fs.readFileSync(path.join(rootDir, 'versionsMap.json'), {encoding: 'utf8'}))
  const versions = JSON.parse(fs.readFileSync(path.join(rootDir, 'versions.json'), {encoding: 'utf8'}))

  // Newer than the current version: its own versioned docs
  if (!current || semver.gt(newVersion, current)) {
    return newVersion
  }
  // LTS line other than the current version: the docs of that line
  const ltsRange = (lts || []).find(range => semver.satisfies(newVersion, range))
  if (ltsRange && !semver.satisfies(current, ltsRange)) {
    return versions.find(version => semver.satisfies(version, ltsRange))
  }
  return undefined
}

const createMarkdownFile = (newVersion) => {
  let unreleasedMarkdown = fs.readFileSync(path.join(__dirname, './release-note-unreleased.mdx'), {encoding: 'utf8'});
  unreleasedMarkdown = unreleasedMarkdown.replace(/_ACCORDION_VERSION_/g, newVersion.replaceAll('.', '-'))
  const previousVersion = findPreviousVersion(newVersion)
  if (previousVersion) {
    unreleasedMarkdown = unreleasedMarkdown.replace(/_PREV_RELEASE_/g, previousVersion)
  }
  unreleasedMarkdown = unreleasedMarkdown.replace(/_VERSION_/g, newVersion)
  const docsVersion = findDocsVersion(newVersion)
  if (docsVersion) {
    unreleasedMarkdown = unreleasedMarkdown.replaceAll('](/docs/', `](/docs/${docsVersion}/`)
  }

  const fileName = `v${newVersion}.mdx`
  fs.writeFileSync(path.join(releaseNotesDir, fileName), unreleasedMarkdown)
}

const createAccordionFile = (newVersion) => {
  let unreleasedAccordion = fs.readFileSync(path.join(__dirname, './release-note-accordion-unreleased.json'), {encoding: 'utf8'});

  const dir = path.join(__dirname, '..', '..', 'src', 'config', 'release-notes')
  const fileName = `release-note-v${newVersion.replaceAll('.', '-')}.json`
  fs.writeFileSync(path.join(dir, fileName), unreleasedAccordion)
}

const newVersion = process.argv.slice(-1)[0]
    .replace(/^v/, '');

createMarkdownFile(newVersion)
createAccordionFile(newVersion)
