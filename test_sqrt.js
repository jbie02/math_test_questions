const katex = require('katex');
const math = '\dfrac{\sqrt{3}}{3}';
console.log('math:', JSON.stringify(math));
const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
console.log('has sqrt class:', html.includes('mord sqrt'));
console.log(html.substring(0, 800));
