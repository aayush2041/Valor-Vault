const http = require('http');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

// Mirror parser logic from ProductDescriptionRenderer.jsx
function parseDescriptionBlocks(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return [];

  const lines = normalized.split('\n');
  const blocks = [];
  let currentParagraphLines = [];
  let currentList = null;

  const flushParagraph = () => {
    if (currentParagraphLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        lines: [...currentParagraphLines]
      });
      currentParagraphLines = [];
    }
  };

  const flushList = () => {
    if (currentList && currentList.items.length > 0) {
      blocks.push(currentList);
      currentList = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim()
      });
      continue;
    }

    const bulletMatch = trimmed.match(/^([-•+]|\*(?!\*))\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      if (!currentList || currentList.type !== 'ul') {
        flushList();
        currentList = { type: 'ul', items: [] };
      }
      currentList.items.push(bulletMatch[2].trim());
      continue;
    }

    const orderedMatch = trimmed.match(/^(\d+)[\.\)]\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph();
      if (!currentList || currentList.type !== 'ol') {
        flushList();
        currentList = { type: 'ol', items: [] };
      }
      currentList.items.push(orderedMatch[2].trim());
      continue;
    }

    if (currentList) {
      flushList();
    }
    currentParagraphLines.push(trimmed);
  }

  flushParagraph();
  flushList();

  return blocks;
}

function renderInlineToText(text) {
  if (!text || typeof text !== 'string') return '';
  const sanitized = text.replace(/<\/?[a-zA-Z][^>]*>/g, '');
  const tokens = [];
  const regex = /(\*\*\*[^*]+?\*\*\*|\*\*[^*]+?\*\*|\*[^*]+?\*|___[^_]+?___|__[^_]+?__|_[^_]+?_|`[^`]+?`|~~[^~]+?~~)/g;

  let lastIndex = 0;
  let match;

  while ((match = regex.exec(sanitized)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(sanitized.substring(lastIndex, match.index));
    }
    const t = match[0];
    if (t.startsWith('***') && t.endsWith('***')) {
      tokens.push(t.slice(3, -3));
    } else if (t.startsWith('___') && t.endsWith('___')) {
      tokens.push(t.slice(3, -3));
    } else if (t.startsWith('**') && t.endsWith('**')) {
      tokens.push(t.slice(2, -2));
    } else if (t.startsWith('__') && t.endsWith('__')) {
      tokens.push(t.slice(2, -2));
    } else if (t.startsWith('*') && t.endsWith('*')) {
      tokens.push(t.slice(1, -1));
    } else if (t.startsWith('_') && t.endsWith('_')) {
      tokens.push(t.slice(1, -1));
    } else if (t.startsWith('`') && t.endsWith('`')) {
      tokens.push(t.slice(1, -1));
    } else if (t.startsWith('~~') && t.endsWith('~~')) {
      tokens.push(t.slice(2, -2));
    } else {
      tokens.push(t);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < sanitized.length) {
    tokens.push(sanitized.substring(lastIndex));
  }

  return tokens.map(tok => {
    return tok
      .replace(/^#+\s*/g, '')
      .replace(/^\*\*|\*\*$/g, '')
      .replace(/^__|^__$/g, '');
  }).join('');
}

function simulateRender(rawText) {
  const blocks = parseDescriptionBlocks(rawText);
  const elements = [];

  for (const b of blocks) {
    if (b.type === 'heading') {
      elements.push(`<h${b.level}>${renderInlineToText(b.text)}</h${b.level}>`);
    } else if (b.type === 'paragraph') {
      const renderedLines = b.lines.map(line => renderInlineToText(line));
      elements.push(`<p>${renderedLines.join('<br />')}</p>`);
    } else if (b.type === 'ul') {
      elements.push(`<ul>${b.items.map(item => `<li>${renderInlineToText(item)}</li>`).join('')}</ul>`);
    } else if (b.type === 'ol') {
      elements.push(`<ol>${b.items.map(item => `<li>${renderInlineToText(item)}</li>`).join('')}</ol>`);
    }
  }

  return elements.join('\n');
}

async function run() {
  console.log('====================================================');
  console.log('PRODUCT DESCRIPTION RENDERING SYSTEM TEST');
  console.log('====================================================\n');

  // Step 1: Admin Login
  console.log('[STEP 1] Logging in as Admin...');
  const loginRes = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'bixxstoreshopify@gmail.com', password: 'qaZwsX@12' });

  const token = loginRes.data?.token || loginRes.data?.user?.token;
  if (!token) throw new Error('Admin login failed');
  console.log('✓ Admin authenticated.');

  const adminHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // Step 2: Test 11 - Exact Markdown Description
  const markdownDesc = `### Account Highlights

**Dravion X-Suit — Level 4**
**Inferno Mummy Set**
**M416 Seal — Level 7 MAX**
**8 Kill MSG 20 Lab Gun**
**80/300 Sexxy Mythic**
**Lotus Emeya Supercar**`;

  console.log('\n[STEP 2] Creating Product with Exact Markdown Description (Req 11)...');
  const createRes = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/products',
    method: 'POST',
    headers: adminHeaders
  }, {
    name: 'BGMI Dravion X-Suit Level 4 Account',
    category_id: 'cat_bgmi',
    price: 14999,
    stock: 1,
    description: markdownDesc,
    short_desc: 'Level 4 Dravion X-Suit & Inferno Mummy'
  });

  if (!createRes.data.success) throw new Error('Failed to create product: ' + JSON.stringify(createRes.data));
  const testProductId = createRes.data.id;
  console.log(`✓ Product created with ID: ${testProductId}`);

  // Fetch from storefront endpoint
  console.log('[STEP 3] Fetching product from storefront API...');
  const fetchRes = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${testProductId}`,
    method: 'GET'
  });

  const storefrontProduct = fetchRes.data.product;
  console.log('✓ Product fetched from storefront API.');

  console.log('\n[STEP 4] Verifying Markdown Render Output...');
  const renderedMarkdown = simulateRender(storefrontProduct.description);
  console.log('--- Rendered Storefront Output: ---');
  console.log(renderedMarkdown);
  console.log('-----------------------------------');

  // Verify no literal markdown syntax
  if (renderedMarkdown.includes('###')) throw new Error('FAIL: Rendered output contains literal ###');
  if (renderedMarkdown.includes('**')) throw new Error('FAIL: Rendered output contains literal **');
  if (!renderedMarkdown.includes('<h3>Account Highlights</h3>')) throw new Error('FAIL: Heading not rendered as <h3>');
  if (!renderedMarkdown.includes('Dravion X-Suit — Level 4')) throw new Error('FAIL: Item 1 text missing');
  if (!renderedMarkdown.includes('Lotus Emeya Supercar')) throw new Error('FAIL: Item 6 text missing');
  console.log('✓ Req 11 PASSED: Zero ### or ** in rendered output; <h3> heading and lines formatted cleanly.');

  // Step 5: Test 12 - Plain Text Description
  const plainTextDesc = `Dravion X-Suit Level 4
Inferno Mummy Set
M416 Seal Level 7 MAX
8 Kill MSG 20 Lab Gun
80/300 Sexxy Mythic
Lotus Emeya Supercar`;

  console.log('\n[STEP 5] Updating Product with Plain Text Description (Req 12)...');
  const updateRes = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${testProductId}`,
    method: 'PUT',
    headers: adminHeaders
  }, {
    description: plainTextDesc
  });

  if (!updateRes.data.success) throw new Error('Failed to update product: ' + JSON.stringify(updateRes.data));
  console.log('✓ Product description updated with plain text.');

  // Fetch updated product
  const fetchRes2 = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${testProductId}`,
    method: 'GET'
  });

  const updatedProduct = fetchRes2.data.product;
  const renderedPlainText = simulateRender(updatedProduct.description);
  console.log('--- Rendered Plain Text Output: ---');
  console.log(renderedPlainText);
  console.log('-----------------------------------');

  if (!renderedPlainText.includes('<br />')) throw new Error('FAIL: Plain text lines did not preserve line breaks!');
  const lineCount = renderedPlainText.split('<br />').length;
  if (lineCount < 6) throw new Error(`FAIL: Expected 6 lines, got ${lineCount}`);
  console.log(`✓ Req 12 PASSED: All 6 lines rendered with proper line breaks (<br />)!`);

  // Step 6: Cleanup
  console.log('\n[STEP 6] Cleaning up test product...');
  await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${testProductId}`,
    method: 'DELETE',
    headers: adminHeaders
  });
  console.log('✓ Test product removed cleanly.');

  console.log('\n====================================================');
  console.log('✅ ALL PRODUCT DESCRIPTION RENDERING TESTS PASSED 100%!');
  console.log('====================================================');
}

run().catch(err => {
  console.error('\n❌ TEST FAILED:', err.message);
  process.exit(1);
});
