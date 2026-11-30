//行動選択画面

import { Icon } from "@iconify/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Cards } from "../types";

//画面上のカードの位置調整CSS
const gridBase = "grid grid-cols-2 gap-3 px-2 mb-4 mt-3 max-w-sm mx-auto";

//共通のCSS（カードの形やサイズ、カード内の位置）
const cardBase =
  "border border-[#D9CCF5] rounded-lg w-full h-26 flex flex-col items-center justify-center text-lg text-[#6B5F85]";

// 行動カードのデータ一覧(オブジェクトの配列にすることで、カードの追加・削除が配列の編集だけで済む)
// 毎回レンダリングされても変わらないデータのため、コンポーネントの外に置く
const actionList: Cards[] = [
  { id: "study", label: "勉強する", icon: "lucide:book" },
  { id: "workout", label: "運動する", icon: "lucide:dumbbell" },
  { id: "clean", label: "掃除する", icon: "lucide-lab:broom" },
  { id: "bath", label: "風呂入る", icon: "lucide-lab:bath-bubble" },
];

export default function ActionChoice() {
  // 選択中の行動を管理するstate
  //null：「ない」と、明確に記載した状態（意図的に「空」と指定）
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  // やる・やらないの選択を管理するstate
  const [selectedDecision, setSelectedDecision] = useState<boolean | null>(
    null,
  );

  const navigate = useNavigate();

  // 行動カードをクリックした時の処理
  //1.labelでカードのどれかを受け取る、という関数
  const handleCardClick = (label: string) => {
    setSelectedAction(label); //2.stateに保存する
  };

  //「やる・やらない」のどちらかをクリックした時の処理
  //選択したActionカードと真偽（やる・やらない）をlogで出力
  const handleDecision = (decision: boolean) => {
    setSelectedDecision(decision); //ボタンの色を変えるためだけにstate更新

    //「やる」を選んだ場合は理由選択をスキップ(「やる」を選んだ行動の記録は無し)
    if (decision === true) {
      navigate("/analysis"); //一旦分析画面へ。後日、専用画面へ

      //「やらない」を選んだ場合は理由選択画面へ遷移
    } else {
      navigate("/reasons", {
        //state更新は次のレンダリング時の為、現状反映されていない。
        //state変数の代わりに確実に最新の値を持っている、引数decision(decision: boolean)を直接使う
        state: { selectedAction, selectedDecision: decision },
      });
    }
  };

  //「このカードが選ばれているか」の判定式：「selectedActionに保存された”選択中のラベル”」と、「今mapが処理しているカードのラベル」が同じか確認。
  const getCardBg = (label: string) =>
    selectedAction === label
      ? "bg-[#E7DEFF] border-[#799EFF]" //一致(選択済み)の場合
      : "bg-[#FFFFFF] hover:bg-[#F8F5FF]"; //不一致（未選択）の場合

  return (
    <div>
      <div className="max-w-sm mx-auto mt-3">
        <h1 className="text-[24px] text-center">今、何をやりたい？</h1>
        <h2 className="text-[16px] text-center">行動を選択してください</h2>
      </div>

      {/*4カード全てを縦横2列ずつ・中央寄せ */}
      <div className={gridBase}>
        {/* actionListの配列をmapで回して4枚のカードを生成。
    onClickでクリックされたカードのラベルをuseStateに保存。カードのCSSを表示。 */}
        {actionList.map((item) => (
          <button
            key={item.id}
            onClick={() => handleCardClick(item.label)} //3.カードと関数を繋げる
            className={`${cardBase} ${getCardBg(item.label)}`}
          >
            {/* アイコンの表示 */}
            <Icon
              icon={item.icon}
              width={60}
              height={60}
              className="text-[#6B5F85]"
            />

            {/* ラベル（「勉強する」など）の表示 */}
            {/* 「ラベルの部分」と明確にしておくため、spanタグを記載 */}
            <span className="text-[#6B5F85]">{item.label}</span>
          </button>
        ))}
      </div>

      {/* その他カード：1枚だけ中央に表示 */}
      <button
        onClick={() => handleCardClick("その他")}
        className={`${cardBase} mx-auto max-w-39 ${getCardBg("その他")}`}
      >
        <Icon
          icon="lucide:ellipsis"
          width={60}
          height={60}
          className="text-[#6B5F85]"
        />
        その他
      </button>

      {/* やる？やらない？エリア */}
      <div className="max-w-sm mx-auto mt-3">
        <h2 className="text-[24px] text-center">やる？やらない？</h2>
      </div>

      {/*やる・やらないボタン:横2列・中央寄せ */}
      <div className={gridBase}>
        {/* 「やる」ボタンの表示 */}
        <button
          onClick={() => handleDecision(true)}
          //行動が未選択時(=null)、ボタンを押せなくする
          disabled={selectedAction === null}
          //disabled:opacity-50:押せないとき薄くなる(=透明度50%にする)
          //disabled:cursor-not-allowed:押せないとき、マウスが🚫のマークにする
          className={`${cardBase} disabled:opacity-70 disabled:cursor-not-allowed ${
            selectedDecision === true
              ? "bg-[#b1ff7e] " //一致(選択済み)の場合
              : //enabled:ボタンを押せるときだけ反応する
                "bg-[#CBFFA9] enabled:hover:bg-[#b1ff7e]" //不一致（未選択）の場合
          }`}
        >
          <Icon
            icon="lucide:check"
            width={60}
            height={60}
            className="text-[#6B5F85]"
          ></Icon>
          やる
        </button>

        {/* 「やらない」ボタンの表示 */}
        <button
          onClick={() => handleDecision(false)}
          //行動が未選択時(=null)、ボタンを押せなくする
          disabled={selectedAction === null}
          //disabled:opacity-50:押せないとき薄くなる(=透明度50%にする)
          //disabled:cursor-not-allowed:押せないとき、マウスが🚫のマークにする
          className={`${cardBase} disabled:opacity-70 disabled:cursor-not-allowed ${
            selectedDecision === false
              ? "bg-[#fe7575]" //一致(選択済み)の場合
              : //enabled:ボタンを押せるときだけ反応する
                "bg-[#FF9B9B] enabled:hover:bg-[#fe7575]" //不一致（未選択）の場合
          }`}
        >
          <Icon
            icon="lucide:x"
            width={60}
            height={60}
            className="text-[#6B5F85]"
          ></Icon>
          やらない
        </button>
      </div>
    </div>
  );
}
