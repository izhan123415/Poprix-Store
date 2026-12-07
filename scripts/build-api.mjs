import esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['server/vercelEntry.ts'],
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'esm',
  packages: 'external',
  outfile: 'api/index.js',
});

console.log('Built api/index.js (ESM) for Vercel serverless runtime.');
