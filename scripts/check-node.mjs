const [major, minor] = process.versions.node.split('.').map(Number);

if (major < 20 || major >= 23 || (major === 20 && minor < 19)) {
  console.error(
    `Unsupported Node.js ${process.versions.node}. Use Node.js 22 LTS (recommended: 22.17.0).`,
  );
  console.error('Run: nvm install 22.17.0 && nvm use 22.17.0');
  process.exit(1);
}

console.log(`Node.js ${process.versions.node} is supported.`);
