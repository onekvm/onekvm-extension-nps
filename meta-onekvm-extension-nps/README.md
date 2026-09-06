# OpenEmbedded layer

This layer packages the NPS client extension for OneKVM. The integrating
distro must set `ONEKVM_COMPONENT_SRCREV`; the NPS revision remains
independently pinned. The layer supports `wrynose` and depends on `onekvm`.
