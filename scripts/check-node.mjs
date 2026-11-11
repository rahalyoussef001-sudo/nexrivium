const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 12)) {
  console.error('Use Node 22.12+ (22.x or 24.x). The project pins Node 22.22.2 in .nvmrc. See DEVELOPMENT.md.');
  process.exit(1);
}
