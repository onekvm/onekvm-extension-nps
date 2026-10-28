SUMMARY = "NPS client"
DESCRIPTION = "npc opens an outbound tunnel to a remote NPS server."
HOMEPAGE = "https://github.com/djylb/nps"
SECTION = "networking"
LICENSE = "GPL-3.0-only"
LIC_FILES_CHKSUM = "file://src/${GO_IMPORT}/LICENSE;md5=d257e174199cd06993a0216c56879497"
PR = "r4"

GO_IMPORT = "github.com/djylb/nps"
GO_INSTALL = "${GO_IMPORT}/cmd/npc"
GO_LINKSHARED = ""

# Kept out of onekvm-extension-nps so a debug worktree does not delete this fetch.
SRC_URI = "git://github.com/djylb/nps.git;protocol=https;nobranch=1;destsuffix=${GO_SRCURI_DESTSUFFIX}"
SRCREV = "8589db7072a08d4ad1a25bd4d4f3de2394ea2318"

include npc-go-mods.inc
include npc-licenses.inc

inherit go-mod go-mod-update-modules onekvm-go-modern onekvm-go-license-review

CGO_ENABLED = "0"
GOBUILDFLAGS:remove = "-buildmode=pie"
GOWORK = "off"
GOTOOLCHAIN = "local"
export GOWORK
export GOTOOLCHAIN

do_install() {
    install -d ${D}${bindir}
    install -m 0755 ${B}/${GO_BUILD_BINDIR}/npc ${D}${bindir}/npc
}

FILES:${PN} = "${bindir}/npc"
RREPLACES:${PN} += "onekvm-extension-nps-runtime (<= 1.0.0-r0)"
RCONFLICTS:${PN} += "onekvm-extension-nps-runtime (<= 1.0.0-r0)"
INSANE_SKIP:${PN} += "already-stripped"
