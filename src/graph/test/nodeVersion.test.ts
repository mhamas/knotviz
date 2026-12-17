import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// One Node version everywhere: `.node-version` names it exactly, and CI installs what that file
// names (deployment hosts read the same file). A version written into a workflow lets a laptop,
// CI and the production build drift onto different releases.
describe('the Node version', () => {
  it('.node-version names one exact release', () => {
    expect(readFileSync('.node-version', 'utf8').trim()).toMatch(/^v?\d+\.\d+\.\d+$/)
  })

  it('every workflow step that sets up Node reads .node-version', () => {
    for (const file of readdirSync('.github/workflows')) {
      const workflow = readFileSync(`.github/workflows/${file}`, 'utf8')
      const setups = workflow.match(/uses: actions\/setup-node@/g) ?? []
      const fromFile = workflow.match(/^\s*node-version-file: \.node-version$/gm) ?? []
      expect(fromFile.length, file).toBe(setups.length)
      expect(workflow, file).not.toMatch(/^\s*node-version:/m)
    }
  })
})
