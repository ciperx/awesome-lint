import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import remarkLint from 'remark-lint';
import lint from '../_lint.js';
import headerImageRule from '../../rules/header-image.js';

describe('rules › header-image', () => {
	const config = {
		plugins: [
			remarkLint,
			headerImageRule,
		],
	};

	it('header image - raster image after the heading', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/error-png.md'});
		assert.deepEqual(messages, [
			{
				line: 3,
				ruleId: 'awesome-header-image',
				message: 'Header image must be an SVG or a high-DPI raster image (for example `@2x`), not `media/header.png`',
			},
		]);
	});

	it('header image - svg is fine', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success-svg.md'});
		assert.deepEqual(messages, []);
	});

	it('header image - high dpi raster is fine', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success-2x.md'});
		assert.deepEqual(messages, []);
	});

	it('header image - no header image at all', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success-none.md'});
		assert.deepEqual(messages, []);
	});

	it('header image - html image inline in the heading', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/error-inline-h1.md'});
		assert.deepEqual(messages, [
			{
				line: 1,
				ruleId: 'awesome-header-image',
				message: 'Header image must be an SVG or a high-DPI raster image (for example `@2x`), not `media/header.png`',
			},
		]);
	});

	it('header image - svg inline in the heading is fine', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success-inline-h1.md'});
		assert.deepEqual(messages, []);
	});

	it('header image - markdown image in the heading', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/error-md-h1.md'});
		assert.deepEqual(messages, [
			{
				line: 1,
				ruleId: 'awesome-header-image',
				message: 'Header image must be an SVG or a high-DPI raster image (for example `@2x`), not `media/header.png`',
			},
		]);
	});

	it('header image - the Awesome badge is not a header image', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success-badge-only.md'});
		assert.deepEqual(messages, []);
	});

	it('header image - an html badge is not a header image', async () => {
		const messages = await lint({config, filename: 'test/fixtures/header-image/success-badge-inline.md'});
		assert.deepEqual(messages, []);
	});
});
