import { getImage, inferRemoteSize } from 'astro:assets';
import { ELEMENT_NODE, parse, render, walk } from 'ultrahtml';

// Transform CMS assets at build time so visitors use our compressed, cached files.
export function isCmsImage(src: string): boolean {
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && url.hostname.endsWith('.graphassets.com');
  } catch {
    return false;
  }
}

export async function previewImage(src: string): Promise<string> {
  if (!isCmsImage(src)) return src;
  return (await getImage({ src, inferSize: true, width: 640, format: 'webp', quality: 75 })).src;
}

export async function optimizePostHtml(html: string): Promise<string> {
  const document = parse(html);
  await walk(document, async (node) => {
    if (node.type !== ELEMENT_NODE || node.name !== 'img') return;
    const src = node.attributes.src;
    if (!src || !isCmsImage(src)) return;
    const dimensions = await inferRemoteSize(src);
    // Keep animated GIFs intact; large animations can exceed Sharp's pixel limit.
    if (dimensions.format === 'gif') {
      Object.assign(node.attributes, {
        width: String(dimensions.width),
        height: String(dimensions.height),
        loading: 'lazy',
        decoding: 'async',
      });
      return;
    }
    const width = Math.min(dimensions.width, 1600);
    const image = await getImage({
      src,
      width,
      height: Math.round(width * dimensions.height / dimensions.width),
      widths: [...new Set([400, 640, 960, 1280, width].filter((w) => w <= width))],
      sizes: '(min-width: 768px) 768px, 100vw',
      format: 'webp',
      quality: 75,
    });
    Object.assign(node.attributes, image.attributes, {
      src: image.src,
      srcset: image.srcSet.attribute,
      loading: 'lazy',
      decoding: 'async',
    });
  });
  return render(document);
}
