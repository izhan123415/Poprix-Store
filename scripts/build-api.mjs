import esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['server/vercelEntry.ts'],
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'cjs',
  packages: 'external',
  outfile: 'api/index.cjs',
  footer: {
    js: 'if (typeof module.exports === "object" && typeof module.exports.default === "function") { const fn = module.exports.default; fn.default = fn; module.exports = fn; }',
  },
});

console.log('Built api/index.cjs for Vercel serverless runtime.');
