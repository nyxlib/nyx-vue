<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import {ref, provide, nextTick, computed} from 'vue';

import {Tab} from 'bootstrap';

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

defineProps({
    card: {
        type: Boolean,
        default: false,
    },
    pills: {
        type: Boolean,
        default: false,
    },
    navClass: {
        type: [String, Array, Object],
        default: 'mb-5',
    },
    contentClass: {
        type: [String, Array, Object],
        default: '',
    },
});

/*--------------------------------------------------------------------------------------------------------------------*/

const tabs = ref({});

const tabListRef = ref(null);

/*--------------------------------------------------------------------------------------------------------------------*/
/* COMPUTED                                                                                                           */
/*--------------------------------------------------------------------------------------------------------------------*/

const sortedTabs = computed(() => Object.values(tabs.value).sort((x, y) => x.tabRank - y.tabRank));

/*--------------------------------------------------------------------------------------------------------------------*/
/* FUNCTIONS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const activateFirstTab = () => {

    if(tabListRef.value && !tabListRef.value.querySelector('.nav-link.active'))
    {
        sortedTabs.value[0]?.tabInstance?.show();
    }
};

/*--------------------------------------------------------------------------------------------------------------------*/
/* PROVIDERS                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

provide('addTab', /* NOSONAR */ (tabId, tabRank, tabTitle, tabIcon, tabClass, onShow, onShown, onHide, onHidden) => {

    const tab = tabs.value[tabId] = {
        tabId: tabId,
        tabRank: tabRank,
        tabTitle: tabTitle,
        tabIcon: tabIcon,
        tabClass: tabClass,
        /**/
        tabEl: null,
        tabInstance: null,
        /**/
        onShow: onShow,
        onShown: onShown,
        onHide: onHide,
        onHidden: onHidden,
    };

    nextTick(() => {

        /*------------------------------------------------------------------------------------------------------------*/

        const el = tabListRef.value?.querySelector(`button[data-bs-target="#${tabId}"]`);

        /*------------------------------------------------------------------------------------------------------------*/

        if(el && tabs.value[tabId])
        {
            /*--------------------------------------------------------------------------------------------------------*/

            const instance = Tab.getOrCreateInstance(el);

            /*--------------------------------------------------------------------------------------------------------*/

            tab.tabEl = el;

            tab.tabInstance = instance;

            /*--------------------------------------------------------------------------------------------------------*/

            if(onShow) {
                el.addEventListener('show.bs.tab', onShow);
            }

            if(onShown) {
                el.addEventListener('shown.bs.tab', onShown);
            }

            if(onHide) {
                el.addEventListener('hide.bs.tab', onHide);
            }

            if(onHidden) {
                el.addEventListener('hidden.bs.tab', onHidden);
            }

            /*--------------------------------------------------------------------------------------------------------*/

            activateFirstTab();

            /*--------------------------------------------------------------------------------------------------------*/
        }

        /*------------------------------------------------------------------------------------------------------------*/
    });

});

/*--------------------------------------------------------------------------------------------------------------------*/

provide('delTab', (tabId) => {

    /*----------------------------------------------------------------------------------------------------------------*/

    const tab = tabs.value[tabId];

    /*----------------------------------------------------------------------------------------------------------------*/

    if(tab?.tabEl)
    {
        if(tab.onShow) {
            tab.tabEl.removeEventListener('show.bs.tab', tab.onShow);
        }

        if(tab.onShown) {
            tab.tabEl.removeEventListener('shown.bs.tab', tab.onShown);
        }

        if(tab.onHide) {
            tab.tabEl.removeEventListener('hide.bs.tab', tab.onHide);
        }

        if(tab.onHidden) {
            tab.tabEl.removeEventListener('hidden.bs.tab', tab.onHidden);
        }
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    if(tab?.tabInstance)
    {
        tab.tabInstance.dispose();
    }

    /*----------------------------------------------------------------------------------------------------------------*/

    delete tabs.value[tabId];

    /*----------------------------------------------------------------------------------------------------------------*/

    nextTick(activateFirstTab);

    /*----------------------------------------------------------------------------------------------------------------*/
});

/*--------------------------------------------------------------------------------------------------------------------*/

provide('updateTitle', (tabId, tabTitle) => {

    if(tabs.value[tabId])
    {
        tabs.value[tabId].tabTitle = tabTitle;
    }
});

/*--------------------------------------------------------------------------------------------------------------------*/

provide('updateIcon', (tabId, tabIcon) => {

    if(tabs.value[tabId])
    {
        tabs.value[tabId].tabIcon = tabIcon;
    }
});

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<template>

    <!-- *********************************************************************************************************** -->
    <!-- CARD VERSION                                                                                                -->
    <!-- *********************************************************************************************************** -->

    <div class="card" v-if="card">

        <!-- ******************************************************************************************************* -->
        <!-- NAV TABS                                                                                                -->
        <!-- ******************************************************************************************************* -->

        <div class="card-header">
            <div :class="['nav', pills ? 'nav-pills' : 'nav-tabs card-header-tabs', 'flex-row']" ref="tabListRef">

                <!-- *********************************************************************************************** -->

                <button :class="['nav-link', 'px-5', 'py-3', tab.tabClass]" type="button" data-bs-toggle="tab" :data-bs-target="`#${tab.tabId}`" v-for="tab in sortedTabs" :key="tab.tabId">

                    <i :class="['bi', `bi-${tab.tabIcon}`]" v-if="tab.tabIcon"></i>

                    {{ tab.tabTitle }}

                </button>

                <!-- *********************************************************************************************** -->

                <div :class="['pb-3', {'ms-auto': !sortedTabs.some((tab) => tab.tabClass?.includes('ms-auto') || tab.tabClass?.includes('me-auto'))}]">

                    <slot name="button"></slot>

                </div>

                <!-- *********************************************************************************************** -->

            </div>
        </div>

        <!-- ******************************************************************************************************* -->
        <!-- TABS CONTENT                                                                                            -->
        <!-- ******************************************************************************************************* -->

        <div :class="['card-body', 'tab-content', contentClass]">

            <slot></slot>

        </div>

        <!-- ******************************************************************************************************* -->

    </div>

    <!-- *********************************************************************************************************** -->
    <!-- STD VERSION                                                                                                 -->
    <!-- *********************************************************************************************************** -->

    <template v-else>

        <!-- ******************************************************************************************************* -->
        <!-- NAV TABS                                                                                                -->
        <!-- ******************************************************************************************************* -->

        <div :class="['nav', pills ? 'nav-pills' : 'nav-tabs', navClass]" ref="tabListRef">

            <!-- *************************************************************************************************** -->

            <button :class="['nav-link', 'px-5', 'py-3', tab.tabClass]" type="button" data-bs-toggle="tab" :data-bs-target="`#${tab.tabId}`" v-for="tab in sortedTabs" :key="tab.tabId">

                <i :class="['bi', `bi-${tab.tabIcon}`]" v-if="tab.tabIcon"></i>

                {{ tab.tabTitle }}

            </button>

            <!-- *************************************************************************************************** -->

            <div :class="['pb-3', {'ms-auto': !sortedTabs.some((tab) => tab.tabClass?.includes('ms-auto') || tab.tabClass?.includes('me-auto'))}]">

                <slot name="button"></slot>

            </div>

            <!-- *************************************************************************************************** -->

        </div>

        <!-- ******************************************************************************************************* -->
        <!-- TABS CONTENT                                                                                            -->
        <!-- ******************************************************************************************************* -->

        <div :class="['tab-content', contentClass]">

            <slot></slot>

        </div>

        <!-- ******************************************************************************************************* -->

    </template>

    <!-- *********************************************************************************************************** -->

</template>


<style>
/*--------------------------------------------------------------------------------------------------------------------*/

.nav-tabs {
    --tab-radius: 10px;

    padding-inline: var(--tab-radius);
}

.nav-tabs .nav-link {
    transition: color 0.15s ease-in-out;
}

.nav-tabs .nav-link.active {
    --tab-border: var(--bs-nav-tabs-border-color);
    --tab-bg: var(--bs-nav-tabs-link-active-bg);

    position: relative;
    z-index: 1;
    border-color: var(--tab-border) var(--tab-border) var(--tab-bg);
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
}

.nav-tabs .nav-link.active::before,
.nav-tabs .nav-link.active::after {
    content: "";
    position: absolute;
    bottom: -1px;
    width: calc(var(--tab-radius) + 1px);
    height: calc(var(--tab-radius) + 1px);
    pointer-events: none;
    background: radial-gradient(
        circle at 0.5px 0.5px,
        transparent calc(var(--tab-radius) - 0.75px),
        var(--tab-border) calc(var(--tab-radius) - 0.25px) calc(var(--tab-radius) + 0.25px),
        var(--tab-bg) calc(var(--tab-radius) + 0.75px)
    );
}

.nav-tabs .nav-link.active::before {
    right: 100%;
}

.nav-tabs .nav-link.active::after {
    left: 100%;
    transform: scaleX(-1);
}

/*--------------------------------------------------------------------------------------------------------------------*/
</style>
