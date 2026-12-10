# সেভেন সিস্টার্স — Remotion ম্যাপ অ্যানিমেশন (9:16, 1080×1920, 30fps, ≈৪:২৬)

```
npm install
npm run studio
npm run render
```
- `npm install` = প্যাকেজ নামানো (শুধু প্রথমবার; ইন্টারনেট লাগবে, ফন্টও এভাবেই আসে)
- `npm run studio` = Remotion Studio-তে প্রিভিউ
- `npm run render` = চূড়ান্ত MP4 (`out/seven-sisters.mp4`)

ফাইল: `public/voice.mp3` (ভয়েস), `src/cues.ts` (SRT-এর টাইমিং), `src/config.ts` (সব সময়/টেক্সট/রং/ক্যামেরা),
`src/geo/fallback.ts` (হাতে আঁকা আনুমানিক সীমানা)। ঐচ্ছিক: `npm run data` (Natural Earth থেকে সঠিক সীমানা)।
`npm run check` = একসঙ্গে ২টির বেশি পপআপ আছে কিনা যাচাই। `npm run storyboard` = STORYBOARD.md।
