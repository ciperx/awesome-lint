import {lintRule} from 'unified-lint-rule';
import {visit} from 'unist-util-visit';

const badgeSourcePrefix = 'https://awesome.re/badge';

// `@2x` (and `@3x`) is the usual naming for a high-DPI raster asset, but plenty
// of lists use a `-2x` / `_2x` suffix instead, so accept those too.
const highDpiPattern = /[-.@_][23]x(?=[.-])/i;

const imageSourcePattern = /<img\b[^>]*?\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;

const isBadge = source => source.startsWith(badgeSourcePrefix);

const isSvg = source => /\.svg(?:[?#]|$)/i.test(source);

const isHighDpi = source => highDpiPattern.test(source.split(/[?#]/)[0]);

const isAcceptable = source => isSvg(source) || isHighDpi(source);

function htmlImageSources(value) {
	const sources = [];

	for (const match of value.matchAll(imageSourcePattern)) {
		sources.push(match[1] ?? match[2] ?? '');
	}

	return sources;
}

const headerImageRule = lintRule('remark-lint:awesome-header-image', (ast, file) => {
	const images = [];

	// A header image can be an image inside the first H1…
	let firstHeadingIndex = -1;
	visit(ast, 'heading', (node, index) => {
		if (node.depth !== 1 || firstHeadingIndex !== -1) {
			return;
		}

		firstHeadingIndex = index;

		for (const child of node.children) {
			if (child.type === 'image') {
				images.push({node: child, source: child.url});
			} else if (child.type === 'html') {
				// `<img>` placed inline in the heading line itself.
				for (const source of htmlImageSources(child.value)) {
					images.push({node: child, source});
				}
			}
		}
	});

	if (firstHeadingIndex === -1) {
		return;
	}

	// …or a top-level HTML image directly after the H1, which is the layout most
	// lists use. Only the run of HTML blocks right after the heading counts.
	for (const node of ast.children.slice(firstHeadingIndex + 1)) {
		if (node.type !== 'html') {
			break;
		}

		for (const source of htmlImageSources(node.value)) {
			images.push({node, source});
		}
	}

	if (images.length === 0) {
		return;
	}

	for (const {node, source} of images) {
		if (isBadge(source) || isAcceptable(source)) {
			continue;
		}

		file.message(
			`Header image must be an SVG or a high-DPI raster image (for example \`@2x\`), not \`${source}\``,
			node,
		);
	}
});

export default headerImageRule;
