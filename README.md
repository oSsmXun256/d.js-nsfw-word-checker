# d.js-nsfw-word-checker

Discord のメッセージをひらがなに変換し、登録語が含まれていれば最大3件まで埋め込みで返信する Bot です。

## 判定の流れ

1. Kuroshiro と Kuromoji でメッセージの読みを取得します。
2. [main.js](main.js) の `temp_ngword` と部分一致で照合します。
3. 一致した語をまとめて投稿者に返信します。元のメッセージは残ります。

## 起動前の準備

[package.json](package.json) の指定は Node.js 18.x、起動コマンドは `npm start` です。

`main.js` 末尾の `client.login('')` は空欄です。ローカルで試す場合は環境変数からトークンを読み取るように変更してください。トークンはコミットしないでください。
