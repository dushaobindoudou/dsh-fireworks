/**
 * dsh-fireworks — host half.
 *
 * Mounts three things around the same local workbench:
 *  1. the `fireworks-workbench` Skill (packaged workflow),
 *  2. the `fireworks_*` agent tools (chat parity with the panel),
 *  3. the `fireworks` Remote namespace behind the web workbench panel.
 *
 * @module dsh-fireworks
 */

import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { ensureHome, defaultHome } from './lib/home.js'
import { buildToolDefinitions } from './lib/tools.js'
import { installFireworksRemote } from './lib/remote.js'

export const name = 'dsh-fireworks'

/** `typert` first: installFireworksRemote soft-gets it to claim `fireworks/*`. */
export const inject = ['typert']

let z = null
try {
  const { createRequire } = await import('node:module')
  const { realpathSync } = await import('node:fs')
  try {
    const anchor = realpathSync(process.argv?.[1] ?? '')
    z = createRequire(anchor)('@deepseek-ai/schemastery')
    if (!z || typeof z.object !== 'function') z = null
  } catch { /* anchor unavailable → bundled copy */ }
  if (!z) z = (await import('@deepseek-ai/schemastery')).default
} catch (error) {
  throw new Error(`[dsh-fireworks] schemastery 加载失败：${String(error?.message ?? error)}`)
}

export const Config = z.object({
  homeDir: z.string().description('工作台目录（datasets / runs / exports）；留空用 ~/.dsh-fireworks').default(''),
  apiKey: z.string().role('secret').description('可选：直接提供 Fireworks API Key；更推荐在启动 DSH 的 Shell 里设置环境变量').default(''),
  apiKeyEnv: z.string().description('读取 API Key 的环境变量名').default('FIREWORKS_API_KEY'),
}).description('Fireworks 模型工作台配置')

const skillFile = new URL('./skills/fireworks-workbench/SKILL.md', import.meta.url)

function registerSkill(skills) {
  if (!skills || typeof skills.registerProvider !== 'function') return null
  const skillName = 'fireworks-workbench'
  const candidate = {
    name: skillName,
    description: '用带标签的 JSON 样本比较 Fireworks AI 模型，解释评测结果，并在 DeepSeek Harness 中验证选定模型。Compare Fireworks models on labelled examples and verify the chosen model in DSH.',
    provider: skillName,
    invocation: { modelInvocable: true, userInvocable: true },
    resourceBase: { kind: 'directory', path: fileURLToPath(new URL('./skills/fireworks-workbench/', import.meta.url)) },
    source: 'bundled',
    rank: 600,
    locator: fileURLToPath(skillFile),
  }
  return skills.registerProvider(() => ({
    name: skillName,
    async list() { return [candidate] },
    async get() {
      const { locator, rank, ...summary } = candidate
      return { ...summary, content: await readFile(locator, 'utf8') }
    },
  }))
}

/**
 * @param ctx Cordis plugin context.
 * @param config validated row config.
 */
export function apply(ctx, config = {}) {
  const controller = {
    homeDir: config.homeDir || defaultHome(),
    apiKey: config.apiKey || '',
    apiKeyEnv: config.apiKeyEnv || 'FIREWORKS_API_KEY',
  }

  ctx.effect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const paths = await ensureHome(controller.homeDir)
        if (!cancelled) ctx.logger?.info?.(`[dsh-fireworks] workbench at ${paths.home}`)
      } catch (error) {
        ctx.logger?.warn?.(`[dsh-fireworks] ${String(error?.message ?? error)}`)
      }
    })()
    return () => { cancelled = true }
  }, 'dsh-fireworks: workbench home')

  const remote = installFireworksRemote(ctx, controller)

  const tools = typeof ctx.get === 'function' ? ctx.get('tools') : undefined
  if (tools && typeof tools.register === 'function' && remote) {
    for (const def of buildToolDefinitions(remote)) {
      const remove = tools.register(def)
      ctx.effect(() => () => { try { remove() } catch { /* already gone */ } }, `dsh-fireworks: tool ${def.name}`)
    }
  }

  const skills = typeof ctx.get === 'function' ? ctx.get('skills') : undefined
  const removeSkill = registerSkill(skills)
  if (removeSkill) ctx.effect(() => removeSkill, 'dsh-fireworks: skill')
}
