const ALLOWED_TAGS = new Set([
  'a',
  'b',
  'blockquote',
  'br',
  'code',
  'em',
  'figcaption',
  'figure',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'i',
  'img',
  'li',
  'ol',
  'p',
  'pre',
  's',
  'strong',
  'table',
  'tbody',
  'td',
  'tfoot',
  'th',
  'thead',
  'tr',
  'u',
  'ul',
])

const DROP_WITH_CONTENT_TAGS = new Set([
  'embed',
  'form',
  'iframe',
  'math',
  'object',
  'script',
  'style',
  'svg',
])

export function sanitizeRichTextHtml(html: string): string {
  if (typeof document === 'undefined')
    return ''

  const container = document.createElement('div')
  container.innerHTML = html

  sanitizeChildren(container)

  return container.innerHTML
}

function sanitizeChildren(parent: Node) {
  for (const child of [...parent.childNodes])
    sanitizeNode(child)
}

function sanitizeNode(node: Node) {
  if (node.nodeType === Node.TEXT_NODE)
    return

  if (node.nodeType !== Node.ELEMENT_NODE) {
    node.parentNode?.removeChild(node)
    return
  }

  const element = node as HTMLElement
  const tagName = element.tagName.toLowerCase()

  if (DROP_WITH_CONTENT_TAGS.has(tagName)) {
    element.remove()
    return
  }

  if (!ALLOWED_TAGS.has(tagName)) {
    unwrapElement(element)
    return
  }

  sanitizeChildren(element)
  sanitizeAttributes(element, tagName)
}

function unwrapElement(element: HTMLElement) {
  const parent = element.parentNode

  if (!parent)
    return

  while (element.firstChild)
    parent.insertBefore(element.firstChild, element)

  parent.removeChild(element)
}

function sanitizeAttributes(element: HTMLElement, tagName: string) {
  const attributes = new Map([...element.attributes].map(attribute => [attribute.name.toLowerCase(), attribute.value]))

  for (const attribute of [...element.attributes])
    element.removeAttribute(attribute.name)

  if (tagName === 'a') {
    setSafeUrlAttribute(element, attributes, 'href')
    setTextAttribute(element, attributes, 'title')
    return
  }

  if (tagName === 'img') {
    setSafeUrlAttribute(element, attributes, 'src')
    setTextAttribute(element, attributes, 'alt')
    setTextAttribute(element, attributes, 'title')
    return
  }

  if (tagName === 'td' || tagName === 'th') {
    setIntegerAttribute(element, attributes, 'colspan')
    setIntegerAttribute(element, attributes, 'rowspan')
  }
}

function setSafeUrlAttribute(element: HTMLElement, attributes: Map<string, string>, name: string) {
  const value = attributes.get(name)

  if (value && isSafeUrl(value))
    element.setAttribute(name, value)
}

function setTextAttribute(element: HTMLElement, attributes: Map<string, string>, name: string) {
  const value = attributes.get(name)

  if (value)
    element.setAttribute(name, value)
}

function setIntegerAttribute(element: HTMLElement, attributes: Map<string, string>, name: string) {
  const value = attributes.get(name)

  if (value && /^\d+$/.test(value))
    element.setAttribute(name, value)
}

function isSafeUrl(value: string) {
  const normalized = value.trim().toLowerCase()

  return normalized.startsWith('https://')
    || normalized.startsWith('http://')
    || normalized.startsWith('/')
    || normalized.startsWith('#')
}
