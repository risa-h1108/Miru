//ページの中身(Outlet＝各ページ)とヘッダー、TabBarを「組み合わせる」ためのコンポーネント

import { Outlet } from "react-router-dom";
import TabBar from "../components/TabBar";
import Header from "../components/Header";

export default function AppLayout() {
  return (
    //下に96px(pb-24)の余白を作り、画面下に固定したタブバーに、[次へ/保存]ボタンが隠れないようにする
    <div className="pb-24">
      <Header showBackLink={false} />
      <Outlet /> {/* ページの中身（ActionChoiceやReflectionなど） */}
      {/* 部品としてのタブバー、fixedで外側divとは無関係に画面下に浮かせている */}
      <TabBar />
    </div>
  );
}
