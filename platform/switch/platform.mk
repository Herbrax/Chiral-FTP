# The Switch: devkitPro / devkitA64, libnx, output is a .nro.
#
#   dkp-pacman -S switch-dev switch-libssh2 switch-mbedtls switch-zlib
#   export DEVKITPRO=/opt/devkitpro
#
# libmicrohttpd has no devkitPro package; tools/build-switch-deps.sh
# cross-compiles it into .deps/switch on the first build. WEB=0 leaves the
# web app out and drops that dependency.
#
# PLATFORM=switch2 builds the same code for the Switch 2 (hbmenu under
# kaiHEN) with libounce, the libnx for Switch 2 from ounce-devkit
# (https://github.com/ouncebrew/ounce-devkit: its install.sh adds the [ounce]
# packages to devkitPro's pacman). It has its own build folder, dependencies
# (.deps/switch2) and file, chiral-ftp-switch2.nro; the code tells the two
# apart by __SWITCH2__.

ifeq ($(strip $(DEVKITPRO)),)
$(error Set DEVKITPRO in your environment, e.g. export DEVKITPRO=/opt/devkitpro)
endif
ifeq ($(PLATFORM),switch2)
  SWITCH_KIND := switch2
  include $(DEVKITPRO)/libounce/switch2_rules
  ARCH        := $(SWITCH2_CPU) -mtp=soft -fPIE
  TARGET      := chiral-ftp-switch2
  BUILD       := .build-switch2
  SWITCH_DEFS := -D__SWITCH2__
else
  SWITCH_KIND := switch
  include $(DEVKITPRO)/libnx/switch_rules
  ARCH        := -march=armv8-a+crc+crypto -mtune=cortex-a57 -mtp=soft -fPIE
  TARGET      := chiral-ftp
  BUILD       := .build
  SWITCH_DEFS :=
endif
.DEFAULT_GOAL := all
DEPS := .deps/$(SWITCH_KIND)

APP_TITLE   := Chiral-FTP
APP_AUTHOR  := Herbrax
APP_VERSION := $(VERSION)
ICON        := assets/brand/icon.jpg

WEB ?= 1
ifeq ($(WEB),1)
  MHD_LIB := -lmicrohttpd
  MHD_DEP := $(DEPS)/lib/libmicrohttpd.a
  WEB_C   := $(notdir $(WEB_SRCS))
else
  MHD_LIB :=
  MHD_DEP :=
  WEB_C   := $(notdir $(WEB_STUB))
  WEB_GEN :=
endif

# The updater (app/update.h): HTTPS through devkitPro's libcurl (switch-curl),
# whose TLS is the console's ssl service: -lcurl needs only -lz and -lnx.
PLATFORM_CPP := platform/switch/backend.cpp platform/switch/os_update.cpp
PLATFORM_C   := platform/switch/system.c platform/switch/init.c platform/switch/net.c platform/switch/usb_drives.c

GENERATED := $(FONTS) $(WEB_GEN) $(GEN_I18N)

DEFINES := -D__SWITCH__ $(SWITCH_DEFS) -DVERSION_TAG=\"$(VERSION)\" \
           -DIMGUI_USER_CONFIG=\"imgui_config.h\"
CFLAGS   := -g -Wall -O2 -ffunction-sections -D_GNU_SOURCE $(ARCH) $(DEFINES) $(INCLUDE)
CXXFLAGS := $(CFLAGS) -std=gnu++17 -fno-rtti
ASFLAGS  := -g $(ARCH)
# $(LIBNX) is libnx, or libounce for the Switch 2 (switch2_rules sets it).
LDFLAGS  := -specs=$(LIBNX)/switch.specs -g $(ARCH) -Wl,-Map,$(notdir $*.map)
# USB drives. Switch: libusbhsfs as Goldleaf builds it
# (tools/build-switch-usbhsfs.sh), with the NTFS-3G and lwext4 portlibs
# (dkp-pacman -S switch-ntfs-3g switch-lwext4). Switch 2: usbfs2rw from USB
# Tool (tools/build-switch2-usbfs2rw.sh), since the Switch 2's usb:hs isn't
# the one libusbhsfs talks to.
ifeq ($(PLATFORM),switch2)
  USB_LIB := -lusbfs2rw
  USB_DEP := $(DEPS)/lib/libusbfs2rw.a
else
  USB_LIB := -lusbhsfs -lntfs-3g -llwext4
  USB_DEP := $(DEPS)/lib/libusbhsfs.a
endif
LIBS     := -lssh2 $(MHD_LIB) $(USB_LIB) -lcurl -lmbedtls -lmbedx509 -lmbedcrypto -lz -lnx
LIBDIRS  := $(PORTLIBS) $(LIBNX) $(CURDIR)/$(DEPS)

$(DEPS)/lib/libmicrohttpd.a:
	./tools/build-switch-deps.sh $(SWITCH_KIND)
$(DEPS)/lib/libusbhsfs.a:
	./tools/build-switch-usbhsfs.sh $(SWITCH_KIND)
$(DEPS)/lib/libusbfs2rw.a:
	./tools/build-switch2-usbfs2rw.sh
deps: $(DEPS)/lib/libmicrohttpd.a $(USB_DEP)

ifneq ($(BUILD),$(notdir $(CURDIR)))

export OUTPUT  := $(CURDIR)/$(TARGET)
export TOPDIR  := $(CURDIR)
export DEPSDIR := $(CURDIR)/$(BUILD)
export VPATH   := $(foreach d,engine web web/stub app vendor/imgui platform/switch gen,$(CURDIR)/$(d))

# Named, not globbed: make expands wildcards while it parses, which is
# before the generators have run, and a clean tree would silently drop
# every generated object from the link.
CFILES   := $(notdir $(ENGINE)) $(WEB_C) $(notdir $(PLATFORM_C)) $(notdir $(GENERATED))
CPPFILES := $(notdir $(APP)) $(notdir $(IMGUI)) $(notdir $(PLATFORM_CPP))

export LD := $(CXX)
export OFILES := $(CPPFILES:.cpp=.o) $(CFILES:.c=.o)
# Objects are named after the file alone and found through VPATH, so two
# sources with one name (app/update.cpp, platform/switch/update.cpp) would
# both build the first and link it twice.
ifneq ($(words $(OFILES)),$(words $(sort $(OFILES))))
$(error two Switch sources share a file name: $(sort $(foreach o,$(OFILES),$(if $(filter-out 1,$(words $(filter $(o),$(OFILES)))),$(o)))))
endif
export INCLUDE := $(foreach d,app engine web vendor/imgui gen platform/switch,-I$(CURDIR)/$(d)) \
                  $(foreach d,$(LIBDIRS),-I$(d)/include) -I$(CURDIR)/$(BUILD)
export LIBPATHS := $(foreach d,$(LIBDIRS),-L$(d)/lib)
export APP_ICON := $(if $(wildcard $(ICON)),$(CURDIR)/$(ICON),$(LIBNX)/default_icon.jpg)
export NROFLAGS += --icon=$(APP_ICON) --nacp=$(CURDIR)/$(TARGET).nacp

# Phony on purpose: it names a directory, so without this make calls it up
# to date the moment the directory exists and never recurses.
.PHONY: $(BUILD) all dist release deps

all: dist

$(BUILD): $(GENERATED) $(MHD_DEP) $(USB_DEP)
	@mkdir -p $@
	@$(MAKE) --no-print-directory -C $(BUILD) -f $(CURDIR)/Makefile PLATFORM=$(PLATFORM)

nro: $(BUILD)

dist: nro
	@mkdir -p dist/$(TARGET)
	@cp $(TARGET).nro dist/$(TARGET)/
	@cp LICENSE dist/$(TARGET)/
	@echo "built dist/$(TARGET)/$(TARGET).nro"

release: dist
	VERSION=$(VERSION) PYTHON=$(PYTHON) ./tools/make-release.sh $(SWITCH_KIND)

else

DEPENDS := $(OFILES:.o=.d)
all: $(OUTPUT).nro
$(OUTPUT).nro: $(OUTPUT).elf $(OUTPUT).nacp
$(OUTPUT).elf: $(OFILES)
-include $(DEPENDS)

endif
