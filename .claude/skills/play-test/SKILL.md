---
name: play-test
description: Play the first five minutes of a battle in a real browser at computer and phone size, look at the pictures and report what is wrong. Use before a pull request that players can notice, or when someone asks to play-test the game or see how it looks.
---

# Play-test

**The rules** are in AGENTS.md, "Before you open a pull request" and "For AI assistants". They win over this page.

`npm run play` only checks that the pages open and a battle starts. This skill plays, and you look.

## 1. Play

In your own folder, after `npm ci` and `npx playwright install chromium`:

    pictures="$(mktemp -d)"; echo "$pictures"
    PICTURES="${pictures:?}" node .claude/skills/play-test/first-five.mjs

It presses the real buttons at computer size, then taps them at phone size. It does what a new player does: engineers, a supply centre, a barracks, oil, power, a war factory. It keeps a picture of the menu, of each building before it is placed, and of every minute. It prints the clock, the money and the tip on the screen, and FAIL for every error on the page.

It doesn't wait between two moments, so both sizes together take a minute or two, or more on a slow computer. Add `phone` or `computer` at the end to play only one.

## 2. Look at every picture

Open them all, one by one. A run without FAIL says nothing about how it looks. Ask of each:

- Is any text cut off, too small, on top of other text, or wrong?
- Can a thumb reach and press every button at phone size? Does anything cover the battle?
- Does the tip say what a new player should do now? Does the money add up?
- Does anything float, sink, flicker, stand inside something else, or stand still when it should work?
- Which steps were not reached in five minutes, and would a new player be stuck there too?

## 3. Look closer

For one moment or one unit, open the game yourself. Use your own port, 8000 plus the issue number:

    npx http-server . -p 8123 -c-1

Open `http://localhost:8123/play.html` and start a battle. In the browser's console, `game` does the rest: `game.test.money(0, 20000)` gives you money, `game.test.add('tank', 1, 3)` puts three enemy tanks in view, `game.test.speed(5)` runs five times faster, and `game.order(...)` gives orders as `tools/play.mjs` does. Stop the server when you are done.

## 4. Report

For each fault: what happens, what should happen, the size (computer or phone), the minute, and the name of the picture. Make it happen a second time before you call it a fault. Say what you didn't try: a real phone, sound, a whole battle.

A fault in the change that you are testing goes to its builder. Any other fault gets an issue. Search first, in open and closed issues, with two or three different words:

    gh issue list --state all --search 'supply truck stuck' --json number,state,title

If it is there, add what is new in a comment. If not, open one, with the same questions as `.github/ISSUE_TEMPLATE/problem.yml`:

    gh issue create --label bug --title "Supply truck stops at the bridge" --body "**What happens:** ... **What should happen:** ... **Where:** play.html, phone size, minute 3"

One fault, one issue. `gh` can't add a picture, so tell the person where it is, and they can drop it into the issue.
