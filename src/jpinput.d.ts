// JpInput の型定義
// SPDX-License-Identifier: BSD-3-Clause

declare namespace JpInput {
  type PipeName =
    | 'trim' | 'nospace' | 'space' | 'fullspace'
    | 'half' | 'full' | 'fullkana' | 'halfkana' | 'katakana' | 'hiragana'
    | 'hyphen' | 'nohyphen' | 'upper' | 'lower' | 'digits' | 'oneline' | 'nokishu' | 'noemoji'
    | 'number' | 'comma' | 'email' | 'zip' | 'tel' | 'date'
    | 'name' | 'kana' | 'address' | 'code';

  type CheckName =
    | 'tel' | 'zip' | 'email' | 'katakana' | 'hiragana' | 'halfkana'
    | 'number' | 'digits' | 'alnum' | 'ascii' | 'zenkaku' | 'noemoji' | 'date'
    | 'houjin' | 'invoice';

  interface CheckRule {
    test(value: string): boolean;
    message: string;
  }

  interface ConvertEventDetail { before: string; after: string; }
  interface ValidateEventDetail { valid: boolean; message: string; }

  interface JpInputStatic {
    readonly version: string;
    /** 変換を順にかける（空白・カンマ区切りか配列）。未対応の名前があれば Error を投げる */
    convert(value: unknown, spec: string | ReadonlyArray<PipeName | (string & {})>): string;
    /** 検査する。問題がなければ ''、あればエラー文。空文字はいつも '' */
    check(value: unknown, spec: string | ReadonlyArray<CheckName | (string & {})> | null | undefined, maxWidth?: number): string;
    /** 半角=1、全角=2 で数えた幅 */
    width(value: unknown): number;
    /** 変換の一覧。関数を足すと data-jpinput で使える */
    pipes: Record<PipeName | (string & {}), (value: string) => string>;
    /** 変換の組み合わせ（空白区切り） */
    presets: Record<string, string>;
    /** 検査の一覧。足すと data-jpinput-check で使える */
    checks: Record<CheckName | (string & {}), CheckRule>;
    /** ブラウザのみ。範囲内の欄を変換・検査し、すべて問題なければ true */
    apply?(root?: ParentNode | Element): boolean;
    /** apply と同じ */
    validate?(root?: ParentNode | Element): boolean;
    /** ブラウザのみ。二重送信の防止を解除する */
    release?(form: HTMLFormElement): void;
  }
}

declare const JpInput: JpInput.JpInputStatic;
export = JpInput;
export as namespace JpInput;

declare global {
  interface Window { JpInput: JpInput.JpInputStatic; }
  interface HTMLElementEventMap {
    'jpinput:convert': CustomEvent<JpInput.ConvertEventDetail>;
    'jpinput:validate': CustomEvent<JpInput.ValidateEventDetail>;
  }
}
