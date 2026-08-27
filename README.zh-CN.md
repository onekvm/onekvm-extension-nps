# OneKVM NPS Client 扩展

[English](README.md) | 简体中文

用 npc 连到自建 NPS。隧道在 NPS Web 管理端创建。上游使用仍在维护的 djylb/nps。

> **构建说明：** 正式软件包由 `onekvm-distro` 中的 OE 配方构建；本仓库不提供
> 独立的正式构建流程。

## 安装与启用

```sh
onekvm-plugin-manager enable nps
onekvm-plugin-manager disable nps
```

## 许可证

GNU General Public License v3.0，见 [`LICENSE`](LICENSE)。随包提供的上游二进制
继续使用各自许可证。
