import menuData from './data/menu.json'
import type { Menu } from './types'
import MenuSection from './components/MenuSection'

// menu.json を Menu 型として読み込み。構造が型に合わなければ型エラーになります。
const menu = menuData as Menu

function App() {
  return (
    <div className="app">
      {/* スクロールに追従する左サイドバー（ロゴ＋ナビ）。
          スマホでは上部の横バーに切り替わる（CSSのメディアクエリ） */}
      <aside className="sidebar">
        <h1 className="sidebar__title">
          <img
            className="site-logo"
            src="images/a-ted-cafe-logo.png"
            alt={menu.cafeName}
          />
        </h1>
        <nav className="site-nav">
          {menu.categories.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="site-nav__link">
              {c.name}
            </a>
          ))}
        </nav>
        <div className="sidebar__actions">
          <button
            type="button"
            className="print-button"
            onClick={() => window.print()}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            印刷 / PDF保存
          </button>
        </div>
      </aside>

      <div className="content">
        <main className="site-main">
          {menu.categories.map((category) => (
            <MenuSection key={category.id} category={category} />
          ))}
        </main>

        <footer className="site-footer">
          <p>{menu.cafeName}</p>
        </footer>
      </div>
    </div>
  )
}

export default App
