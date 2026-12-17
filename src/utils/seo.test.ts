import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AVOR_FAQ_ITEMS,
  buildHomeSeoMetadata,
  buildLlmsTxt,
  buildProductSeoMetadata,
  buildRobotsTxt,
  buildSitemapXml,
} from './seo';
import { DEFAULT_SETTINGS, SEED_PRODUCTS } from '../../server/storeData';

test('buildHomeSeoMetadata produces ClothingStore, WebSite, ItemList, and FAQPage JSON-LD graph', () => {
  const meta = buildHomeSeoMetadata(DEFAULT_SETTINGS, SEED_PRODUCTS, 'https://avor.pk');
  assert.match(meta.title, /AVOR/);
  assert.match(meta.title, /Pakistan/i);
  assert.match(meta.description, /stitched|unstitched|bridal/i);
  assert.ok(meta.canonicalUrl === 'https://avor.pk');
  assert.equal(meta.ogImage, 'https://avor.pk/og-logo.png');
  const graph = (meta.structuredData['@graph'] as Array<Record<string, unknown>>) || [];
  assert.equal(graph.length, 4);
  const orgNode = graph[0] as Record<string, unknown>;
  assert.equal((orgNode.logo as Record<string, unknown>).url, 'https://avor.pk/search-dp.png');
  assert.doesNotMatch(String(orgNode.paymentAccepted), /Visa|Mastercard|SadaPay|NayaPay/i);
  const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
  assert.ok(faqNode);
  assert.ok(Array.isArray(faqNode.mainEntity) && faqNode.mainEntity.length === AVOR_FAQ_ITEMS.length);
});

test('buildProductSeoMetadata generates Schema.org Product + Offer + BreadcrumbList', () => {
  const prod = SEED_PRODUCTS[0];
  const meta = buildProductSeoMetadata(prod, DEFAULT_SETTINGS, 'https://avor.pk');
  assert.match(meta.title, new RegExp(prod.title));
  assert.equal(meta.ogType, 'product');
  const graph = (meta.structuredData['@graph'] as Array<Record<string, unknown>>) || [];
  const productNode = graph.find((n) => n['@type'] === 'Product') as Record<string, unknown>;
  assert.ok(productNode);
  assert.equal((productNode.offers as Record<string, unknown>).priceCurrency, 'PKR');
  assert.equal((productNode.offers as Record<string, unknown>).price, String(prod.price));
});

test('buildRobotsTxt allows AI crawlers (GEO) and disallows private owner endpoints', () => {
  const robots = buildRobotsTxt('https://avor.pk');
  assert.match(robots, /Disallow: \/owner/);
  assert.match(robots, /User-agent: GPTBot/);
  assert.match(robots, /Sitemap: https:\/\/avor\.pk\/sitemap\.xml/);
  assert.match(robots, /LLMs: https:\/\/avor\.pk\/llms\.txt/);
});

test('buildSitemapXml and buildLlmsTxt include active women catalog items and FAQs', () => {
  const xml = buildSitemapXml('https://avor.pk', SEED_PRODUCTS);
  assert.match(xml, /<urlset/);
  assert.match(xml, new RegExp(SEED_PRODUCTS[0].slug));

  const llms = buildLlmsTxt('https://avor.pk', DEFAULT_SETTINGS, SEED_PRODUCTS);
  assert.match(llms, /Women's Fashion Pakistan/);
  assert.match(llms, /NOOR IVORY 3-PC RAW SILK PRET/);
  assert.match(llms, /Frequently Asked Questions/);
});
