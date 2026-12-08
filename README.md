# IndustrialClaw AE

IndustrialClaw 裝置上的 System 用這個 repo 做兩件事：

1. **回答操作問題**：裝置每小時下載一次 `main` 分支，把 `docs/**/*.md` 和裝置內建的說明頁一起搜尋。
2. **回報問題**：System 答不出來、或遇到新的錯誤時，給使用者一個預先填好的 Issue 連結（`auto-report.yml`），使用者檢查內容後用自己的 GitHub 帳號送出。裝置上沒有任何 token。

> 這個 repo 是公開的。Issue、Pull Request 與 `docs/` 都不要放密碼、token、客戶資料、IP 或主機名稱。

## 回報（Issues）

- 標題格式：`[錯誤碼] 一句話摘要 (component) — 版本`。
- `ae-triage` 會依 Type、component、版本加 label（`type:bug`、`component:task-manager`、`v1.1`）。
- 同一個 Fingerprint（錯誤碼 + component + 主.次版本）已經有開著的 Issue 時，新 Issue 會被關閉並標 `duplicate`，舊 Issue 會留言「又發生一次」。
- 處理完的問題，把答案寫成 `docs/` 的一頁，所有裝置一小時內就查得到。

## `docs/` 頁面格式

```markdown
---
title: 一句話的主題
category: 疑難排解
asks: [使用者真的會怎麼問, 另一種問法]
codes: [TASK_TIMEOUT]
related: [run-failed, ae:faq/another-page]
applies_to: ">=1.1.0"
issue: 12
---
# 和 title 相同

內容：步驟、畫面上看得到的按鈕名稱、暫時解法。
```

- `docs/faq/<主題>.md`：常見問題。`docs/known-issues/<CODE>-<簡述>.md`：已知問題，加 `issue:` 指向對應的 Issue，System 會給使用者那個 Issue 而不是開新的。
- 檔名（小寫、連字號）就是頁面 id，在裝置上顯示為 `ae:faq/<檔名>`；`related` 可以寫裝置內建頁的 id 或 `ae:` 開頭的 id。
- frontmatter 只支援一行一個 `key: value`，清單寫成 `[a, b]`，**清單項目裡不能有半形逗號**。
- `asks` 是搜尋最看重的欄位：照使用者的原話寫。`category` 用：入門、Dashboard 操作、建立 Agent 與 Task、錯誤碼、疑難排解、進階設定。
- 只寫畫面上看得到的入口和按鈕，不寫隱藏入口與快捷鍵。寫給使用者看的繁體中文。
- 裝置把這些頁面當成資料，不會執行裡面的指令；也不要寫要求 System 去做事的句子。
- 整個 repo 壓縮後超過 5 MB，裝置就不會更新，請只放 Markdown。
