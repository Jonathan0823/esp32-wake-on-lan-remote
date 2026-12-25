import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DocSection } from '@/pages/About/components/about-markdown'

describe('About docs', () => {
  it('renders README HTML and points relative images at raw GitHub files', () => {
    const { container } = render(
      <DocSection
        title="Docs"
        sourcePath="docs/x.md"
        sourceDir="docs"
        slug="x"
        markdown={
          '<p align="center"><picture><source srcset="assets/dark.svg"><img src="assets/light.svg" width="240"></picture></p>'
        }
        onLocalLinkClick={() => {}}
      />,
    )
    const raw =
      'https://raw.githubusercontent.com/Jonathan0823/esp32-wake-on-lan-remote/main/docs/assets'
    expect(container.querySelector('img')?.getAttribute('src')).toBe(`${raw}/light.svg`)
    expect(container.querySelector('img')?.getAttribute('width')).toBe('240')
    expect(container.querySelector('source')?.getAttribute('srcset')).toBe(`${raw}/dark.svg`)
  })

  it('labels GitHub alerts instead of showing the marker', () => {
    const { container } = render(
      <DocSection
        title="Docs"
        sourcePath="README.md"
        sourceDir=""
        slug="x"
        markdown={'> [!IMPORTANT]\n> Read this.'}
        onLocalLinkClick={() => {}}
      />,
    )
    expect(container.querySelector('blockquote strong')?.textContent).toBe('Important')
    expect(container.textContent).not.toContain('[!IMPORTANT]')
  })
})
