<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";

    import PageNav from "$components/subnav/PageNav.svelte";
    import PageNavTab from "$components/subnav/PageNavTab.svelte";
    import PageNavSection from "$components/subnav/PageNavSection.svelte";

    import IconLink from "@tabler/icons-svelte/IconLink.svelte";
    import IconQrcode from "@tabler/icons-svelte/IconQrcode.svelte";
    import IconKey from "@tabler/icons-svelte/IconKey.svelte";
    import IconVideo from "@tabler/icons-svelte/IconVideo.svelte";
    import IconBrush from "@tabler/icons-svelte/IconBrush.svelte";
    import IconMicrophone from "@tabler/icons-svelte/IconMicrophone.svelte";
    import IconDeviceDesktop from "@tabler/icons-svelte/IconDeviceDesktop.svelte";
</script>

<PageNav
    pageName="tools"
    homeNavPath="/tools"
    homeTitle={$t("tabs.tools")}
>
    <svelte:fragment slot="navigation">
        <PageNavSection>
            <PageNavTab
                path="/tools/links"
                title={$t("tools.page.links")}
                icon={IconLink}
                iconColor="blue"
            />
            <PageNavTab
                path="/tools/qr"
                title={$t("tools.page.qr")}
                icon={IconQrcode}
                iconColor="purple"
            />
            <PageNavTab
                path="/tools/keys"
                title={$t("tools.page.keys")}
                icon={IconKey}
                iconColor="green"
            />
        </PageNavSection>

        <PageNavSection>
            <PageNavTab
                path="/tools/meet"
                title={$t("tools.page.meet")}
                icon={IconVideo}
                iconColor="magenta"
            />
            <PageNavTab
                path="/tools/board"
                title={$t("tools.page.board")}
                icon={IconBrush}
                iconColor="orange"
            />
        </PageNavSection>

        <PageNavSection>
            <PageNavTab
                path="/tools/voice"
                title={$t("tools.page.voice")}
                icon={IconMicrophone}
                iconColor="blue"
            />
            <PageNavTab
                path="/tools/screen"
                title={$t("tools.page.screen")}
                icon={IconDeviceDesktop}
                iconColor="gray"
            />
        </PageNavSection>
    </svelte:fragment>

    <slot slot="content"></slot>
</PageNav>
