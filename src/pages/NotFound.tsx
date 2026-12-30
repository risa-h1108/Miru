// 存在しないURLを開いたときに表示する画面

// Link：ページを再読み込みせずに移動するための部品
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="text-center">
      <h1 className="text-xl font-bold">ページが見つかりません</h1>

      {/* 行き止まりにならないように、ホームへ戻る道を用意する */}
      <Link to="/" className="mt-4 inline-block underline">
        ホームへ戻る
      </Link>
    </div>
  );
}
