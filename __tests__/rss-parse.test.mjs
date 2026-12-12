import { JSDOM } from 'jsdom';

// The parser uses the browser's DOMParser; borrow jsdom's for tests.
globalThis.DOMParser = new JSDOM('').window.DOMParser;

const { parseRssXml } = await import('../widgets/items/rss-feed-item.js');

const RSS_SAMPLE = `<?xml version="1.0"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <atom:link href="https://example.com/feed.xml" rel="self"/>
    <title>Example RSS</title>
    <link>https://example.com/</link>
    <description>An example</description>
    <image><title>Logo title</title><url>https://example.com/logo.png</url></image>
    <item>
      <title>First post</title>
      <link>https://example.com/1</link>
      <pubDate>Mon, 07 Dec 2026 10:00:00 GMT</pubDate>
      <description>Hello</description>
    </item>
  </channel>
</rss>`;

const ATOM_SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title type="text">Example Atom</title>
  <subtitle>Atom subtitle</subtitle>
  <link rel="self" href="https://example.org/feed/atom/"/>
  <link rel="alternate" href="https://example.org/"/>
  <entry>
    <title>Atom entry</title>
    <link rel="alternate" href="https://example.org/entry1"/>
    <updated>2026-12-08T12:00:00Z</updated>
    <published>2026-12-07T12:00:00Z</published>
    <summary type="html">&lt;img src="https://example.org/pic.jpg"&gt; Summary text</summary>
  </entry>
  <entry>
    <title>Second entry</title>
    <link href="https://example.org/entry2"/>
    <updated>2026-12-09T12:00:00Z</updated>
  </entry>
</feed>`;

describe('parseRssXml with RSS 2.0', () => {
  const result = parseRssXml(RSS_SAMPLE, 'https://example.com/feed.xml');

  it('uses the channel title, not the image title', () => {
    expect(result.feed.title).toBe('Example RSS');
  });

  it('skips the empty atom:link and uses the text link', () => {
    expect(result.feed.link).toBe('https://example.com/');
  });

  it('parses items', () => {
    expect(result.source).toBe('rss');
    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      title: 'First post',
      link: 'https://example.com/1',
      contentSnippet: 'Hello'
    });
  });
});

describe('parseRssXml with Atom', () => {
  const result = parseRssXml(ATOM_SAMPLE, 'https://example.org/feed/atom/');

  it('reads the feed title and subtitle', () => {
    expect(result.source).toBe('atom');
    expect(result.feed.title).toBe('Example Atom');
    expect(result.feed.description).toBe('Atom subtitle');
  });

  it('prefers the alternate link over the self link', () => {
    expect(result.feed.link).toBe('https://example.org/');
  });

  it('parses entries', () => {
    expect(result.items).toHaveLength(2);
    expect(result.items[0]).toMatchObject({
      title: 'Atom entry',
      link: 'https://example.org/entry1',
      pubDate: '2026-12-07T12:00:00Z',
      thumbnailUrl: 'https://example.org/pic.jpg'
    });
  });

  it('falls back to updated date and a link with no rel', () => {
    expect(result.items[1].pubDate).toBe('2026-12-09T12:00:00Z');
    expect(result.items[1].link).toBe('https://example.org/entry2');
  });
});

describe('parseRssXml with bad input', () => {
  it('throws on malformed XML', () => {
    expect(() => parseRssXml('<rss><channel>', 'x')).toThrow('Invalid RSS/XML');
  });
});
