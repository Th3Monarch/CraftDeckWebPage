// Single source of truth for CraftDeck release metadata, links, verified hashes, and fallback assets.
// Verified against GitHub Release v4.2.0 (commit 7ab8374903d3407670248326b60ff41c4dfd8d55) and SHA256SUMS.txt.
// Live /api/updates (with GitHub Releases API fallback) automatically overrides version, dates, asset names, sizes, and hashes.

export const RELEASE_CONFIG = Object.freeze({
  owner: 'Th3Monarch',
  repo: 'CraftDeck-V4',
  repoUrl: 'https://github.com/Th3Monarch/CraftDeck-V4',
  releasesUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/releases',
  latestReleaseUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/releases/latest',
  updatesApiUrl: '/api/updates?channel=stable&includeReleases=1',
  apiReleasesUrl: 'https://api.github.com/repos/Th3Monarch/CraftDeck-V4/releases?per_page=10',
  docsUrl: 'docs.html',
  githubReadmeUrl: 'https://github.com/Th3Monarch/CraftDeck-V4#readme',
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
    tag: 'v4.2.0',
    version: '4.2.0',
    commit: '7ab8374903d3407670248326b60ff41c4dfd8d55',
    publishedAt: '2026-12-23T14:38:53Z',
    isBeta: true,
    sha256SumsUrl: 'https://github.com/Th3Monarch/CraftDeck-V4/releases/download/v4.2.0/SHA256SUMS.txt',
    windowsSetup: Object.freeze({
      name: 'CraftDeck-Setup-v4.2.0.exe',
      sizeLabel: '7.22 MB',
      sha256: '08b45509949909d7256412d2d0d85875bc4ed72244be047a6bf84577bedc3519',
    }),
    windowsPortable: Object.freeze({
      name: 'CraftDeck-Portable-v4.2.0.exe',
      sizeLabel: '18.69 MB',
      sha256: 'e8530ab4a98fe7dc060431d13c8e939fdbabcfc4ab452d679ef98dfde981707d',
    }),
    linuxAppImage: Object.freeze({
      name: 'CraftDeck-v4.2.0-linux-x86_64.AppImage',
      sizeLabel: '8.69 MB',
      sha256: '654efea30288491a0384a25dcb806e52d23d139ecc15aa5ccab70322225c29fc',
    }),
    linuxDeb: Object.freeze({
      name: 'CraftDeck-v4.2.0-linux-amd64.deb',
      sizeLabel: '7.29 MB',
      sha256: 'bc49353206e23a8812e8f75b7d49f84ead89a2ba5f77bdfe83cdb5755188d934',
    }),
  }),
  verifiedHashes: Object.freeze({
    'v4.2.0': Object.freeze({
      'CraftDeck-Setup-v4.2.0.exe': '08b45509949909d7256412d2d0d85875bc4ed72244be047a6bf84577bedc3519',
      'CraftDeck-Portable-v4.2.0.exe': 'e8530ab4a98fe7dc060431d13c8e939fdbabcfc4ab452d679ef98dfde981707d',
      'CraftDeck-v4.2.0-linux-x86_64.AppImage': '654efea30288491a0384a25dcb806e52d23d139ecc15aa5ccab70322225c29fc',
      'CraftDeck-v4.2.0-linux-amd64.deb': 'bc49353206e23a8812e8f75b7d49f84ead89a2ba5f77bdfe83cdb5755188d934',
    }),
    'v4.1.1': Object.freeze({
      'CraftDeck-Setup-v4.1.1.exe': '00c05172b9a6a6e2a09c84c0c5acde9735f3482d37df2e4da240ceff1b6ca9a8',
      'CraftDeck-Portable-v4.1.1.exe': '786c3916975eda0be6835ae3683a3249f208f289904432dac0194c39d382d1f0',
      'CraftDeck-v4.1.1-linux-x86_64.AppImage': '4f116a3e39e2cb7431861a40efcf247c92eabb3006450f886e4b9384f6a005cb',
      'CraftDeck-v4.1.1-linux-amd64.deb': 'ce17ee09690b090f142db70b869d516b095db404f5afe7e8ab9e22a8c64c9c8e',
    }),
    'v4.1.0': Object.freeze({
      'CraftDeck-Setup-v4.1.0.exe': '7d7ad30cce65b1240a16f2d2a08d605f321225e942e148a440ca25b2b04d3f0d',
      'CraftDeck-Portable-v4.1.0.exe': 'f065875e6ab04fa770b611568209d35abfe4ac8c7db8341eb8fae80cd0ab351d',
      'CraftDeck-v4.1.0-linux-x86_64.AppImage': '6d6dcf2d2d0abce15886f96845373232e1a27ed6076f52254ad90bf30a980b69',
      'CraftDeck-v4.1.0-linux-amd64.deb': '671b822a2603f5a5f01259f00cea5dacc4912058ceb98d9e9420ab1c3671d8d3',
    }),
  }),
});
