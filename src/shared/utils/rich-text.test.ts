import { describe, expect, it } from 'vitest'

import { sanitizeRichTextHtml } from './rich-text'

describe('sanitizeRichTextHtml', () => {
  it('保留常见内容运营标签和安全属性', () => {
    const html = `
      <h2>标题</h2>
      <p><strong>加粗</strong><em>斜体</em><a href="https://example.com" title="示例">链接</a></p>
      <ul><li>条目</li></ul>
      <table><thead><tr><th>列</th></tr></thead><tbody><tr><td>值</td></tr></tbody></table>
      <img src="https://example.com/a.png" alt="图片" title="封面">
    `

    expect(sanitizeRichTextHtml(html)).toContain('<h2>标题</h2>')
    expect(sanitizeRichTextHtml(html)).toContain('<strong>加粗</strong>')
    expect(sanitizeRichTextHtml(html)).toContain('<a href="https://example.com" title="示例">链接</a>')
    expect(sanitizeRichTextHtml(html)).toContain('<table>')
    expect(sanitizeRichTextHtml(html)).toContain('<img src="https://example.com/a.png" alt="图片" title="封面">')
  })

  it('移除脚本、事件属性、危险链接、iframe 和任意 style', () => {
    const html = `
      <p style="color:red" onclick="alert(1)">正文</p>
      <script>alert(1)</script>
      <iframe src="https://example.com"></iframe>
      <a href="javascript:alert(1)">危险链接</a>
      <img src="javascript:alert(1)" onerror="alert(1)" style="width:100px" alt="图片">
    `
    const result = sanitizeRichTextHtml(html)

    expect(result).toContain('<p>正文</p>')
    expect(result).not.toContain('script')
    expect(result).not.toContain('iframe')
    expect(result).not.toContain('onclick')
    expect(result).not.toContain('onerror')
    expect(result).not.toContain('style=')
    expect(result).not.toContain('javascript:')
    expect(result).toContain('<a>危险链接</a>')
    expect(result).toContain('<img alt="图片">')
  })
})
