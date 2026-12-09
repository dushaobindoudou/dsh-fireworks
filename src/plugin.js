import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export const name = 'fireworks-workbench'
export const inject = ['skills']

const instructions = new URL('../skills/fireworks-workbench/SKILL.md', import.meta.url)
const candidate = {
  name,
  description: '用带标签的 JSON 样本比较 Fireworks AI 模型，解释评测结果，并在 DeepSeek Harness 中验证选定模型。Compare Fireworks models on labelled examples and verify the chosen model in DSH.',
  provider: name,
  invocation: { modelInvocable: true, userInvocable: true },
  resourceBase: { kind: 'directory', path: fileURLToPath(new URL('.', instructions)) },
  source: 'bundled',
  rank: 600,
  locator: instructions,
}

export function apply(ctx) {
  ctx.skills.registerProvider(() => ({
    name,
    async list() {
      return [candidate]
    },
    async get() {
      const { locator, rank, ...summary } = candidate
      return { ...summary, content: await readFile(instructions, 'utf8') }
    },
  }))
}
