SUMMARY = "OneKVM NPS client service extension"
HOMEPAGE = "https://github.com/djylb/nps"
LICENSE = "GPL-3.0-only"
LIC_FILES_CHKSUM = "\
    file://LICENSE;md5=1ebbd3e34237af26da5dc08a4e440464 \
"
PR = "r1"

GO_IMPORT = "github.com/djylb/nps"
GO_INSTALL = "${GO_IMPORT}/cmd/npc"

ONEKVM_COMPONENT_GIT_URI ??= "git://github.com/onekvm/onekvm-extension-nps.git;protocol=https;branch=main"
ONEKVM_COMPONENT_SRCREV ??= ""
SRC_URI = "\
    ${ONEKVM_COMPONENT_GIT_URI};name=extension;destsuffix=extension \
    git://github.com/djylb/nps.git;protocol=https;nobranch=1;name=upstream;destsuffix=${GO_SRCURI_DESTSUFFIX} \
"
SRCREV_extension = "${ONEKVM_COMPONENT_SRCREV}"
SRCREV_upstream = "5edda053f1579784cd6b91917bac1d59fe5824cf"
SRCREV_FORMAT = "extension_upstream"
S = "${UNPACKDIR}/extension"

include onekvm-extension-nps-go-mods.inc

inherit go-mod go-mod-update-modules onekvm-extension

DEPENDS += "json-c"
CGO_ENABLED = "0"
GOBUILDFLAGS:remove = "-buildmode=pie"
GOWORK = "off"
GOTOOLCHAIN = "local"
export GOWORK
export GOTOOLCHAIN

ONEKVM_EXTENSION_ID = "nps"
ONEKVM_EXTENSION_API_VERSION = "2"
ONEKVM_EXTENSION_MANIFEST_TEMPLATE = "${S}/manifest.json.in"

PACKAGES = "${PN}-dbg npc ${PN}"
FILES:${PN} = "\
    ${ONEKVM_EXTENSION_ROOT}/bin/onekvm-nps-controller \
    ${ONEKVM_EXTENSION_ROOT}/manifest.json \
    ${ONEKVM_EXTENSION_ROOT}/web \
"
FILES:npc = "${ONEKVM_EXTENSION_ROOT}/bin/npc"
RDEPENDS:${PN} += "npc"
RREPLACES:npc += "${PN}-runtime (<= 1.0.0-r0)"
RCONFLICTS:npc += "${PN}-runtime (<= 1.0.0-r0)"

do_compile() {
    install -d ${B}/bin
    ${CXX} ${CXXFLAGS} -I${STAGING_INCDIR} \
        ${S}/src/main.cpp ${STAGING_LIBDIR}/libjson-c.a -lm ${LDFLAGS} \
        -o ${B}/bin/onekvm-nps-controller

    cd ${S}/src/${GO_IMPORT}
    ${GO} build ${GOBUILDFLAGS} -o ${B}/bin/npc ./cmd/npc
}
do_compile[dirs] = "${B}"

do_install() {
    oe_runmake -C ${S} install \
        CONTROLLER_BINARY=${B}/bin/onekvm-nps-controller \
        RUNTIME_BINARY=${B}/bin/npc \
        DESTDIR=${D} PREFIX=${ONEKVM_EXTENSION_ROOT} \
        VERSION=${PV} ARCH=${TARGET_ARCH}
}
