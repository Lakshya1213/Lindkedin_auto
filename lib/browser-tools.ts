const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
};

export async function searchDuckDuckGo(query: string, maxResults: number = 5): Promise<string> {
  try {
    const res = await fetch('https://lite.duckduckgo.com/lite/', {
      method: 'POST',
      headers: {
        ...HEADERS,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: `q=${encodeURIComponent(query)}`
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const html = await res.text();
    const results: string[] = [];
    
    // Find all <a> tags with class 'result-link'
    const linkMatches: { title: string; url: string }[] = [];
    const aTags = [...html.matchAll(/<a\s+([^>]+)>([\s\S]*?)<\/a>/gi)];
    for (const match of aTags) {
      const attributes = match[1];
      const title = match[2].replace(/<[^>]*>/g, '').trim();
      
      if (/class=['"]result-link['"]/i.test(attributes)) {
        const hrefMatch = attributes.match(/href=['"]([^'"]+)['"]/i);
        if (hrefMatch) {
          let rawUrl = hrefMatch[1];
          let url = rawUrl;
          if (url.includes('uddg=')) {
            try {
              const parsedUrl = new URL(url.startsWith('http') ? url : `https://lite.duckduckgo.com${url}`);
              const uddg = parsedUrl.searchParams.get('uddg');
              if (uddg) url = decodeURIComponent(uddg);
            } catch(e) {}
          }
          linkMatches.push({ title, url });
        }
      }
    }
    
    // Find all snippets
    const snippetMatches: string[] = [];
    const tdSnippets = [...html.matchAll(/<td\s+[^>]*class=['"]result-snippet['"][^>]*>([\s\S]*?)<\/td>/gi)];
    for (const match of tdSnippets) {
      snippetMatches.push(match[1].replace(/<[^>]*>/g, '').trim());
    }
    
    const count = Math.min(maxResults, linkMatches.length);
    for (let i = 0; i < count; i++) {
      const { title, url } = linkMatches[i];
      const snippet = snippetMatches[i] || "";
      results.push(`[${i}] ${title}\nURL: ${url}\nSnippet: ${snippet}\n`);
    }
    
    if (results.length === 0) return "No results found.";
    return results.join('\n');
    
  } catch (error: any) {
    return `Search failed: ${error.message}`;
  }
}

export async function fetchPage(url: string): Promise<string> {
  try {
    const res = await fetch(url, {
      headers: HEADERS,
      signal: AbortSignal.timeout(10000)
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    let html = await res.text();
    
    // Strip specified tags and their contents
    html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ');
    html = html.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ');
    html = html.replace(/<nav\b[^<]*(?:(?!<\/nav>)<[^<]*)*<\/nav>/gi, ' ');
    html = html.replace(/<footer\b[^<]*(?:(?!<\/footer>)<[^<]*)*<\/footer>/gi, ' ');
    html = html.replace(/<header\b[^<]*(?:(?!<\/header>)<[^<]*)*<\/header>/gi, ' ');
    
    // Strip all remaining HTML tags
    html = html.replace(/<[^>]+>/g, ' ');
    
    // Collapse whitespace
    let text = html.replace(/\s+/g, ' ').trim();
    
    if (text.length > 20000) {
      text = text.substring(0, 20000);
    }
    
    return text;
  } catch (error: any) {
    return `Failed to fetch page: ${error.message}`;
  }
}

export async function findInText(text: string, keyword: string): Promise<string> {
  const paragraphs = text.split(/\n+/);
  const keywordLower = keyword.toLowerCase();
  
  const matches = paragraphs.filter(p => p.toLowerCase().includes(keywordLower));
  
  if (matches.length === 0) {
    return `No matches found for '${keyword}'`;
  }
  
  let result = matches.join('\n');
  if (result.length > 3000) {
    result = result.substring(0, 3000);
  }
  return result;
}
