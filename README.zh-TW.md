# IndustrialClaw AE

[English](README.md) | 繁體中文

IndustrialClaw 裝置上的 System 用這個 repo 做兩件事：

1. **回答操作問題**：每台裝置每小時下載一次 `main` 分支，把 `docs/**/*.md` 和裝置內建的說明頁一起搜尋。
2. **回報問題**：System 答不出來、或遇到新的錯誤時，給使用者一個預先填好的 Issue 連結（`auto-report.yml`）。使用者檢查內容後，用自己的 GitHub 帳號送出。任何裝置上都不存放 token。

> 這個 repo 是公開的。Issue、Pull Request 與 `docs/` 都不要放密碼、token、客戶資料、IP 位址或主機名稱。

## 回報（Issues）

- 兩張欄位相同的表單：`auto-report.yml`（英文）與 `auto-report-zh-tw.yml`（繁體中文）。回報內容有中文時，裝置會連到中文表單。
- 標題格式：`[錯誤碼] 一句話摘要 (component) — 版本`。
- `ae-triage` 依類型、component 與版本加上 label（`type:bug`、`component:task-manager`、`v0.4`）。
- 已經有一個開著的 Issue 是同一個 Fingerprint（錯誤碼＋component＋主.次版本）時，新的 Issue 會被關閉並標 `duplicate`，開著的那一個會留言「Seen again」。

## 回答回報

1. 在 Issue 留言寫下答案：步驟、使用者在畫面上看得到的按鈕名稱。
2. 加上 `answered` label 並關閉 Issue（順序不拘）。

`ae-publish` 會把它變成一頁：回報有錯誤碼時寫到 `docs/known-issues/<CODE>-<編號>.md`，沒有時寫到 `docs/faq/issue-<編號>.md`。頁面的標題與 `asks` 取自 Issue 標題和「想做什麼」，內容取自最後一則維護者留言。所有裝置一小時內就查得到。要修正頁面，直接在 GitHub 上編輯那個檔案，或留一則新的答案再加一次 `answered`。也可以照下面的格式手寫頁面。

## `docs/` 頁面格式

```markdown
---
title: 一句話的主題
category: troubleshooting
asks: [使用者真的會怎麼問, 另一種問法]
codes: [TASK_TIMEOUT]
related: [run-failed, ae:faq/another-page]
applies_to: ">=0.4.0-dev"
issue: 12
---
# 和 title 相同

內容：步驟、使用者在畫面上看得到的按鈕名稱、暫時解法。
```

- `docs/faq/<主題>.md` 放常見問題；`docs/known-issues/<CODE>-<簡述>.md` 放已知問題，`issue:` 填對應的 Issue 編號，System 就會給使用者那個 Issue，而不是開新的。
- 檔名（小寫、連字號）就是頁面 id，在裝置上顯示為 `ae:faq/<檔名>`；`related` 可以寫裝置內建頁的 id 或 `ae:` 開頭的 id。
- frontmatter 只支援一行一個 `key: value`，清單寫成 `[a, b]`，**清單項目裡不能有半形逗號**。
- `asks` 是搜尋最看重的欄位：照使用者的原話、用他們的語言寫。
- 只寫畫面上看得到的入口和按鈕，不寫隱藏入口與快捷鍵。
- 裝置把這些頁面當成資料，不會執行裡面的指令；也不要寫要求 System 去做事的句子。
- repo 壓縮後超過 5 MB，裝置就不會更新，請只放 Markdown。
