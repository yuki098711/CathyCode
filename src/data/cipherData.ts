export type StageId = 'encrypt' | 'decrypt' | 'one-to-one' | 'morse';

export type StepPhase =
  | 'input'
  | 'init'
  | 'loop_check'
  | 'check_dict'
  | 'lookup'
  | 'keep'
  | 'output';

export interface TraceStep {
  stepIndex: number;
  phase: StepPhase;
  codeLine: number;
  pointerIndex: number | null;
  currentToken: string | null;
  lookupKey: string | null;
  lookupValue: string | null;
  foundInDict: boolean | null;
  resultSoFar: string;
  explanation: string;
}

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function buildCaesarEncryptDict(shift: number): Record<string, string> {
  const normalized = ((shift % 26) + 26) % 26;
  const dict: Record<string, string> = {};
  for (let i = 0; i < 26; i++) {
    const plain = ALPHABET[i];
    const cipher = ALPHABET[(i + normalized) % 26];
    dict[plain] = cipher;
  }
  return dict;
}

export function buildReverseDict(dict: Record<string, string>): Record<string, string> {
  const reversed: Record<string, string> = {};
  for (const [k, v] of Object.entries(dict)) {
    reversed[v] = k;
  }
  return reversed;
}

export function buildCaesarTrace(
  rawText: string,
  dict: Record<string, string>,
  mode: 'encrypt' | 'decrypt'
): TraceStep[] {
  const text = rawText.toUpperCase();
  const steps: TraceStep[] = [];
  let result = '';
  const verb = mode === 'encrypt' ? '加密' : '解密';
  const inputVar = mode === 'encrypt' ? '明文' : '密文';
  const dictVar = mode === 'encrypt' ? '加密字典' : '解密字典';

  steps.push({
    stepIndex: 0,
    phase: 'input',
    codeLine: 2,
    pointerIndex: null,
    currentToken: null,
    lookupKey: null,
    lookupValue: null,
    foundInDict: null,
    resultSoFar: '',
    explanation: `讀取輸入：${inputVar} = "${text || '(空字串)'}"，並準備好 ${dictVar}。`,
  });

  steps.push({
    stepIndex: steps.length,
    phase: 'init',
    codeLine: 3,
    pointerIndex: null,
    currentToken: null,
    lookupKey: null,
    lookupValue: null,
    foundInDict: null,
    resultSoFar: '',
    explanation: '先準備一個空字串 結果 = ""，用來一個一個收集轉換後的字元。',
  });

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    steps.push({
      stepIndex: steps.length,
      phase: 'loop_check',
      codeLine: 4,
      pointerIndex: i,
      currentToken: ch,
      lookupKey: null,
      lookupValue: null,
      foundInDict: null,
      resultSoFar: result,
      explanation: `for 迴圈來到第 ${i + 1} 個位置，取出 字元 = '${ch}'。`,
    });

    const inDict = Object.prototype.hasOwnProperty.call(dict, ch);
    steps.push({
      stepIndex: steps.length,
      phase: 'check_dict',
      codeLine: 5,
      pointerIndex: i,
      currentToken: ch,
      lookupKey: ch,
      lookupValue: inDict ? dict[ch] : null,
      foundInDict: inDict,
      resultSoFar: result,
      explanation: inDict
        ? `檢查 if '${ch}' in ${dictVar}：結果為 True！'${ch}' 在字典的鍵 (Key) 裡面。`
        : `檢查 if '${ch}' in ${dictVar}：結果為 False！'${ch}' 不是英文字母（例如空白或符號）。`,
    });

    if (inDict) {
      const mapped = dict[ch];
      result += mapped;
      steps.push({
        stepIndex: steps.length,
        phase: 'lookup',
        codeLine: 6,
        pointerIndex: i,
        currentToken: ch,
        lookupKey: ch,
        lookupValue: mapped,
        foundInDict: true,
        resultSoFar: result,
        explanation: `查字典取得對應值：${dictVar}['${ch}'] = '${mapped}'，接在 結果 後面 → "${result}"。`,
      });
    } else {
      result += ch;
      steps.push({
        stepIndex: steps.length,
        phase: 'keep',
        codeLine: 8,
        pointerIndex: i,
        currentToken: ch,
        lookupKey: ch,
        lookupValue: ch,
        foundInDict: false,
        resultSoFar: result,
        explanation: `執行 else：保留原本的 '${ch}' 不變，接在 結果 後面 → "${result}"。`,
      });
    }
  }

  steps.push({
    stepIndex: steps.length,
    phase: 'output',
    codeLine: 9,
    pointerIndex: null,
    currentToken: null,
    lookupKey: null,
    lookupValue: null,
    foundInDict: null,
    resultSoFar: result,
    explanation: `所有字元都跑完一次了！離開迴圈，印出最終${verb} 結果："${result}"。`,
  });

  return steps;
}

export const MORSE_DICT: Record<string, string> = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
};

export const MORSE_REVERSE_DICT: Record<string, string> = buildReverseDict(MORSE_DICT);

export function encodeToMorseTokens(text: string): { char: string; code: string; inDict: boolean }[] {
  const upper = text.toUpperCase();
  const tokens: { char: string; code: string; inDict: boolean }[] = [];
  for (const ch of upper) {
    if (ch === ' ') {
      tokens.push({ char: ' ', code: '/', inDict: false });
    } else if (MORSE_DICT[ch]) {
      tokens.push({ char: ch, code: MORSE_DICT[ch], inDict: true });
    }
  }
  return tokens;
}

export function findAmbiguousMorseDecodings(rawMorse: string, limit = 14): string[] {
  const cleaned = rawMorse.replace(/[^.-]/g, '');
  if (!cleaned || cleaned.length > 16) return [];

  const results: string[] = [];

  function dfs(index: number, current: string) {
    if (results.length >= limit) return;
    if (index === cleaned.length) {
      results.push(current);
      return;
    }
    for (let len = 1; len <= 5 && index + len <= cleaned.length; len++) {
      const slice = cleaned.slice(index, index + len);
      const letter = MORSE_REVERSE_DICT[slice];
      if (letter) {
        dfs(index + len, current + letter);
      }
    }
  }

  dfs(0, '');
  return results;
}

export function buildMorseDecryptTrace(morseWithSpaces: string): {
  tokens: string[];
  steps: TraceStep[];
} {
  const trimmed = morseWithSpaces.trim();
  const tokens = trimmed ? trimmed.split(/\s+/) : [];
  const steps: TraceStep[] = [];
  let result = '';

  steps.push({
    stepIndex: 0,
    phase: 'input',
    codeLine: 2,
    pointerIndex: null,
    currentToken: null,
    lookupKey: null,
    lookupValue: null,
    foundInDict: null,
    resultSoFar: '',
    explanation: `用 摩斯密文.split(" ") 依空白切開，得到 ${tokens.length} 組密碼的「密碼串列」！`,
  });

  steps.push({
    stepIndex: steps.length,
    phase: 'init',
    codeLine: 3,
    pointerIndex: null,
    currentToken: null,
    lookupKey: null,
    lookupValue: null,
    foundInDict: null,
    resultSoFar: '',
    explanation: '先建立空字串 結果 = ""，準備存放還原後的英文字母。',
  });

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    steps.push({
      stepIndex: steps.length,
      phase: 'loop_check',
      codeLine: 4,
      pointerIndex: i,
      currentToken: token,
      lookupKey: null,
      lookupValue: null,
      foundInDict: null,
      resultSoFar: result,
      explanation: `迴圈取出第 ${i + 1} 組 密碼 = "${token}"（注意：是一整組點劃，不是單一字元！）。`,
    });

    const isSlash = token === '/';
    const inDict = !isSlash && Object.prototype.hasOwnProperty.call(MORSE_REVERSE_DICT, token);

    steps.push({
      stepIndex: steps.length,
      phase: 'check_dict',
      codeLine: 5,
      pointerIndex: i,
      currentToken: token,
      lookupKey: token,
      lookupValue: inDict ? MORSE_REVERSE_DICT[token] : isSlash ? ' ' : null,
      foundInDict: inDict,
      resultSoFar: result,
      explanation: inDict
        ? `檢查 "${token}" 在 摩斯解密字典 裡嗎？有！對應字母 '${MORSE_REVERSE_DICT[token]}'。`
        : isSlash
        ? `遇到單字分隔 "/"，直接換成空白鍵 ' '。`
        : `摩斯解密字典 裡找不到 "${token}"，顯示 '?'。`,
    });

    if (inDict) {
      const letter = MORSE_REVERSE_DICT[token];
      result += letter;
      steps.push({
        stepIndex: steps.length,
        phase: 'lookup',
        codeLine: 6,
        pointerIndex: i,
        currentToken: token,
        lookupKey: token,
        lookupValue: letter,
        foundInDict: true,
        resultSoFar: result,
        explanation: `將查到的字母 '${letter}' 接在 結果 後面 → "${result}"。`,
      });
    } else {
      const fallback = isSlash ? ' ' : '?';
      result += fallback;
      steps.push({
        stepIndex: steps.length,
        phase: 'keep',
        codeLine: 8,
        pointerIndex: i,
        currentToken: token,
        lookupKey: token,
        lookupValue: fallback,
        foundInDict: false,
        resultSoFar: result,
        explanation: isSlash
          ? `接上空白字元 ' ' → "${result}"。`
          : `接上未知符號 '?' → "${result}"。`,
      });
    }
  }

  steps.push({
    stepIndex: steps.length,
    phase: 'output',
    codeLine: 9,
    pointerIndex: null,
    currentToken: null,
    lookupKey: null,
    lookupValue: null,
    foundInDict: null,
    resultSoFar: result,
    explanation: `全部密碼組都查完了！印出最終還原 結果："${result}"。`,
  });

  return { tokens, steps };
}

export function buildMorseNaiveCharTrace(morseWithoutSpaces: string): {
  tokens: string[];
  steps: TraceStep[];
} {
  const tokens = morseWithoutSpaces.split('');
  const steps: TraceStep[] = [];
  let result = '';

  steps.push({
    stepIndex: 0,
    phase: 'input',
    codeLine: 2,
    pointerIndex: null,
    currentToken: null,
    lookupKey: null,
    lookupValue: null,
    foundInDict: null,
    resultSoFar: '',
    explanation: `讀取沒有空白分隔的 摩斯密文 = "${morseWithoutSpaces}"（沿用凱薩的逐字元寫法）。`,
  });

  steps.push({
    stepIndex: steps.length,
    phase: 'init',
    codeLine: 3,
    pointerIndex: null,
    currentToken: null,
    lookupKey: null,
    lookupValue: null,
    foundInDict: null,
    resultSoFar: '',
    explanation: '先建立空字串 結果 = ""，準備一個符號一個符號放進來。',
  });

  for (let i = 0; i < tokens.length; i++) {
    const ch = tokens[i];
    steps.push({
      stepIndex: steps.length,
      phase: 'loop_check',
      codeLine: 4,
      pointerIndex: i,
      currentToken: ch,
      lookupKey: null,
      lookupValue: null,
      foundInDict: null,
      resultSoFar: result,
      explanation: `for 迴圈來到第 ${i + 1} 個位置，只取出單一符號 字元 = '${ch}'（無法分辨幾個點劃才是一組！）。`,
    });

    const inDict = Object.prototype.hasOwnProperty.call(MORSE_REVERSE_DICT, ch);
    steps.push({
      stepIndex: steps.length,
      phase: 'check_dict',
      codeLine: 5,
      pointerIndex: i,
      currentToken: ch,
      lookupKey: ch,
      lookupValue: inDict ? MORSE_REVERSE_DICT[ch] : null,
      foundInDict: inDict,
      resultSoFar: result,
      explanation: inDict
        ? `檢查 '${ch}' in 摩斯解密字典：單看這 1 個符號，只能查到 '${MORSE_REVERSE_DICT[ch]}'。`
        : `檢查 '${ch}' in 摩斯解密字典：不在字典裡。`,
    });

    if (inDict) {
      const letter = MORSE_REVERSE_DICT[ch];
      result += letter;
      steps.push({
        stepIndex: steps.length,
        phase: 'lookup',
        codeLine: 6,
        pointerIndex: i,
        currentToken: ch,
        lookupKey: ch,
        lookupValue: letter,
        foundInDict: true,
        resultSoFar: result,
        explanation: `將 '${letter}' 接在 結果 後面 → "${result}"。`,
      });
    } else {
      result += ch;
      steps.push({
        stepIndex: steps.length,
        phase: 'keep',
        codeLine: 8,
        pointerIndex: i,
        currentToken: ch,
        lookupKey: ch,
        lookupValue: ch,
        foundInDict: false,
        resultSoFar: result,
        explanation: `保留原符號 '${ch}' 接在 結果 後面 → "${result}"。`,
      });
    }
  }

  steps.push({
    stepIndex: steps.length,
    phase: 'output',
    codeLine: 9,
    pointerIndex: null,
    currentToken: null,
    lookupKey: null,
    lookupValue: null,
    foundInDict: null,
    resultSoFar: result,
    explanation: `迴圈跑完了！沿用凱薩做法一次看一個字元，最終解出了 "${result}"。`,
  });

  return { tokens, steps };
}

export const COLAB_SNIPPETS: Record<
  'encrypt' | 'decrypt' | 'morse',
  { title: string; subtitle: string; code: string }
> = {
  encrypt: {
    title: '凱薩加密（中文變數版）',
    subtitle: '可直接複製到 Google Colab 執行的完整 Python 程式碼',
    code: `# 1. 建立凱薩加密字典 (位移 3 格)
字母表 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
位移 = 3
加密字典 = {}
for 位置 in range(len(字母表)):
    原本字母 = 字母表[位置]
    加密字母 = 字母表[(位置 + 位移) % 26]
    加密字典[原本字母] = 加密字母

# 2. 輸入明文並準備空字串
明文 = input("請輸入要加密的英文：").upper()
結果 = ""

# 3. 一個字元一個字元跑迴圈
for 字元 in 明文:
    if 字元 in 加密字典:
        結果 = 結果 + 加密字典[字元]
    else:
        結果 = 結果 + 字元

# 4. 輸出結果
print("加密結果：", 結果)`,
  },
  decrypt: {
    title: '凱薩解密（反轉字典・中文變數版）',
    subtitle: '把加密字典的「鍵」和「值」對調成解密字典',
    code: `# 1. 先建立加密字典，再把「鍵」和「值」對調變成解密字典
字母表 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
位移 = 3
加密字典 = {字母表[位置]: 字母表[(位置 + 位移) % 26] for 位置 in range(26)}

# 反轉字典：{值: 鍵} -> 必須一對一才不會互相覆蓋！
解密字典 = {值: 鍵 for 鍵, 值 in 加密字典.items()}

# 2. 輸入密文並準備空字串
密文 = input("請輸入要解密的密文：").upper()
結果 = ""

# 3. 一個字元一個字元查解密字典
for 字元 in 密文:
    if 字元 in 解密字典:
        結果 = 結果 + 解密字典[字元]
    else:
        結果 = 結果 + 字元

# 4. 輸出還原結果
print("解密結果：", 結果)`,
  },
  morse: {
    title: '摩斯密碼加解密（空白分隔與 split・中文變數版）',
    subtitle: '加密時加上空白分隔，解密時先用 split(" ") 切成一組一組',
    code: `摩斯字典 = {
    'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.',
    'F': '..-.', 'G': '--.', 'H': '....', 'I': '..', 'J': '.---',
    'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.', 'O': '---',
    'P': '.--.', 'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-',
    'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-', 'Y': '-.--',
    'Z': '--..'
}
摩斯解密字典 = {值: 鍵 for 鍵, 值 in 摩斯字典.items()}

# 加密：每個字母轉成密碼後，中間要用空白隔開
明文 = input("請輸入英文：").upper()
編碼串列 = []
for 字元 in 明文:
    if 字元 in 摩斯字典:
        編碼串列.append(摩斯字典[字元])
    elif 字元 == " ":
        編碼串列.append("/")

摩斯密文 = " ".join(編碼串列)
print("摩斯密碼：", 摩斯密文)

# 解密：先用 split(" ") 切成一組一組的密碼串列！
密碼串列 = 摩斯密文.split(" ")
結果 = ""
for 密碼 in 密碼串列:
    if 密碼 in 摩斯解密字典:
        結果 = 結果 + 摩斯解密字典[密碼]
    elif 密碼 == "/":
        結果 = 結果 + " "

print("解密還原：", 結果)`,
  },
};
