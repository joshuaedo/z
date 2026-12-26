const entities: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
};

// The words of a post, one string per paragraph, without pictures or markup.
export function postParagraphs(content: unknown): string[] {
  const blocks = (content as { blocks?: unknown } | null)?.blocks;
  if (!Array.isArray(blocks)) return [];

  return blocks
    .flatMap((block) => block?.data?.text ?? block?.data?.items ?? [])
    .filter((text): text is string => typeof text === 'string')
    .map((text) =>
      text
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<[^>]+>/g, '')
        .replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (match) => entities[match])
        .trim()
    )
    .filter(Boolean);
}

// The address of the first picture in a post, if it has one.
export function postPicture(content: unknown): string | null {
  const blocks = (content as { blocks?: unknown } | null)?.blocks;
  if (!Array.isArray(blocks)) return null;

  const url = blocks.find((block) => block?.type === 'image')?.data?.file?.url;
  return typeof url === 'string' ? url : null;
}
