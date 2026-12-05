/**
 * Runs as `preinstall`: refuses to install on Node.js versions that are too old.
 * Kept as plain CommonJS-compatible JavaScript with zero dependencies.
 */
const MINIMUM_NODE_MAJOR = 20

const currentMajor = Number.parseInt(process.versions.node.split('.')[0], 10)

if (currentMajor < MINIMUM_NODE_MAJOR) {
   console.error(
      `\n❌ @dhilzzkz/baileys requires Node.js ${MINIMUM_NODE_MAJOR}+ to run reliably.\n` +
         `   You are using Node.js ${process.versions.node}.\n` +
         `   Please upgrade to Node.js ${MINIMUM_NODE_MAJOR}+ to proceed.\n`
   )
   process.exit(1)
}
