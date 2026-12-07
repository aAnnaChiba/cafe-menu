import type { Menu, MenuItem } from '../types'
import MenuItemCard from './MenuItemCard'

interface Props {
  menu: Menu
}

interface MatSheet {
  key: string
  item: MenuItem
}

const TARGET_CATEGORY_IDS = new Set(['coffee', 'tea'])

// Coffee と Tea の各メニュー（brews がある場合は抽出法ごとに展開）を
// 1品＝A4 1ページとして出力するためのリストに整形する。
function expandDrinkSheets(menu: Menu): MatSheet[] {
  const sheets: MatSheet[] = []

  for (const category of menu.categories) {
    if (!TARGET_CATEGORY_IDS.has(category.id)) continue

    category.items.forEach((item, itemIndex) => {
      if (item.brews && item.brews.length > 0) {
        item.brews.forEach((brew, brewIndex) => {
          sheets.push({
            key: `${category.id}-${itemIndex}-${brewIndex}`,
            item: {
              ...item,
              brewMethod: brew.brewMethod,
              description: brew.description,
              flavor: brew.flavor,
              grind: brew.grind ?? item.grind,
              temperature: brew.temperature ?? item.temperature,
              brews: undefined,
            },
          })
        })
      } else {
        sheets.push({
          key: `${category.id}-${itemIndex}`,
          item,
        })
      }
    })
  }

  return sheets
}

// コーヒー・紅茶を上に置く紙用のレイアウト（上側余白、下側に MenuItemCard）。
function DrinkMatView({ menu }: Props) {
  const sheets = expandDrinkSheets(menu)

  return (
    <div className="mat-view">
      {sheets.map(({ key, item }) => (
        <section key={key} className="mat-page">
          <div className="mat-page__card">
            <MenuItemCard item={item} />
          </div>
        </section>
      ))}
    </div>
  )
}

export default DrinkMatView
