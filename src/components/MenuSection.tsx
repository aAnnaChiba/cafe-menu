import type { Category } from "../types";
import MenuItemCard from "./MenuItemCard";
import BeanBrewGroup from "./BeanBrewGroup";

interface Props {
  category: Category;
}

// 1カテゴリ（コーヒー・紅茶・お菓子など）の見出し + メニュー一覧。
// item に brews があれば「豆見出し＋抽出法ごとのカード（縦積み）」、
// なければ従来の「豆カード」を表示します（menu.json の形で自動切替）。
function MenuSection({ category }: Props) {
  // Sweets セクションは印刷（PDF）時にアイテム名のみのリストへ切り替える。
  const isPrintList = category.id === "sweets";

  // 画像・味覚チャート・焙煎度・抽出法を持たないテキスト中心のセクションは、
  // 印刷時に2カラム配置でA4紙面を有効活用できるよう補助クラスを付与する。
  const isCompactGrid = category.items.every(
    (item) =>
      !item.image &&
      !item.flavor &&
      !item.roast &&
      (!item.brews || item.brews.length === 0),
  );

  return (
    <section
      className={`menu-section${isPrintList ? " menu-section--print-list" : ""}`}
      id={category.id}
    >
      <h2 className="menu-section__title">{category.name}</h2>
      <div
        className={`menu-section__grid${isCompactGrid ? " menu-section__grid--compact" : ""}`}
      >
        {category.items.map((item, i) =>
          item.brews && item.brews.length > 0 ? (
            <BeanBrewGroup key={`${category.id}-${i}`} item={item} />
          ) : (
            <MenuItemCard key={`${category.id}-${i}`} item={item} />
          ),
        )}
      </div>
      {isPrintList && (
        <ul className="menu-print-list">
          {category.items.map((item, i) => (
            <li
              key={`${category.id}-print-${i}`}
              className="menu-print-list__item"
            >
              {item.name}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default MenuSection;
