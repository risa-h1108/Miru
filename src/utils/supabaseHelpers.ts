//supabase連携で同じロジックが2箇所以上で必要になったため、切り出し

import { supabase } from "../lib/supabase";
import type { Result, SaveRecord } from "../types";

//[action_masters]テーブルから、labelに一致するidを検索する
// supabaseで[action_masters(行動選択)テーブル]のidを{ data, error }という形で検索結果を返す処理
export async function getActionId(label: string) {
  const { data, error } = await supabase
    //action_mastersというテーブルを[操作(=from)]
    .from("action_masters")
    //id列だけ[取得(=select)]
    .select("id")

    //"label"列(action_mastersテーブルのカラム名)が、引数labelの値(例:"勉強する")と[一致する(=eq)]行だけに絞り込む
    // 1つ目の"label"(文字列):action_mastersテーブルのカラム名(列の名前)。DBに実在する列名を文字列として指定。
    // 2つ目のlabel(変数名):この関数の引数(呼び出す時に渡された値、例:"勉強する")。

    //引数名をlabelという汎用的な名前にすることで、この関数は「特定の画面専用」にならず、
    // Reflection.tsx/ReasonsChoice.tsxなど、どのファイルからでも
    // 上記ファイルがすでに持っている変数(selectedActionなど、名前は何でもよい)を
    // そのままgetActionId(...)の()に入れるだけでlabelを呼び出せる
    .eq("label", label)
    //結果は1件だけなので、配列ではなく[1つのオブジェクト(=single)]で返す
    .single();

  //検索した結果(dataとerror)を呼び出し元(フロントエンド側)に返す処理
  return { data, error };
}

//[reason_mastersテーブル]から、labels(複数形)の配列に一致するidたちを検索する
// supabaseで[reason_masters(理由選択)テーブル]のidを{ data, error }という形で検索結果を返す処理
export async function getReasonIds(labels: string[]) {
  const { data, error } = await supabase
    .from("reason_masters")
    .select("id")
    //label列がlabels配列の中の[どれかと一致する(=in)]行を全部取得する
    // "label"(1つ目):reason_mastersテーブルのカラム名(単数形、DBの列名)
    // labels(2つ目):この関数の引数(複数形、渡された配列)
    .in("label", labels);

  //selectedReasonsは複数選ばれる可能性がある為、
  // reasonDataは「配列のオブジェクト」で返ってくる場合があるので、
  // .single()(1件だけを強制するオプション)を付けない

  //検索した結果(dataとerror)を呼び出し元(フロントエンド側)に返す処理
  return { data, error };
}

//[decision_reasonsテーブル]に[1つのdecisionId]と[複数のreasonId]のペアをまとめてinsertする
//＝[decision_reasonsテーブル]に理由が複数選択された場合、理由ごとに複数行insert(追加)する処理
export async function insertDecisionReasons(
  //decisionsテーブルにinsertして作成された、決定記録のid(例:5)
  decisionId: number,
  //reason_mastersテーブルから検索した、複数の[理由id]の配列(例:[1, 2])
  reasonIds: number[],
) {
  //reasonIdsの配列の各要素(reasonId)を、decision_reasonsテーブルに入れる際の形
  // ({ decision_id, reason_id }のオブジェクト)に変換(=map)する処理
  // 結果例: [{ decision_id: 5, reason_id: 1 }, { decision_id: 5, reason_id: 2 }]
  const rows = reasonIds.map((reasonId) => ({
    decision_id: decisionId,
    reason_id: reasonId,
  }));

  //rows(オブジェクトの配列)をdecision_reasonsテーブルに[複数行まとめてinsert]する処理
  // ※この後dataを使う予定がないので、errorだけを受け取る
  const { error } = await supabase.from("decision_reasons").insert(rows);

  //insert処理の結果(成功ならnull、失敗ならエラー内容)を呼び出し元(フロントエンド側)に返す処理
  return { error };
}

//未振り返りのdecision行を取得する。
//タブ切り替え後などでdecisionIdが分からない場合があるので、
// その時はdecisionIdを渡さずに呼び出し、代わりに「result IS NULLの最新1件」を検索する
// 上記の時のため、?を付けてdecisionIdが必ず渡されなくてもOKにする。
//ReasonsChoiceから遷移直後はlocation.stateにdecisionIdがあるため、
// そのdecisionIdを渡して、ピンポイントで対象の行を取得できる
export async function getUnfinishedDecision(decisionId?: number) {
  const query = supabase
    .from("decisions")
    .select("id, created_at, action_id, decision, result, memo");

  const { data, error } = decisionId
    ? //"id"列がdecisionIdと一致する行を追加して、1件だけ取得する
      await query
        .eq("id", decisionId)
        // ※保存直後の記録のidなので、必ず1件ある(0行は異常なので.singleを使用)
        .single()
    : await query
        //"result"列がnull(まだ振り返っていない)行に絞り込む
        .is("result", null)

        //※複数件ヒットする可能性があるため、[order]と[limit(1)]で、最新の1件に絞る

        //created_at列で並び替え、ascending(昇順): false(降順・新しい順)にする
        .order("created_at", { ascending: false })

        //orderで並び替えた結果の[先頭1件だけ(=limit(1))]に絞り込む
        // 多くても1件(上限)に絞る
        .limit(1)

        //.maybeSingle:[0件]or[1件]のオブジェクトとして返す
        // もし0行(=未振り返りの記録がない)の場合、errorとdataはnullになる
        // 1件の場合、.limitで絞り込まれた1件のerrorとdataをreturnする
        .maybeSingle();

  //検索した結果(dataとerror)を呼び出し元(フロントエンド側)に返す処理
  return { data, error };
}

//action_mastersテーブルから、actionIdに一致するlabelを取得する。
// ※[decisionsテーブルのaction_id]はidの数字しか持っていないため、
//   画面に表示する日本語ラベルを下記で取得する必要がある。

// getActionId(ReasonsChoice.tsxで使用)：[ラベル文字列⇒id]を検索する(保存時に使う)
// getActionLabel(Reflection.tsxで使用)：[id⇒ラベル文字列]を検索する(表示時に使う)
export async function getActionLabel(actionId: number) {
  const { data, error } = await supabase
    .from("action_masters")
    //label列だけ取得(=select)
    .select("label")
    //id列がactionIdの値と一致する行だけに絞り込む
    // ※actionIdは主キー(Primary Key)の為、自動的に一意性(ユニーク性)が保証されており1件しかない
    .eq("id", actionId)
    .single();

  return { data, error };
}

//[decision_reasonsテーブル]と[reason_mastersテーブル]を結合して、
// その[decisionId]に紐づく[理由labelの配列]を取得する
export async function getReasonLabels(decisionId: number) {
  const { data, error } = await supabase
    .from("decision_reasons")
    //"reason_masters(label)"：[decision_reasonsテーブルのreason_id]を辿って、
    //   繋がっている[reason_mastersテーブルのlabel]まで一気に取得できる。SQLのJOINに相当。
    .select("reason_masters(label)")
    //[decision_reasonsテーブルに存在するdecision_id列]が
    // [getReasonLabels関数の引数であるdecisionIdの値(＝振り返り画面で表示したい記録1件のid)]と一致する行を全部取得する
    // ＝決定記録(id=数字)に紐づいている理由を全て取得(複数選択している可能性ある為)
    .eq("decision_id", decisionId);

  return { data, error };
}

//[decisionsテーブル]の既存の1行(result/memoのみ)を更新する
// ※action_id/decisionはReasonsChoice.tsxで既にinsert済みのため、ここでは触らない
export async function updateDecision(
  //更新対象を一意(ユニーク)に絞り込むための[decisions行自身のid]
  decisionId: number,

  //振り返り画面で選択された結果("good"/"neutral"/"regret"のいずれか、またはnull)
  result: Result | null,

  //振り返り画面で入力されたメモ
  memo: string,
) {
  const { error } = await supabase
    .from("decisions")

    //[result/memoの2列だけ]を更新対象にする(=update()の引数に渡したキーだけが書き換わり、他の列は変化しない)
    .update({ result, memo })

    //"id"列がdecisionIdと[一致する行だけ(=.eq)]を更新する
    // ※これが無いとdecisionsテーブルの[全行のresult/memo]が書き換わってしまうので必須
    .eq("id", decisionId)

    //更新した行を返してもらう
    // ※.selectを付けないと、.updateは行を返さないため
    .select()

    //返却されたデータが「1行」でなければエラーを出す(0行のときもエラーになる)
    // ※RLSで拒否された更新(.update)は、エラーではなく「0行更新」になる。
    //   .single()でそれをエラー扱いにして、「保存できたように見える」状態を防ぐ
    .single();

  //update処理の結果(成功ならnull、失敗ならエラー内容)を呼び出し元に返す
  return { error };
}

//振り返り済み(=result列がnullではない)記録一覧を取得する
//下記関数をReasonsChoice.tsxとAnalysis.tsxの気づきBOXで使用(calculateRegretRatesに渡す用)
export async function getFinishedDecisions() {
  const { data, error } = await supabase
    .from("decisions")
    //[decisionsテーブル自身の列]と[JOINで取ってくる列]を1回のselectでまとめて取得する
    // action_masters(label)：[decisions.action_id]が指す[action_masters.id]を辿って、
    //     紐づくlabel(行動名)まで一気に取得(SQLのJOINに相当)
    // decision_reasons(reason_masters(label))：[decisions.id]に紐づく[decision_reasons(=中間テーブル)]を経由して、
    //     さらにその先の[reason_masters.label(理由名)]まで一気に取得(2段階のJOIN)
    .select(
      "id, created_at, decision, result, memo, action_masters(label), decision_reasons(reason_masters(label))",
    )
    //"result"列がnullでは[ない(=.not)]行だけに絞り込む(振り返り済みの行だけを対象にする為)
    // ※[.is("result", null)(="result"列がnullである)]を逆にした
    .not("result", "is", null);

  // 件数が確定していない(0件〜複数件)ため、.single()は付けない

  //検索した結果(dataとerror)を呼び出し元(フロントエンド側)に返す処理
  return { data, error };
}

//getFinishedDecisionsが返すdataと同じ型を、手動で書き写さずに自動で借りてくる書き方で記載
//  ※getFinishedDecisions側の[.select()の中身]を変更しても、下記の型定義を手動で書き直す必要がなくなる

// 1.typeof getFinishedDecisions：関数そのものの型(設計図)を取得
// 2.ReturnType<...>：その関数(getFinishedDecisions)を呼んだ時の戻り値の型(Promise<{data, error}>)を取得
//   ※getFinishedDecisionsは[async function]のため、
//     [returnした中身({data, error})]がそのまま返るのではなく、
//     必ずPromise(後で値が手に入る箱)に包まれた形(Promise<{data, error}>)になる
// 3.Awaited<...>：Promiseという箱を開けて、中身({data, error})の型だけを取り出す
// 4.["data"]：そのオブジェクト型(={data, error})から、dataプロパティだけの型(={data})を取り出す

export function toSaveRecords(
  data: Awaited<ReturnType<typeof getFinishedDecisions>>["data"],
): SaveRecord[] {
  //dataがnull(エラー時など)の場合、空配列を返す
  if (!data) return [];

  //1行(row)ずつ、SaveRecord型の1件に変換する
  return data.map((row) => {
    //action_mastersが[配列/オブジェクト]どちらの形で来ても対応できるように記載
    //Array.isArray：[row.action_mastersが本当に配列かどうか]を実行時に実際のデータの形でチェック
    const actionMaster = Array.isArray(row.action_masters)
      ? //もし配列だった場合、配列の先頭の要素[0]を取り出す
        row.action_masters[0]
      : //もし配列でなかった場合、オブジェクトそのものをそのまま使う
        row.action_masters;

    //decision_reasons(複数の理由が紐づく配列)の中の、さらにreason_masters(1件)からlabelを取り出す
    const selectedReasons = row.decision_reasons
      //row.decision_reasons配列を1件(dr)ずつ処理し、それぞれのlabelを取り出した新しい配列を作る
      .map((dr) => {
        //dr.reason_mastersが[配列/オブジェクト]どちらの形で来ても対応できるように記載
        //  Array.isArray：[dr.reason_mastersが本当に配列かどうか]を実行時に実際のデータの形でチェック
        const reasonMaster = Array.isArray(dr.reason_masters)
          ? //もし配列だった場合、配列の先頭の要素[0]を取り出す
            // ※[decision_reasons]と[reason_masters]は1対1で結合されているので、配列でも中身は1件のみ
            dr.reason_masters[0]
          : //もし配列でなかった場合、オブジェクトそのものをそのまま使う
            dr.reason_masters;

        //もしreasonMasterがundefinedだった場合、
        // エラーにならずundefinedを返すようにするため、?を使用
        // ※この時点でreturnされる[labelの型]は[(string | undefined)]になる
        //   (reasonMasterがundefinedの可能性がある為)
        return reasonMaster?.label;
      })

      //.map()直後の配列の型は(string | undefined)[]だが、
      //最終的に欲しい[SaveRecord型のselectedReasons]は
      // string[](純粋な文字列のみ)のため、型を合わせる必要がある

      //undefinedを取り除き、配列の型を「(string | undefined)[]」→「string[]」に絞り込む処理
      // label !== undefined：「labelがundefinedではない」ものだけを残す(=実際の中身はここでstring[]になる)
      //しかし.filter()だけでは、TSは「undefinedが消えた」ことを自動で理解してくれないので、[(label): label is string]が必要
      // (label): label is string =>：「この条件を満たしたlabelはstring型である」とTSに保証する型ガード
      .filter((label): label is string => label !== undefined);

    //ここまでで取り出した値をSaveRecord型の形に組み立てる
    return {
      //actionMaster?.label：actionMasterが[undefinedだった]場合、エラーにならないよう?を使用
      // [??] ""：actionMaster自体が[undefinedだった]場合(取得失敗時など)、空文字を代わりに使う
      selectedAction: actionMaster?.label ?? "",

      //decisionsテーブルのdecision列(true/false)をそのまま使用
      selectedDecision: row.decision,

      //上の[map + filter]で作った、[理由labelのみ]のstring[]をそのまま使用
      selectedReasons,

      //decisionsテーブルの[created_at列(ISO文字列、UTC)]をそのままrecordedAtとして使用
      // ※Reflection.tsxのような日本語表示への変換(toLocaleString)はここでは行わない
      //   (気づきBOXでは日時の表示は使わず、calculateRegretRatesの計算にしか使わないため)
      recordedAt: row.created_at,

      //decisionsテーブルの[result列]をそのまま使用
      // ※getFinishedDecisionsで[.not("result", "is", null)]により絞り込み済みのため、
      //   ここにデータが来る時点で[result]は[nullではない]ことが保証されている
      selectedResult: row.result,

      //row.memoがnull(未入力)の場合、空文字を代わりに使う
      memo: row.memo ?? "",
    };
  });
}
