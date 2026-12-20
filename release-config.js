// Single source of truth for CraftDeck release metadata, links, verified hashes, and fallback assets.
// Verified against GitHub Release v4.1.0 (commit b89522ee6da6d962cc7f286f943cb065a7d838a3) and SHA256SUMS.txt.
// Live GitHub Releases API automatically overrides version, dates, asset names, sizes, and download counts.

export const RELEASE_CONFIG = Object.freeze({
  owner: 'Th3Monarch',
  repo: 'CraftDeck-V4',
  repoUrl: 'https://github.com/Th3Monarch/CraftDeck-V4',
  releasesUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/releases',
  latestReleaseUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/releases/latest',
  apiReleasesUrl: 'https://api.github.com/repos/Th3Monarch/CraftDeck-V4/releases?per_page=10',
  docsUrl: 'https://github.com/Th3Monarch/CraftDeck-V4#readme',
  releaseNotesUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/blob/main/RELEASE_NOTES.md',
  changelogUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/blob/main/CHANGELOG.md',
  licenseUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/blob/main/LICENSE',
  trademarkUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/blob/main/TRADEMARK.md',
  issuesUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/issues',
  discordUrl: 'https://discord.gg/Mw46Dmacma',
  contactEmail: 'craftdeckv4@gmail.com',
  socials: Object.freeze({
    tiktok: 'https://www.tiktok.com/@craftdeck.v4',
    instagram: 'https://www.instagram.com/craftdeckv4/',
    youtube: 'https://www.youtube.com/@craftdeckv4',
  }),
  fallbackRelease: Object.freeze({
    tag: 'v4.1.0',
    version: '4.1.0',
    commit: 'b89522ee6da6d962cc7f286f943cb065a7d838a3',
    publishedAt: '2026-12-20T18:05:16Z',
    isBeta: true,
    sha256SumsUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/releases/download/v4.1.0/SHA256SUMS.txt',
    windowsSetup: Object.freeze({
      name: 'CraftDeck-Setup-v4.1.0.exe',
      sizeLabel: '5.59 MB',
      sha256: '7d7ad30cce65b1240a16f2d2a08d605f321225e942e148a440ca25b2b04d3f0d',
    }),
    windowsPortable: Object.freeze({
      name: 'CraftDeck-Portable-v4.1.0.exe',
      sizeLabel: '16.02 MB',
      sha256: 'f065875e6ab04fa770b611568209d35abfe4ac8c7db8341eb8fae80cd0ab351d',
    }),
    linuxAppImage: Object.freeze({
      name: 'CraftDeck-v4.1.0-linux-x86_64.AppImage',
      sizeLabel: '7.00 MB',
      sha256: '6d6dcf2d2d0abce15886f96845373232e1a27ed6076f52254ad90bf30a980b69',
    }),
    linuxDeb: Object.freeze({
      name: 'CraftDeck-v4.1.0-linux-amd64.deb',
      sizeLabel: '5.67 MB',
      sha256: '671b822a2603f5a5f01259f00cea5dacc4912058ceb98d9e9420ab1c3671d8d3',
    }),
  }),
  verifiedHashes: Object.freeze({
    'v4.1.0': Object.freeze({
      'CraftDeck-Setup-v4.1.0.exe': '7d7ad30cce65b1240a16f2d2a08d605f321225e942e148a440ca25b2b04d3f0d',
      'CraftDeck-Portable-v4.1.0.exe': 'f065875e6ab04fa770b611568209d35abfe4ac8c7db8341eb8fae80cd0ab351d',
      'CraftDeck-v4.1.0-linux-x86_64.AppImage': '6d6dcf2d2d0abce15886f96845373232e1a27ed6076f52254ad90bf30a980b69',
      'CraftDeck-v4.1.0-linux-amd64.deb': '671b822a2603f5a5f01259f00cea5dacc4912058ceb98d9e9420ab1c3671d8d3',
    }),
  }),
});
