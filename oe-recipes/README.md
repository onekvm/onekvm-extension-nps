# OpenEmbedded layer

This layer packages the NPS client extension for OneKVM. The integrating
distro must set `ONEKVM_COMPONENT_SRCREV`; the NPS revision remains
independently pinned. The layer supports `wrynose` and depends on `onekvm`.

The pinned upstream runtime is 0.34.10. Its version is independent of the
extension package version.
After changing the upstream revision, regenerate the module and license
metadata with `bitbake -c update_modules npc`.

This recipe opts into the distro-provided private Go 1.27.3 compiler; it does
not change the distribution-wide Go provider.
