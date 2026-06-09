import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const SOURCE_EXTENSIONS = new Set(['.ts', '.vue'])
const SKIP_DIRS = new Set(['.git', 'coverage', 'dist', 'node_modules', 'playwright-report', 'test-results'])
const PAGE_IMPORT_RULES = [
  {
    pattern: /from\s+['"][^'"]*(?:\/|^)dto(?:\.ts)?['"]/,
    message: '页面不得直接 import DTO。',
  },
  {
    pattern: /from\s+['"][^'"]*(?:\/|^)mock(?:\.ts)?['"]/,
    message: '页面不得直接 import mock。',
  },
  {
    pattern: /from\s+['"][^'"]*shared\/api\/(?:request|data-source|adapters\/[^'"]*)['"]/,
    message: '页面不得直接 import 数据源。',
  },
]
const BUSINESS_URL_PATTERN = /['"]\/[a-z][a-z0-9-]*\/(?:page|save|delete|detail|update-status|login|logout|profile)['"]/
const FORBIDDEN_API_PATTERN = /\bdataSource\.(?:get|put|patch|delete)\s*\(/
const PERMISSION_PATTERN = /\b(?:role|roles|permission|permissions|rbac|acl|buttonAuth|menuAuth)\b/i

export async function checkArchitecture(options = {}) {
  const rootDir = options.rootDir ?? process.cwd()
  const violations = []
  const files = await listFiles(rootDir)

  await checkPages(rootDir, files, violations)
  await checkFeatureApis(rootDir, files, violations)
  await checkLayerDependencies(rootDir, files, violations)
  await checkMockRegistration(rootDir, files, violations)
  await checkDataSource(rootDir, files, violations)
  await checkPermissionKeywords(rootDir, files, violations)
  await checkPackageJson(rootDir, violations)

  return {
    ok: violations.length === 0,
    violations,
  }
}

async function listFiles(rootDir) {
  const result = []

  await walk(rootDir, result)

  return result.map(filePath => toRelative(rootDir, filePath))
}

async function walk(dir, result) {
  const entries = await readdir(dir, { withFileTypes: true })

  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name))
      continue

    const fullPath = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      await walk(fullPath, result)
      continue
    }

    if (entry.isFile())
      result.push(fullPath)
  }
}

async function checkPages(rootDir, files, violations) {
  const pageFiles = files.filter(filePath => filePath.startsWith('src/pages/') && SOURCE_EXTENSIONS.has(path.extname(filePath)))

  for (const filePath of pageFiles) {
    const content = await readProjectFile(rootDir, filePath)

    for (const rule of PAGE_IMPORT_RULES) {
      if (rule.pattern.test(content))
        addViolation(violations, filePath, rule.message)
    }

    if (BUSINESS_URL_PATTERN.test(content))
      addViolation(violations, filePath, '页面不得散写业务请求 URL。')
  }
}

async function checkFeatureApis(rootDir, files, violations) {
  const apiFiles = files.filter(filePath => /^src\/features\/[^/]+\/api\.ts$/.test(filePath))

  for (const filePath of apiFiles) {
    const content = await readProjectFile(rootDir, filePath)

    if (FORBIDDEN_API_PATTERN.test(content))
      addViolation(violations, filePath, '业务 API 只能通过 DataSource.post() 发起请求。')

    if ((/\bApiResult\b/.test(content) || /\bdataSource\.post\s*</.test(content)) && !/\bunwrapApiResult(?:\s*<[^>]+>)?\s*\(/.test(content))
      addViolation(violations, filePath, '业务 API 必须使用 unwrapApiResult() 解包 ApiResult。')

    if (/\bresult\.data\b/.test(content))
      addViolation(violations, filePath, '业务 API 不得直接读取 ApiResult.data。')

    if (/:\s*Promise<[^;\n{=]*\b\w*Dto\b[^;\n{=]*>/.test(content))
      addViolation(violations, filePath, '业务 API 返回类型不得暴露 DTO。')
  }
}

async function checkLayerDependencies(rootDir, files, violations) {
  const sourceFiles = files.filter(filePath => filePath.startsWith('src/') && SOURCE_EXTENSIONS.has(path.extname(filePath)))

  for (const filePath of sourceFiles) {
    const content = await readProjectFile(rootDir, filePath)

    if (filePath.startsWith('src/shared/')) {
      if (hasImportFrom(content, '@/features/'))
        addViolation(violations, filePath, 'shared 不得依赖 features。')

      if (hasImportFrom(content, '@/pages/'))
        addViolation(violations, filePath, 'shared 不得依赖 pages。')
    }

    const featureModule = filePath.match(/^src\/features\/([^/]+)\//)?.[1]

    if (!featureModule)
      continue

    for (const importedModule of findFeatureImports(content)) {
      if (importedModule !== featureModule)
        addViolation(violations, filePath, 'feature 模块不得依赖其他 feature 模块。')
    }
  }
}

async function checkMockRegistration(rootDir, files, violations) {
  const registerPath = 'src/features/register-mocks.ts'
  const registerContent = files.includes(registerPath) ? await readProjectFile(rootDir, registerPath) : ''
  const mockFiles = files.filter(filePath => /^src\/features\/[^/]+\/mock\.ts$/.test(filePath))

  for (const filePath of mockFiles) {
    const content = await readProjectFile(rootDir, filePath)
    const exportedFunctions = [...content.matchAll(/export\s+function\s+(register\w+MockRoutes)\s*\(/g)]
      .map(match => match[1])

    for (const functionName of exportedFunctions) {
      if (!registerContent.includes(functionName))
        addViolation(violations, filePath, `mock 必须在 register-mocks.ts 注册：${functionName}。`)
    }
  }
}

async function checkDataSource(rootDir, files, violations) {
  const dataSourcePath = 'src/shared/api/data-source.ts'

  if (!files.includes(dataSourcePath))
    return

  const content = await readProjectFile(rootDir, dataSourcePath)

  if (/\b(?:get|put|patch|delete)\s*</.test(content) || /\b(?:get|put|patch|delete)\s*\(/.test(content))
    addViolation(violations, dataSourcePath, 'DataSource 只允许暴露 post() 方法。')
}

async function checkPermissionKeywords(rootDir, files, violations) {
  const sourceFiles = files.filter(filePath => filePath.startsWith('src/') && SOURCE_EXTENSIONS.has(path.extname(filePath)))

  for (const filePath of sourceFiles) {
    const content = await readProjectFile(rootDir, filePath)

    if (PERMISSION_PATTERN.test(content))
      addViolation(violations, filePath, '不得新增权限相关字段或裁剪逻辑。')
  }
}

async function checkPackageJson(rootDir, violations) {
  const packagePath = path.join(rootDir, 'package.json')

  try {
    const packageJson = JSON.parse(await readFile(packagePath, 'utf8'))
    const sections = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']

    for (const section of sections) {
      for (const [name, version] of Object.entries(packageJson[section] ?? {})) {
        if (version === 'latest')
          addViolation(violations, 'package.json', `package.json 不得使用 latest 版本：${section}.${name}。`)
      }
    }
  }
  catch (error) {
    addViolation(violations, 'package.json', `无法读取 package.json：${error.message}`)
  }
}

function addViolation(violations, filePath, message) {
  violations.push({ filePath, message })
}

function hasImportFrom(content, prefix) {
  return parseImportSpecifiers(content).some(specifier => specifier.startsWith(prefix))
}

function findFeatureImports(content) {
  const modules = new Set()

  for (const specifier of parseImportSpecifiers(content)) {
    const aliasMatch = specifier.match(/^@\/features\/([^/]+)\//)
    const relativeMatch = specifier.match(/^\.\.\/([^/]+)\//)
    const moduleName = aliasMatch?.[1] ?? relativeMatch?.[1]

    if (moduleName)
      modules.add(moduleName)
  }

  return modules
}

function parseImportSpecifiers(content) {
  return [...content.matchAll(/\bimport(?:\s+type)?(?:[\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g)]
    .map(match => match[1])
}

async function readProjectFile(rootDir, filePath) {
  return readFile(path.join(rootDir, filePath), 'utf8')
}

function toRelative(rootDir, filePath) {
  return path.relative(rootDir, filePath).split(path.sep).join('/')
}

async function runCli() {
  const result = await checkArchitecture()

  if (result.ok) {
    console.log('架构检查通过。')
    return
  }

  console.error('架构检查失败：')

  for (const violation of result.violations)
    console.error(`- ${violation.filePath}: ${violation.message}`)

  process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await runCli()
