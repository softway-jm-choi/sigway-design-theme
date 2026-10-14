import { groupByAge } from './group-by-age'

// 2026-10-06 15:00 (로컬 시각)
const NOW = new Date(2026, 9, 6, 15).getTime()
const at = (month: number, day: number, hour = 12) => new Date(2026, month - 1, day, hour).getTime()
const item = (name: string, time: number) => ({ name, time })

describe('groupByAge', () => {
  it('puts newest-first items under today, yesterday, last 7 days, last 30 days and older', () => {
    const items = [
      item('오늘 새벽', at(10, 6, 0)),
      item('어제 밤', at(10, 5, 23)),
      item('사흘 전', at(10, 3)),
      item('엿새 전', at(9, 30)),
      item('보름 전', at(9, 21)),
      item('29일 전', at(9, 7)),
      item('한 달 넘음', at(9, 6)),
    ]

    const groups = groupByAge(items, (value) => value.time, NOW)

    expect(groups.map((group) => [group.age, group.items.map((value) => value.name)])).toEqual([
      ['today', ['오늘 새벽']],
      ['yesterday', ['어제 밤']],
      ['week', ['사흘 전', '엿새 전']],
      ['month', ['보름 전', '29일 전']],
      ['older', ['한 달 넘음']],
    ])
  })

  it('leaves out groups with nothing in them', () => {
    const groups = groupByAge([item('보름 전', at(9, 21))], (value) => value.time, NOW)

    expect(groups.map((group) => group.age)).toEqual(['month'])
  })
})
