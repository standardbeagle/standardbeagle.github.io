---
title: "BeagleTerm is public: source on GitHub and a 1.2 beta"
description: "BeagleTerm, a desktop terminal whose sessions outlive the window, is now open source under Apache-2.0, with a 1.2.0 beta for Windows and Linux."
date: 2026-12-12
tools: [beagle-term, ps-bash, tman]
cta:
  - { label: "Install BeagleTerm", href: "/beagle-term/guide/install/" }
  - { label: "Source on GitHub", href: "https://github.com/standardbeagle/beagle-term" }
---

BeagleTerm's source is now public at [github.com/standardbeagle/beagle-term](https://github.com/standardbeagle/beagle-term),
under the Apache-2.0 license, and the first beta built from it is out:
[1.2.0-beta.1](https://github.com/standardbeagle/beagle-term-releases/releases/tag/v1.2.0-beta.1).

## What BeagleTerm is

BeagleTerm is a desktop terminal whose sessions live on a server process, not in the window. Close the
window and your shells, running commands and agent chats are still there when you open it again. Closing
a single tab detaches it: the work keeps running, and the tab comes back from the
sidebar's list of closed desktops.

If you have used tmux, the model is familiar: the session server is the source of truth and the window
is a client that attaches and detaches. The difference is that BeagleTerm does it on Windows, with a GUI,
and carries the same model to the machines you work on. `/wsl` and `/workspace user@host` open sessions
served by a daemon on that host, which BeagleTerm uploads the first time you connect and redeploys when
the app changes.

It is also built for working alongside coding agents. `/claude`, `/pilot` (GitHub Copilot) and `/acp`
(opencode, gemini, goose) run as chats owned by the session server, so they survive a reload, and a
terminal or agent that needs your input shows up in the dock instead of waiting unseen in a tab.

## What is in the beta

- **Windows 11 x64**: a per-user installer that updates itself.
- **Linux x64**: a release archive; it needs the .NET 10 runtime and WebKitGTK 4.1.
- **macOS**: a preview. It is unsigned and not yet tested on a Mac, and this beta ships no macOS
  archive; one is planned for a later release.
- **Remote hosts** reached over WSL or SSH must be Linux x64.

The Windows installer is not yet code-signed, so SmartScreen warns on first install.

## Get it

The [install guide](/beagle-term/guide/install/) has the current downloads and the steps for each
platform, including the agent plugin and the phone web host. The [user guide](/beagle-term/guide/)
covers your first session, remoting and the dock, and compares BeagleTerm with other terminals,
multiplexers and agent CLIs.

Two of our other tools are part of how BeagleTerm works. [ps-bash](/tools/ps-bash/) is the bash layer:
each command line is tried as bash first and falls back to PowerShell, so `ls -la | Select-Object -First 5`
still renders as a table. [tman](/tools/tman/) supervises the builds and test runs we use to develop it.

Found a problem? The app's **Report a problem** dialog collects what a bug report needs, or open an
issue on [GitHub](https://github.com/standardbeagle/beagle-term/issues).
