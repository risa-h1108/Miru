//画面下部のタブバーの見た目

import { Icon } from "@iconify/react";
import type { TabCards } from "../types";
import { useLocation, useNavigate } from "react-router-dom";

//タブの枠内での位置調整CSS
const tabGridBase = "grid grid-cols-3 gap-4 px-6 mb-4 mt-4 max-w-sm mx-auto";

//タブの選択肢リスト
const tabList: TabCards[] = [
  {
    id: "action",
    label: "行動",
    icon: "material-symbols:directions-walk",
    url: "/action",
  },
  {
    id: "reflection",
    label: "振り返り",
    icon: "material-symbols:history-rounded",
    url: "/reflection",
  },
  { id: "analysis", label: "分析", icon: "codicon:graph", url: "/analysis" },
];

export default function TabBar() {
  const navigate = useNavigate();

  const location = useLocation();

  //現在の表示ページ(location.pathname)とタブの遷移先url(引数)が一致しているか(＝どのタブを今選択中か)を判定する条件式
  const isActive = (url: string) => location.pathname === url;

  //選択中のタブなら濃いめの色、未選択なら薄めの色を返す（アイコン・ラベル共通で使う）
  const getColorClass = (url: string) =>
    isActive(url) ? "text-gray-600" : "text-gray-400";

  return (
    //fixed：スクロールしても動かないように、画面に固定する
    //inset-x-0：左右を画面の両端に固定する(未指定だと親の余白の位置から始まって右にずれるので、防止目的で記載)
    //bottom-0：tabの下端を画面の下の端に合わせる(距離0)
    <div className="fixed inset-x-0 bottom-0 bg-[#FBF8FF]">
      {/*タブの中身を表示*/}
      <div className={tabGridBase}>
        {/*map処理で3つのタブ選択肢を生成*/}
        {tabList.map((item) => (
          <button
            key={item.id}
            //タブが表示される瞬間（レンダリング時）にnavigateが実施されてページ遷移を起こさないために、
            //アロー関数[()=>]で包んで「まだ実行しない関数」の形にしておく
            onClick={() => navigate(item.url)}
            //aria-current：読み上げソフトに「今いるページ」を伝える目印
            // 選択中のタブなら目印：「"page"(=現在のページ)」を付け、未選択なら「属性(目印)自体を付けない(undefined)」
            aria-current={isActive(item.url) ? "page" : undefined}
            //buttonタグ内をflexで縦方向（flex-col）に並べ、items-centerで横方向の中央も揃える
            className="flex flex-col items-center"
          >
            {/*アイコンの表示：選択中のタブかどうかでgetColorClassで色を出し分ける*/}
            <Icon
              icon={item.icon}
              width={36}
              height={36}
              className={getColorClass(item.url)}
            />

            {/*ラベル（「行動」など）の表示*/}
            <span className={getColorClass(item.url)}>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
