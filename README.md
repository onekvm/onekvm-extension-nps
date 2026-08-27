# OneKVM NPS Client Extension

English | [简体中文](README.zh-CN.md)

Connect to a self-hosted NPS server with npc. Create tunnels in the NPS web UI. Uses the maintained djylb/nps tree.

> **Build note:** Release packages are built by the OpenEmbedded recipes in
> `onekvm-distro`; this repository does not provide a standalone release build.

## Install and enable

```sh
onekvm-plugin-manager enable nps
onekvm-plugin-manager disable nps
```

## License

GNU General Public License v3.0, see [`LICENSE`](LICENSE). Upstream binaries
keep their own licenses.
