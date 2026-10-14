import { useSidebar } from './sidebar'

describe('sidebar', () => {
  it('starts open and toggles', () => {
    expect(useSidebar.getState().open).toBe(true)
    useSidebar.getState().toggle()
    expect(useSidebar.getState().open).toBe(false)
    useSidebar.getState().toggle()
    expect(useSidebar.getState().open).toBe(true)
  })

  it('shows the panel without toggling it closed', () => {
    useSidebar.setState({ open: false })
    useSidebar.getState().show()
    expect(useSidebar.getState().open).toBe(true)
    useSidebar.getState().show()
    expect(useSidebar.getState().open).toBe(true)
  })
})
