import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_IMAGE_DIMENSION_PX,
  OPTIMIZE_SIZE_THRESHOLD_BYTES,
  computeScaledDimensions,
  shouldOptimizeImageFile,
} from './imageUpload';

test('shouldOptimizeImageFile skips small assets, SVGs, GIFs, and ICOs while selecting large PNG/JPGs', () => {
  assert.equal(
    shouldOptimizeImageFile('small.png', 'image/png', OPTIMIZE_SIZE_THRESHOLD_BYTES),
    false
  );
  assert.equal(shouldOptimizeImageFile('vector.svg', 'image/svg+xml', 900 * 1024), false);
  assert.equal(shouldOptimizeImageFile('anim.gif', 'image/gif', 2 * 1024 * 1024), false);
  assert.equal(shouldOptimizeImageFile('favicon.ico', 'image/x-icon', 600 * 1024), false);
  assert.equal(shouldOptimizeImageFile('hero-banner.png', 'image/png', 4 * 1024 * 1024), true);
  assert.equal(shouldOptimizeImageFile('lookbook.jpg', 'image/jpeg', 950 * 1024), true);
});

test('computeScaledDimensions preserves aspect ratio and caps longest edge at MAX_IMAGE_DIMENSION_PX', () => {
  assert.deepEqual(computeScaledDimensions(1200, 800), { width: 1200, height: 800 });
  const landscape = computeScaledDimensions(3840, 2160);
  assert.equal(landscape.width, MAX_IMAGE_DIMENSION_PX);
  assert.equal(landscape.height, 1080);

  const portrait = computeScaledDimensions(3000, 4000);
  assert.equal(portrait.height, MAX_IMAGE_DIMENSION_PX);
  assert.equal(portrait.width, 1440);
});
