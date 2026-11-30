<script setup>
/*--------------------------------------------------------------------------------------------------------------------*/

import useNyxStore from '../../stores/nyx';

import NavTabs from '../ui/container/NavTabs.vue';
import TabPane from '../ui/container/TabPane.vue';

import NyxGroup from './NyxGroup.vue';
import NyxConsole from './NyxConsole.vue';

/*--------------------------------------------------------------------------------------------------------------------*/
/* VARIABLES                                                                                                          */
/*--------------------------------------------------------------------------------------------------------------------*/

const nyxStore = useNyxStore();

/*--------------------------------------------------------------------------------------------------------------------*/

defineProps({
    deviceName: {
        type: String,
        default: '',
    },
    deviceDescr: {
        type: Object,
        default: () => {},
    },
});

/*--------------------------------------------------------------------------------------------------------------------*/
</script>

<template>

    <!-- *********************************************************************************************************** -->

    <div class="shadow-sm card mb-5" style="width: 100%; max-width: 1200px;">
        <div class="card-header d-block px-5 py-3">
            <i class="bi bi-command"></i>
            {{ deviceName }}
            [
                <nyx-console :device-name="deviceName" />
            ]
        </div>
        <div :class="['card-body', 'px-5', 'py-3', {'nyx-group-disabled': !nyxStore.isConnected}]">

            <!-- *************************************************************************************************** -->

            <nav-tabs>

                <template v-for="(groupDescr, groupName) in deviceDescr" :key="groupName">

                    <tab-pane :title="groupName" v-if="Object.values(groupDescr).some((x) => !['defBLOBVector', 'defStreamVector'].includes(x['<>']))">

                        <nyx-group :group-descr="groupDescr" />

                    </tab-pane>

                </template>

            </nav-tabs>

            <!-- *************************************************************************************************** -->

        </div>
    </div>

    <!-- *********************************************************************************************************** -->

</template>
